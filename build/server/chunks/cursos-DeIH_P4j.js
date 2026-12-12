import { b as private_env } from './shared-server-9-2j12mp.js';
import { d as db, k as cacheCursos, a as syncLogs } from './db-DA1orqoS.js';
import { t as toMoodleErrorMessage, l as llamarMoodleRest } from './rest-qugARKMk.js';
import { gte } from 'drizzle-orm';

//#region src/lib/server/moodle/grade-items.ts
function normalizarItemCalificacion(item) {
	const nota = typeof item.graderaw === "number" && Number.isFinite(item.graderaw) ? item.graderaw : null;
	const rango = item.grademax - item.grademin;
	const porcentaje = nota !== null && !item.scaleid && Number.isFinite(rango) && rango > 0 ? (nota - item.grademin) * 100 / rango : null;
	return {
		id: item.id,
		itemname: item.itemname,
		itemtype: item.itemtype,
		itemmodule: item.itemmodule,
		iteminstance: item.iteminstance,
		itemnumber: item.itemnumber,
		idnumber: typeof item.idnumber === "string" ? item.idnumber.trim() || null : null,
		scaleid: item.scaleid ?? null,
		outcomeid: item.outcomeid ?? null,
		status: typeof item.status === "string" ? item.status.trim().toLowerCase() : null,
		gradedategraded: item.gradedategraded && Number.isSafeInteger(item.gradedategraded) && item.gradedategraded > 0 && Number.isFinite((/* @__PURE__ */ new Date(item.gradedategraded * 1e3)).getTime()) ? item.gradedategraded : null,
		gradeishidden: !!item.gradeishidden,
		gradehiddenbydate: !!item.gradehiddenbydate,
		gradeneedsupdate: !!item.gradeneedsupdate,
		grademin: item.grademin,
		grademax: item.grademax,
		graderaw: nota,
		gradepercent: nota !== null && !item.scaleid && typeof item.gradepercent === "number" && Number.isFinite(item.gradepercent) ? item.gradepercent : porcentaje,
		gradeformatted: item.gradeformatted ?? "",
		feedback: item.feedback ?? null
	};
}
//#endregion
//#region src/lib/server/moodle/adapter-v1.ts
var MoodleAdapterV1 = class {
	endpoint;
	constructor(baseUrl, token, redirect = "follow") {
		this.baseUrl = baseUrl;
		this.token = token;
		this.redirect = redirect;
		this.endpoint = `${baseUrl}/webservice/rest/server.php`;
	}
	call(wsfunction, params = {}) {
		return llamarMoodleRest(this.endpoint, this.token, wsfunction, params, this.redirect);
	}
	async getSiteInfo() {
		return this.call("core_webservice_get_site_info");
	}
	async getCourses() {
		const result = await this.call("core_course_get_courses");
		if (Array.isArray(result)) return result;
		if (result && "courses" in result && Array.isArray(result.courses)) return result.courses;
		return [];
	}
	async getCategories() {
		const result = await this.call("core_course_get_categories");
		return Array.isArray(result) ? result : [];
	}
	async getEnrolledUsers(courseId) {
		return this.call("core_enrol_get_enrolled_users", {
			courseid: courseId,
			"options[0][name]": "onlyactive",
			"options[0][value]": 1
		});
	}
	async searchUsers(query) {
		return (await this.call("core_user_get_users", {
			"criteria[0][key]": "fullname",
			"criteria[0][value]": `%${query}%`
		})).users ?? [];
	}
	async getGradeItems(courseId, userId) {
		const [entry] = await this.getGradeItemsForCourse(courseId, [userId]);
		if (!entry) throw new Error("Moodle no devolvió el informe del estudiante y curso solicitados.");
		return entry;
	}
	async getGradeItemsForCourse(courseId, activeUserIds) {
		if (!activeUserIds.length) return [];
		if (![courseId, ...activeUserIds].every((id) => Number.isSafeInteger(id) && id > 0)) throw new Error("Identificador de curso o estudiante inválido.");
		const allowed = new Set(activeUserIds);
		const result = await this.call("gradereport_user_get_grade_items", {
			courseid: courseId,
			userid: allowed.size === 1 ? activeUserIds[0] : 0
		});
		const reports = /* @__PURE__ */ new Map();
		for (const entry of result.usergrades ?? []) {
			if (entry.courseid !== courseId || !allowed.has(entry.userid)) continue;
			reports.set(entry.userid, reports.has(entry.userid) || !Array.isArray(entry.gradeitems) ? null : {
				userid: entry.userid,
				userfullname: entry.userfullname,
				gradeitems: entry.gradeitems.map(normalizarItemCalificacion)
			});
		}
		return [...reports.values()].filter((entry) => entry !== null);
	}
};
//#endregion
//#region src/lib/server/moodle/client.ts
function getAdapter() {
	const url = private_env.MOODLE_URL;
	const token = private_env.MOODLE_TOKEN;
	if (!url) throw new Error("[legajo] MOODLE_URL no está configurada");
	if (!token) throw new Error("[legajo] MOODLE_TOKEN no está configurada");
	return new MoodleAdapterV1(url.replace(/\/+$/, ""), token, private_env.LEGAJO_DEMO_ALOJADA === "1" ? "error" : "follow");
}
var _adapter = null;
function getAdapterInstance() {
	if (!_adapter) _adapter = getAdapter();
	return _adapter;
}
function visibles(grades) {
	return {
		...grades,
		gradeitems: grades.gradeitems.filter((i) => !i.gradeishidden && !i.gradehiddenbydate).map((i) => i.gradeneedsupdate ? {
			...i,
			graderaw: null,
			gradepercent: null,
			gradeformatted: "",
			feedback: null
		} : i)
	};
}
var SITE_INFO_TTL_MS = 300 * 1e3;
var _global = globalThis;
function getSiteInfoCache() {
	const cached = _global.__legajoSiteInfoCache;
	if (cached && Date.now() - cached.timestamp < SITE_INFO_TTL_MS) return cached;
	return null;
}
function setSiteInfoCache(data) {
	_global.__legajoSiteInfoCache = {
		data,
		timestamp: Date.now()
	};
}
async function logSync(tipo, status, mensaje, payload) {
	try {
		await db.insert(syncLogs).values({
			tipo,
			status,
			mensaje,
			payloadJson: payload ? JSON.stringify(payload) : null
		});
	} catch {}
}
var moodle = {
	async getSiteInfo(actualizar = false) {
		const cached = actualizar ? null : getSiteInfoCache();
		if (cached) return cached.data;
		try {
			const info = await getAdapterInstance().getSiteInfo();
			setSiteInfoCache(info);
			await logSync("site_info", "ok", `Conectado como ${info.username} en ${info.sitename}`);
			return info;
		} catch (err) {
			await logSync("site_info", "error", toMoodleErrorMessage(err));
			throw err;
		}
	},
	async getCourses(actualizar = false) {
		const oneHourAgo = /* @__PURE__ */ new Date(Date.now() - 3600 * 1e3);
		const cached = actualizar ? [] : await db.select().from(cacheCursos).where(gte(cacheCursos.cachedAt, oneHourAgo));
		if (cached.length > 0) try {
			const datos = cached.map((c) => JSON.parse(c.dataJson));
			if (datos.every((c) => c && Number.isSafeInteger(c.id))) return datos;
		} catch {}
		try {
			const courses = await getAdapterInstance().getCourses();
			for (const c of courses) await db.insert(cacheCursos).values({
				moodleId: c.id,
				nombre: c.fullname,
				shortname: c.shortname,
				dataJson: JSON.stringify(c)
			}).onDuplicateKeyUpdate({ set: {
				nombre: c.fullname,
				shortname: c.shortname,
				dataJson: JSON.stringify(c),
				cachedAt: /* @__PURE__ */ new Date()
			} });
			await logSync("get_courses", "ok", `${courses.length} cursos obtenidos`);
			return courses;
		} catch (err) {
			await logSync("get_courses", "error", toMoodleErrorMessage(err));
			throw err;
		}
	},
	async getCategories() {
		try {
			const categorias = await getAdapterInstance().getCategories();
			await logSync("get_categories", "ok", `${categorias.length} categorías obtenidas`);
			return categorias;
		} catch (err) {
			await logSync("get_categories", "error", toMoodleErrorMessage(err));
			throw err;
		}
	},
	async getEnrolledUsers(courseId) {
		try {
			const users = await getAdapterInstance().getEnrolledUsers(courseId);
			await logSync("enrolled_users", "ok", `${users.length} usuarios en curso ${courseId}`);
			return users;
		} catch (err) {
			await logSync("enrolled_users", "error", toMoodleErrorMessage(err), { courseId });
			throw err;
		}
	},
	async searchUsers(query) {
		try {
			return await getAdapterInstance().searchUsers(query);
		} catch (err) {
			await logSync("search_users", "error", toMoodleErrorMessage(err), { query });
			throw err;
		}
	},
	async getGradeItems(courseId, userId) {
		try {
			const grades = await getAdapterInstance().getGradeItems(courseId, userId);
			await logSync("grade_items", "ok", `Notas de usuario ${userId} en curso ${courseId}`);
			return visibles(grades);
		} catch (err) {
			await logSync("grade_items", "error", toMoodleErrorMessage(err), {
				courseId,
				userId
			});
			throw err;
		}
	},
	async getGradeItemsForCourse(courseId, activeUserIds) {
		try {
			const adapter = getAdapterInstance();
			if (!adapter.getGradeItemsForCourse) return [];
			const reports = await adapter.getGradeItemsForCourse(courseId, activeUserIds);
			await logSync("grade_items", "ok", `${reports.length} informes en curso ${courseId}`);
			return reports.map(visibles);
		} catch (err) {
			await logSync("grade_items", "error", "No se pudo obtener el informe del curso.", { courseId });
			throw err;
		}
	}
};
//#endregion
//#region src/lib/server/services/cursos.ts
async function listarCursos(actualizar = false) {
	return (await moodle.getCourses(actualizar)).filter((c) => c.id !== 1 && c.visible !== 0);
}
var normalizar = (s) => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
var esPreceptoria = (s) => normalizar(s).includes("precep");
/**
* Cursos de Preceptoría: los que están en una categoría de Moodle cuyo nombre
* contiene "Preceptoría" (incluye subcategorías) o cuyo nombre de curso la
* menciona. Si no encuentra ninguno, devuelve todos (degradación segura).
*/
async function listarCursosPreceptoria() {
	const cursos = await listarCursos();
	let categorias = [];
	try {
		categorias = await moodle.getCategories();
	} catch {
		categorias = [];
	}
	const idsPreceptoria = /* @__PURE__ */ new Set();
	for (const c of categorias) if (esPreceptoria(c.name)) idsPreceptoria.add(c.id);
	let cambio = true;
	while (cambio) {
		cambio = false;
		for (const c of categorias) if (!idsPreceptoria.has(c.id) && idsPreceptoria.has(c.parent)) {
			idsPreceptoria.add(c.id);
			cambio = true;
		}
	}
	const filtrados = cursos.filter((c) => idsPreceptoria.has(c.categoryid) || esPreceptoria(c.fullname) || esPreceptoria(c.shortname) || esPreceptoria(c.displayname) || esPreceptoria(c.categoryname ?? ""));
	return filtrados.length > 0 ? filtrados : cursos;
}
async function listarAlumnosDeCurso(cursoId) {
	return (await moodle.getEnrolledUsers(cursoId)).filter((u) => u.roles?.some((r) => r.shortname === "student")).sort((a, b) => a.lastname.localeCompare(b.lastname));
}
/** Resuelve el curso y los nombres de los alumnos desde el padrón, antes de escribir. */
async function verificarAlumnosDelCurso(cursoId, alumnoIds) {
	const ids = [...new Set(alumnoIds)];
	if (!ids.length || ids.some((id) => !Number.isSafeInteger(id) || id <= 0)) return null;
	const curso = (await listarCursos()).find((c) => c.id === cursoId);
	if (!curso) return null;
	const porId = new Map((await listarAlumnosDeCurso(cursoId)).map((a) => [a.id, a]));
	const alumnos = [];
	for (const id of ids) {
		const alumno = porId.get(id);
		if (!alumno) return null;
		alumnos.push({
			alumnoMoodleId: id,
			alumnoNombre: alumno.fullname.trim().slice(0, 200)
		});
	}
	return {
		cursoNombre: (curso.displayname || curso.fullname).trim().slice(0, 200),
		alumnos
	};
}

export { listarAlumnosDeCurso as a, listarCursosPreceptoria as b, listarCursos as l, moodle as m, verificarAlumnosDelCurso as v };
//# sourceMappingURL=cursos-DeIH_P4j.js.map
