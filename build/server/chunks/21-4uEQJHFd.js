import { d as db, b as agrupamientoSesiones, e as agrupamientoGrupos, c as scrumEquipos } from './db-EpmJEgiT.js';
import { l as listarCursos, a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { l as leerGrupos, p as padronActivo } from './seguimiento-v40Kli2y.js';
import { a as exigirSesion } from './acceso2-GWAQxhP2.js';
import { z } from 'zod';
import { fail, error } from '@sveltejs/kit';
import { sql, and, eq } from 'drizzle-orm';

//#region src/lib/aula/scrum.ts
var ErrorScrum = class extends Error {};
var id = z.number().int().positive().max(2147483647);
var dia = z.string().date().regex(/^[1-9]/);
var estado = z.enum([
	"pendiente",
	"hacer",
	"curso",
	"hecha"
]);
var texto = (max, min = 1) => z.string().trim().min(min).max(max).regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/);
var maxTareas = 200;
var maxBytes = 2e6;
var roles = {
	lider: id,
	referente: id
};
var tarjeta = {
	titulo: texto(120),
	responsable: id.nullable(),
	estado,
	evidencia: texto(300, 0)
};
var reunion = {
	vocero: id,
	logro: texto(400),
	proximo: texto(400),
	bloqueo: texto(400, 0)
};
var revision = {
	producto: texto(400),
	mantener: texto(400),
	mejorar: texto(400)
};
var plan = {
	objetivo: texto(240),
	listo: texto(240),
	desde: dia,
	hasta: dia
};
var tarea = z.object({
	id,
	...tarjeta
}).strict();
var daily = z.object({
	fecha: dia,
	...reunion
}).strict();
var cierre = z.object({
	fecha: dia,
	...revision
}).strict();
var sprint = z.object({
	numero: id,
	...roles,
	...plan,
	dailies: z.array(daily),
	cierre: cierre.nullable(),
	tareas: z.array(tarea).max(maxTareas)
}).strict();
var esquema = z.object({
	nombre: texto(50),
	sprints: z.array(sprint)
}).strict();
var idForm = z.string().regex(/^[1-9]\d{0,9}$/).transform(Number).pipe(id);
var opcional = z.union([idForm, z.literal("").transform(() => null)]).default("");
var configurar = {
	nombre: texto(50),
	lider: idForm,
	referente: idForm
};
var formulario = z.discriminatedUnion("operacion", [
	z.object({
		operacion: z.literal("iniciar"),
		...configurar,
		...plan
	}).strict(),
	z.object({
		operacion: z.literal("roles"),
		...configurar
	}).strict(),
	z.object({
		operacion: z.literal("tarea"),
		...tarjeta,
		id: opcional,
		responsable: opcional,
		evidencia: tarjeta.evidencia.default("")
	}).strict(),
	z.object({
		operacion: z.literal("mover"),
		id: idForm,
		estado,
		evidencia: tarjeta.evidencia.optional()
	}).strict(),
	z.object({
		operacion: z.literal("daily"),
		...reunion,
		vocero: idForm,
		bloqueo: reunion.bloqueo.default("")
	}).strict(),
	z.object({
		operacion: z.literal("cerrar"),
		...revision
	}).strict()
]);
function leerFormulario(fd) {
	const campos = /* @__PURE__ */ new Map();
	fd.forEach((valor, clave) => {
		if (campos.has(clave) || typeof valor !== "string") throw new ErrorScrum("Hay campos repetidos o inválidos. Recargá el tablero.");
		campos.set(clave, valor);
	});
	for (const clave of [
		"equipo",
		"grupoId",
		"revision"
	]) campos.delete(clave);
	const entrada = formulario.safeParse(Object.fromEntries(campos));
	if (!entrada.success) {
		const fallo = entrada.error.issues[0];
		if (fallo.code === "too_big") throw new ErrorScrum("Acortá el texto a " + fallo.maximum + " caracteres.");
		if (["desde", "hasta"].includes(String(fallo.path[0]))) throw new ErrorScrum("Revisá las fechas del sprint.");
		if ([
			"lider",
			"referente",
			"vocero",
			"responsable"
		].includes(String(fallo.path[0]))) throw new ErrorScrum("Elegí integrantes válidos del equipo.");
		throw new ErrorScrum("Revisá la operación y completá los campos obligatorios.");
	}
	return entrada.data;
}
function validarTarea(t) {
	if ((t.estado === "curso" || t.estado === "hecha") && t.responsable === null) throw new ErrorScrum("Elegí un responsable para la tarea antes de comenzarla o terminarla.");
	if (t.estado === "hecha" && !t.evidencia) throw new ErrorScrum("Registrá una evidencia de lo realizado antes de dar la tarea por hecha.");
}
var ilegible = "No se pudo verificar el historial del equipo. No se guardaron cambios.";
function verificar(datos) {
	const resultado = esquema.safeParse(datos);
	if (!resultado.success) throw new ErrorScrum(ilegible);
	const equipo = resultado.data;
	for (const [i, s] of equipo.sprints.entries()) {
		const finAnterior = equipo.sprints[i - 1]?.cierre?.fecha;
		if (s.numero !== i + 1 || s.desde > s.hasta || i && (!finAnterior || s.desde < finAnterior) || s.cierre && s.cierre.fecha < s.desde || new Set(s.tareas.map((t) => t.id)).size !== s.tareas.length) throw new ErrorScrum(ilegible);
		for (const t of s.tareas) validarTarea(t);
		for (const [j, d] of s.dailies.entries()) if (d.fecha < s.desde || d.fecha > s.hasta || s.cierre && d.fecha > s.cierre.fecha || j && d.fecha <= s.dailies[j - 1].fecha) throw new ErrorScrum(ilegible);
	}
	return equipo;
}
function nuevoEquipo(numero) {
	if (!id.safeParse(numero).success) throw new ErrorScrum("Equipo inválido.");
	return {
		nombre: "Equipo " + numero,
		sprints: []
	};
}
function leerEquipo(json) {
	if (typeof json !== "string" || json.length > maxBytes || new TextEncoder().encode(json).length > maxBytes) throw new ErrorScrum(ilegible);
	let datos;
	try {
		datos = JSON.parse(json);
	} catch {
		throw new ErrorScrum(ilegible);
	}
	return verificar(datos);
}
function siguienteId(equipo) {
	let mayor = 0;
	for (const s of equipo.sprints) for (const t of s.tareas) mayor = Math.max(mayor, t.id);
	return mayor + 1;
}
/** Toda fecha de registro proviene del reloj del servidor en Córdoba.
* ids es la intersección del equipo aprobado con la matrícula actual. */
function aplicar(equipo, fd, ids, hoy, limites) {
	const copia = verificar(equipo);
	const accion = leerFormulario(fd);
	const integrantes = new Set(ids);
	if (!ids.length || integrantes.size !== ids.length || !z.array(id).safeParse(ids).success) throw new ErrorScrum("No se pudo verificar la matrícula del equipo.");
	if (![
		hoy,
		limites.desde,
		limites.hasta
	].every((v) => dia.safeParse(v).success) || limites.desde > limites.hasta || hoy < limites.desde || hoy > limites.hasta && accion.operacion !== "cerrar") throw new ErrorScrum("La fecha está fuera del período del trabajo en grupo.");
	const s = copia.sprints.at(-1);
	if (accion.operacion === "iniciar" || accion.operacion === "roles") {
		if (!integrantes.has(accion.lider) || !integrantes.has(accion.referente)) throw new ErrorScrum("Los roles deben asignarse a integrantes activos del equipo.");
		if (accion.lider === accion.referente && ids.length > 1) throw new ErrorScrum("Elegí dos estudiantes distintos para repartir las responsabilidades.");
		copia.nombre = accion.nombre;
	}
	if (accion.operacion === "iniciar") {
		if (s && !s.cierre) throw new ErrorScrum("Cerrá el sprint actual antes de iniciar otro.");
		const { objetivo, listo, desde, hasta, lider, referente } = accion;
		if (desde < limites.desde || hasta > limites.hasta || hasta < hoy || desde > hasta || s?.cierre && desde < s.cierre.fecha) throw new ErrorScrum("Elegí fechas dentro del período del trabajo y posteriores o iguales al último cierre.");
		const pendientes = (s?.tareas ?? []).filter((t) => t.estado !== "hecha");
		copia.sprints.push({
			numero: copia.sprints.length + 1,
			objetivo,
			listo,
			desde,
			hasta,
			lider,
			referente,
			dailies: [],
			cierre: null,
			tareas: pendientes.map((t) => ({
				...t,
				estado: "pendiente",
				responsable: t.responsable !== null && integrantes.has(t.responsable) ? t.responsable : null
			}))
		});
	} else {
		if (!s || s.cierre) throw new ErrorScrum("Para hacer cambios necesitás un sprint abierto.");
		if (hoy > s.hasta && accion.operacion !== "cerrar") throw new ErrorScrum("El sprint venció. Registrá la revisión y la retrospectiva para cerrarlo.");
		if (hoy < s.desde && (accion.operacion === "daily" || accion.operacion === "cerrar")) throw new ErrorScrum("El sprint todavía no comenzó.");
		if (accion.operacion !== "roles" && accion.operacion !== "cerrar" && (!integrantes.has(s.lider) || !integrantes.has(s.referente) || s.lider === s.referente && ids.length > 1)) throw new ErrorScrum("Cambió la matrícula. Actualizá los roles del equipo antes de continuar.");
		switch (accion.operacion) {
			case "roles":
				s.lider = accion.lider;
				s.referente = accion.referente;
				break;
			case "tarea":
			case "mover": {
				const anterior = s.tareas.find((t) => t.id === accion.id);
				if (!anterior && accion.id !== null) throw new ErrorScrum("La tarea no está en este sprint.");
				const cambio = accion.operacion === "tarea" ? {
					id: accion.id ?? siguienteId(copia),
					titulo: accion.titulo,
					responsable: accion.responsable,
					estado: accion.estado,
					evidencia: accion.evidencia
				} : {
					...anterior,
					estado: accion.estado,
					evidencia: accion.evidencia ?? anterior.evidencia
				};
				if (cambio.responsable !== null && !integrantes.has(cambio.responsable)) throw new ErrorScrum("Elegí un responsable de este equipo que siga en la materia.");
				validarTarea(cambio);
				if (anterior) Object.assign(anterior, cambio);
				else {
					if (s.tareas.length >= maxTareas) throw new ErrorScrum("Este sprint ya tiene 200 tareas.");
					s.tareas.push(cambio);
				}
				break;
			}
			case "daily": {
				const { vocero, logro, proximo, bloqueo } = accion;
				if (!integrantes.has(vocero)) throw new ErrorScrum("Elegí un vocero de este equipo.");
				const registro = {
					fecha: hoy,
					vocero,
					logro,
					proximo,
					bloqueo
				};
				const previo = s.dailies.find((d) => d.fecha === hoy);
				if (previo) Object.assign(previo, registro);
				else s.dailies.push(registro);
				break;
			}
			case "cerrar": {
				const { producto, mantener, mejorar } = accion;
				s.cierre = {
					producto,
					mantener,
					mejorar,
					fecha: hoy
				};
				break;
			}
		}
	}
	if (new TextEncoder().encode(JSON.stringify(copia)).length > maxBytes) throw new ErrorScrum("El historial alcanzó el límite de almacenamiento para este equipo.");
	return verificar(copia);
}
//#endregion
//#region src/lib/aula/cursoScrum.ts
function miembrosVigentes(grupos, padron) {
	const porId = new Map(padron.map((a) => [a.id, a]));
	return grupos.map((g, i) => ({
		numero: i + 1,
		alumnos: g.flatMap((id) => porId.get(id) ?? [])
	}));
}
function identificar(fd, grupoId, cantidad) {
	const numero = (k) => {
		const v = fd.get(k);
		if (fd.getAll(k).length !== 1 || typeof v !== "string" || !/^(0|[1-9]\d{0,9})$/.test(v)) throw new ErrorScrum("Revisá el equipo y la versión del tablero.");
		return Number(v);
	};
	const equipo = numero("equipo"), revision = numero("revision");
	if (numero("grupoId") !== grupoId || equipo < 1 || equipo > cantidad) throw new ErrorScrum("El equipo no corresponde a este trabajo.");
	const todos = fd.has("todos");
	if (todos && (fd.get("operacion") !== "iniciar" || fd.get("todos") !== "si" || revision !== 0)) throw new ErrorScrum("Solo el primer sprint se puede iniciar para todos los equipos juntos.");
	return {
		equipo,
		revision,
		todos
	};
}
function resumen(e, hoy) {
	const sprint = e.sprints.at(-1);
	const ultima = sprint?.dailies.at(-1);
	return {
		nombre: e.nombre,
		numeroSprint: sprint?.numero ?? 0,
		lider: sprint?.lider ?? null,
		referente: sprint?.referente ?? null,
		cerrada: !!sprint?.cierre,
		vencida: !!sprint && !sprint.cierre && sprint.hasta < hoy,
		futura: !!sprint && hoy < sprint.desde,
		dailyHoy: ultima?.fecha === hoy,
		necesitaAyuda: !!ultima?.bloqueo && !sprint?.cierre,
		hechas: sprint?.tareas.filter((t) => t.estado === "hecha").length ?? 0,
		total: sprint?.tareas.filter((t) => t.estado !== "pendiente").length ?? 0
	};
}
function permisos(p, s, hoy, alumnos) {
	const activo = !p.finalizado && p.desde <= hoy && hoy <= p.hasta && alumnos.length > 0;
	const enPlazo = !!s && !s.cierre && hoy <= s.hasta;
	const rolesValidos = !!s && alumnos.some((a) => a.id === s.lider) && alumnos.some((a) => a.id === s.referente) && (alumnos.length === 1 || s.lider !== s.referente);
	return {
		iniciar: activo && (!s || !!s.cierre),
		roles: activo && enPlazo,
		rolesValidos,
		tareas: activo && enPlazo && rolesValidos,
		daily: activo && enPlazo && rolesValidos && !!s && s.desde <= hoy,
		cerrar: !!s && !s.cierre && s.desde <= hoy && alumnos.length > 0
	};
}
function sugerirRoles(alumnos, previo) {
	const ids = alumnos.map((a) => a.id);
	const siguiente = (id) => ids[(ids.indexOf(id ?? -1) + 1) % ids.length];
	const lider = siguiente(previo?.lider);
	let referente = previo ? siguiente(previo.referente) : siguiente(lider);
	if (referente === lider) referente = siguiente(lider);
	return {
		lider,
		referente
	};
}

//#region src/lib/aula/arranqueScrum.ts
/** La misma consigna se puede iniciar en varios equipos. Cada equipo guarda sus
* propios roles, tareas y responsables, siempre desde el padrón de la sesión. */
function prepararInicio(fd, numero, ids, seleccionado, hoy, limites, actual) {
	const inicio = new FormData();
	fd.forEach((valor, clave) => {
		if (inicio.has(clave) || typeof valor !== "string") throw new ErrorScrum("Hay campos repetidos o inválidos. Recargá el tablero.");
		inicio.append(clave, valor);
	});
	const todos = inicio.get("todos");
	const texto = String(inicio.get("tareasIniciales") ?? "");
	inicio.delete("todos");
	inicio.delete("tareasIniciales");
	if (inicio.get("operacion") !== "iniciar" || todos !== null && todos !== "si" || !seleccionado && todos !== "si") throw new ErrorScrum("Revisá el equipo seleccionado y el inicio del sprint.");
	if (todos === "si" && actual.sprints.length) throw new ErrorScrum("El inicio conjunto requiere que todos los equipos estén sin sprints.");
	if (!ids.length) throw new ErrorScrum("El equipo no tiene integrantes activos en la materia.");
	if (texto.length > 8e3) throw new ErrorScrum("Acortá la lista de tareas iniciales.");
	const tareas = texto.split(/\r\n?|\n/).map((linea) => linea.trim()).filter(Boolean);
	if (tareas.length > 12 || tareas.some((linea) => linea.length > 120)) throw new ErrorScrum("Indicá hasta 12 tareas, una por línea, de hasta 120 caracteres cada una.");
	const nombreBase = nuevoEquipo(numero).nombre;
	const orden = [...ids].sort((a, b) => a - b);
	if (!seleccionado) {
		inicio.set("nombre", nombreBase);
		inicio.set("lider", String(orden[0]));
		inicio.set("referente", String(orden[1] ?? orden[0]));
	}
	let equipo = aplicar(actual, inicio, ids, hoy, limites);
	for (const [i, titulo] of tareas.entries()) {
		const fdTarea = new FormData();
		fdTarea.set("operacion", "tarea");
		fdTarea.set("titulo", titulo);
		fdTarea.set("responsable", String(orden[i % orden.length]));
		fdTarea.set("estado", "hacer");
		equipo = aplicar(equipo, fdTarea, ids, hoy, limites);
	}
	return equipo;
}
//#endregion
//#region src/routes/agrupamientos/[id]/scrum/+page.server.ts
async function acceso({ locals, params }) {
	const { sesion, usuarioId } = await exigirSesion(locals.usuario, params.id, "gestionar");
	const { grupoId, cursoMoodleId: curso, id, hasta } = sesion;
	if (sesion.tipo !== "trabajo" || sesion.estado !== "cerrada" || !grupoId || !hasta) error(404, "Primero formá y confirmá los equipos de un trabajo por materia.");
	const [[grupo], padron] = await Promise.all([db.select({ json: agrupamientoGrupos.gruposJson }).from(agrupamientoGrupos).where(and(eq(agrupamientoGrupos.id, grupoId), eq(agrupamientoGrupos.sesionId, id))), Promise.all([listarCursos(true), listarAlumnosDeCurso(curso)]).catch(() => error(503, "No pudimos verificar la matrícula de Moodle. Volvé a intentar."))]);
	const [materias, estudiantes] = padron;
	if (!materias.some((m) => m.id === curso)) error(403, "Materia no disponible.");
	const originales = grupo && leerGrupos(grupo.json);
	if (!originales) error(409, "Revisá la distribución guardada del trabajo.");
	return {
		sesion,
		usuarioId,
		grupoId,
		curso,
		integrantes: miembrosVigentes(originales, padronActivo(sesion, estudiantes)),
		periodo: {
			desde: sesion.fecha,
			hasta,
			finalizado: sesion.finalizado
		},
		original: grupo.json
	};
}
var load = async (event) => {
	const { sesion, grupoId, curso, integrantes, periodo } = await acceso(event);
	const hoy = hoyDeClase();
	const filas = await db.select({
		numero: scrumEquipos.equipo,
		revision: scrumEquipos.revision,
		json: scrumEquipos.contenido
	}).from(scrumEquipos).where(eq(scrumEquipos.grupoId, grupoId));
	const numero = Number(event.url.searchParams.get("equipo") ?? integrantes.find((a) => a.alumnos.length)?.numero ?? 1);
	if (!Number.isSafeInteger(numero) || !integrantes[numero - 1]) error(404, "Equipo no encontrado.");
	const consulta = event.url.searchParams.get("vista");
	const registros = new Map(filas.map((f) => [f.numero, f]));
	const activos = integrantes.map((f) => {
		const guardado = registros.get(f.numero);
		try {
			return {
				...f,
				revision: guardado?.revision ?? 0,
				tablero: guardado && f.alumnos.length ? leerEquipo(guardado.json) : nuevoEquipo(f.numero)
			};
		} catch {
			error(409, "No se pudo verificar el historial del equipo " + f.numero + ". Se conserva la versión guardada.");
		}
	});
	const actual = activos[numero - 1];
	return {
		trabajo: {
			id: sesion.id,
			titulo: sesion.titulo,
			materia: sesion.cursoNombre,
			curso,
			grupoId
		},
		hoy,
		periodo,
		seleccion: numero,
		consulta,
		equipos: activos.map(({ numero, alumnos, tablero }) => ({
			numero,
			alumnos,
			...resumen(tablero, hoy)
		})),
		equipo: actual.tablero,
		revision: actual.revision,
		disponibles: permisos(periodo, actual.tablero.sprints.at(-1), hoy, actual.alumnos),
		conjunto: !filas.length && integrantes.length > 1 && integrantes.every((f) => f.alumnos.length > 0)
	};
};
var Conflicto = class extends ErrorScrum {};
var cambio = "Hay cambios más recientes. Recargá la página antes de guardar.";
function columnas(equipo, usuarioId) {
	const sprint = equipo.sprints.at(-1);
	const publicado = sprint && !sprint.cierre ? sprint : null;
	return {
		contenido: JSON.stringify(equipo),
		nombre: equipo.nombre,
		actualizadoPor: usuarioId,
		actualizado: /* @__PURE__ */ new Date(),
		lider: publicado?.lider ?? null,
		referente: publicado?.referente ?? null,
		desde: publicado?.desde ?? null,
		hasta: publicado?.hasta ?? null
	};
}
var actions = { guardar: async (event) => {
	const { sesion, usuarioId, grupoId, integrantes, periodo, original } = await acceso(event);
	const fd = await event.request.formData();
	try {
		const { equipo, revision, todos } = identificar(fd, grupoId, integrantes.length);
		await db.transaction(async (tx) => {
			const [trabajo] = await tx.select({
				tipo: agrupamientoSesiones.tipo,
				estado: agrupamientoSesiones.estado,
				grupo: agrupamientoSesiones.grupoId,
				finalizado: agrupamientoSesiones.finalizado,
				inicio: sql`date_format(${agrupamientoSesiones.fecha}, '%Y-%m-%d')`,
				hasta: agrupamientoSesiones.hasta,
				padron: agrupamientoSesiones.padronJson
			}).from(agrupamientoSesiones).where(and(eq(agrupamientoSesiones.id, sesion.id), eq(agrupamientoSesiones.createdBy, sesion.createdBy), eq(agrupamientoSesiones.cursoMoodleId, sesion.cursoMoodleId))).for("update");
			if (!trabajo || trabajo.grupo !== grupoId || trabajo.tipo !== "trabajo" || trabajo.estado !== "cerrada" || trabajo.padron !== sesion.padronJson || trabajo.inicio !== periodo.desde || trabajo.hasta !== periodo.hasta || trabajo.finalizado !== periodo.finalizado) throw new Conflicto(cambio);
			if (trabajo.finalizado && fd.get("operacion") !== "cerrar") throw new ErrorScrum("El trabajo terminó. Solo se puede registrar la revisión de un sprint abierto.");
			const [distribucion] = await tx.select({ json: agrupamientoGrupos.gruposJson }).from(agrupamientoGrupos).where(and(eq(agrupamientoGrupos.id, grupoId), eq(agrupamientoGrupos.sesionId, sesion.id))).for("update");
			if (distribucion?.json !== original) throw new Conflicto(cambio);
			const filas = await tx.select({
				equipo: scrumEquipos.equipo,
				revision: scrumEquipos.revision,
				json: scrumEquipos.contenido
			}).from(scrumEquipos).where(and(eq(scrumEquipos.grupoId, grupoId), todos ? void 0 : eq(scrumEquipos.equipo, equipo))).for("update");
			if (todos && filas.length || (filas[0]?.revision ?? 0) !== revision) throw new Conflicto(cambio);
			const hoy = hoyDeClase();
			const destinos = todos ? integrantes : [integrantes[equipo - 1]];
			for (const t of destinos) {
				const ids = t.alumnos.map((a) => a.id);
				const actual = filas[0] ? leerEquipo(filas[0].json) : nuevoEquipo(t.numero);
				const datos = columnas(fd.get("operacion") === "iniciar" ? prepararInicio(fd, t.numero, ids, t.numero === equipo, hoy, periodo, actual) : aplicar(actual, fd, ids, hoy, periodo), usuarioId);
				if (!filas.length) await tx.insert(scrumEquipos).values({
					grupoId,
					equipo: t.numero,
					revision: 1,
					...datos
				});
				else {
					const [r] = await tx.update(scrumEquipos).set({
						...datos,
						revision: revision + 1
					}).where(and(eq(scrumEquipos.grupoId, grupoId), eq(scrumEquipos.equipo, t.numero), eq(scrumEquipos.revision, revision)));
					if (r.affectedRows !== 1) throw new Conflicto(cambio);
				}
			}
		});
		return { ok: {
			iniciar: todos ? "Sprint creado para los " + integrantes.length + " equipos." : "Sprint creado para el equipo.",
			roles: "Roles guardados.",
			daily: "Daily guardada para la clase de hoy.",
			tarea: "Tarea guardada.",
			mover: "Tablero actualizado.",
			cerrar: "Sprint cerrado. La revisión quedó guardada en el historial."
		}[String(fd.get("operacion"))] };
	} catch (err) {
		if (err instanceof ErrorScrum) return fail(err instanceof Conflicto ? 409 : 400, { error: err.message });
		return fail(503, { error: "No pudimos confirmar el guardado. Recargá el tablero antes de volver a intentarlo." });
	}
} };

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	actions: actions,
	load: load
});

const index = 21;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-DPPCl03S.js')).default;
const server_id = "src/routes/agrupamientos/[id]/scrum/+page.server.ts";
const imports = ["_app/immutable/nodes/21.DDooUZF-.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/Crl-e5XG.js","_app/immutable/chunks/BS4WGR4t.js","_app/immutable/chunks/DfLuSix_.js","_app/immutable/chunks/BZAwvXos.js","_app/immutable/chunks/DgLRxTpn.js","_app/immutable/chunks/DpIitvJQ.js"];
const stylesheets = ["_app/immutable/assets/PestanasGrupos.Xw-g3Hq7.css","_app/immutable/assets/21.BT2DKh19.css"];
const fonts = [];

var _21 = /*#__PURE__*/Object.freeze({
	__proto__: null,
	component: component,
	fonts: fonts,
	imports: imports,
	index: index,
	server: _page_server_ts,
	server_id: server_id,
	stylesheets: stylesheets
});

export { _21 as _, sugerirRoles as s };
//# sourceMappingURL=21-4uEQJHFd.js.map
