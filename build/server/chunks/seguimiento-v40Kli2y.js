import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { z } from 'zod';
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

//#region src/lib/server/agrupamientos/periodo.ts
function fechaValida$1(dia) {
	if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(dia)) return false;
	const t = /* @__PURE__ */ new Date(dia + "T12:00:00Z");
	return Number.isFinite(+t) && t.toISOString().slice(0, 10) === dia;
}
function validarPeriodo(fecha, hasta, hoy) {
	return fechaValida$1(fecha) && fechaValida$1(hasta) && fecha <= hasta && hasta >= hoy;
}
function padronValido(p) {
	return p.length >= 2 && new Set(p.map((a) => a.id)).size === p.length && p.every((a) => Number.isSafeInteger(a.id) && a.id > 0 && !!a.nombre.trim());
}
function gruposActuales(raw, personas) {
	const alumnos = new Map(personas.map((a) => [a.id, a]));
	try {
		const valor = JSON.parse(raw);
		if (!Array.isArray(valor) || !valor.every(Array.isArray)) return [];
		return valor.map((g) => g.flatMap((m) => alumnos.get(m?.id) ?? []));
	} catch {
		return [];
	}
}
function promediar(filas) {
	const notas = {};
	for (const [id, fila] of filas) {
		const valores = fila.filter((n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 10);
		if (valores.length) notas[id] = valores.reduce((a, b) => a + b, 0) / valores.length;
	}
	return notas;
}
//#endregion
//#region src/lib/server/agrupamientos/muestra.ts
function fechaValida(valor) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
	const fecha = /* @__PURE__ */ new Date(valor + "T12:00:00Z");
	return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}
function votacionAbierta(s, hoy = hoyDeClase()) {
	if (s.finalizado || s.estado !== "abierta" || s.criterio !== "afinidad") return false;
	if (s.hasta !== null && (!fechaValida(s.hasta) || hoy > s.hasta)) return false;
	if (s.tipo === "legado") return ["nominacion", "calificacion"].includes(s.modoVoto) && s.cantidadEvaluar > 0;
	return (s.tipo === "bancos" || s.tipo === "trabajo") && s.modoVoto === "calificacion" && s.cantidadEvaluar === 5 && /^[a-f0-9]{64}$/i.test(s.semilla ?? "");
}
var padron = z.array(z.object({
	id: z.number().int().positive().safe(),
	nombre: z.string()
}));
function padronActivo(s, actuales) {
	const nombres = new Map(actuales.map((a) => [a.id, a.fullname.trim().slice(0, 200)]));
	if (nombres.size !== actuales.length || actuales.some((a) => !Number.isSafeInteger(a.id) || a.id <= 0 || !nombres.get(a.id))) return [];
	if (s.tipo === "legado" && !s.padronJson) return Array.from(nombres, ([id, nombre]) => ({
		id,
		nombre
	}));
	if (!s.padronJson) return [];
	try {
		const ids = padron.parse(JSON.parse(s.padronJson)).map((a) => a.id);
		if (ids.length !== new Set(ids).size) return [];
		return ids.filter((id) => nombres.has(id)).map((id) => ({
			id,
			nombre: nombres.get(id)
		}));
	} catch {
		return [];
	}
}
function prng(seed) {
	let t = seed >>> 0;
	return () => {
		t = t + 1831565813 | 0;
		let r = Math.imul(t ^ t >>> 15, 1 | t);
		r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
		return ((r ^ r >>> 14) >>> 0) / 4294967296;
	};
}
function shuffleSeeded(arr, seed) {
	const a = [...arr];
	const rand = prng(seed);
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
/**
* Selecciona de forma determinística los `cantidad` compañeros que un alumno
* debe evaluar. Determinística: si el alumno recarga la página obtiene los
* mismos compañeros.
*/
function asignarCompaneros(sesionId, votanteId, roster, cantidad) {
	const otros = roster.filter((a) => a.id !== votanteId);
	return shuffleSeeded(otros, sesionId * 1e5 + votanteId).slice(0, Math.min(cantidad, otros.length));
}
/** Con el mismo padrón y semilla cada estudiante evalúa y recibe la misma cantidad.
* Se barajan los IDs ordenados y se recorre esa ronda en desplazamientos sorteados.
* Un cambio de orden o de nombre en Moodle no cambia las asignaciones. */
function muestraDe(s, votanteId, roster) {
	if (s.modoVoto === "nominacion" || !roster.some((a) => a.id === votanteId)) return [];
	if (s.tipo === "legado") return asignarCompaneros(s.id, votanteId, roster, s.cantidadEvaluar);
	if (!s.semilla) return [];
	const semilla = createHmac("sha256", s.semilla).update("muestra:" + s.id).digest();
	const orden = shuffleSeeded([...new Map(roster.map((a) => [a.id, a])).values()].sort((a, b) => a.id - b.id), semilla.readUInt32BE(0));
	const posicion = orden.findIndex((a) => a.id === votanteId);
	return shuffleSeeded(orden.slice(1).map((_, i) => i + 1), semilla.readUInt32BE(4)).slice(0, 5).map((salto) => orden[(posicion + salto) % orden.length]);
}
function paseIndividual(s, alumnoId, secreto) {
	const clave = secreto && secreto.length >= 32 ? secreto : s.semilla;
	if (!clave || clave.length < 32 || !s.votoToken || !Number.isSafeInteger(alumnoId) || alumnoId <= 0) return "";
	const firma = createHmac("sha256", clave).update([
		"agrupamientos-v1",
		s.id,
		s.votoToken,
		alumnoId
	].join(":")).digest("base64url");
	return alumnoId + "." + firma;
}
function verificarPase(s, pase, secreto) {
	if (!pase || !/^[1-9]\d{0,15}\.[A-Za-z0-9_-]{43}$/.test(pase)) return null;
	const id = Number(pase.split(".")[0]);
	const esperado = paseIndividual(s, id, secreto);
	return esperado.length === pase.length && timingSafeEqual(Buffer.from(esperado), Buffer.from(pase)) ? id : null;
}
function validarVoto(s, roster, fd, votanteFijo) {
	if (!votacionAbierta(s)) return { error: "La votación no está disponible." };
	const porId = new Map(roster.map((a) => [a.id, a]));
	if (porId.size !== roster.length || roster.some((a) => !Number.isSafeInteger(a.id) || a.id <= 0)) return { error: "No se pudo verificar la lista del curso." };
	const votanteRaw = fd.get("votanteMoodleId");
	const votante = typeof votanteRaw === "string" && /^[1-9]\d*$/.test(votanteRaw) && fd.getAll("votanteMoodleId").length === 1 ? porId.get(Number(votanteRaw)) : void 0;
	if (!votante || votanteFijo != null && votante.id !== votanteFijo) return { error: "Votante inválido." };
	const nom = s.modoVoto === "nominacion";
	const asignados = new Set(muestraDe(s, votante.id, roster).map((a) => a.id));
	const raw = fd.get("calificaciones");
	const invalido = { error: "Revisá la selección y los puntajes. Si cambió el curso, recargá la página." };
	if (typeof raw !== "string" || raw.length > 64e3 || fd.getAll("calificaciones").length !== 1) return invalido;
	let datos;
	try {
		datos = JSON.parse(raw);
	} catch {
		return invalido;
	}
	if (!Array.isArray(datos) || !datos.length || (nom ? datos.length > s.cantidadEvaluar : datos.length !== asignados.size)) return invalido;
	const vistos = /* @__PURE__ */ new Set();
	const calificaciones = [];
	for (const dato of datos) {
		if (!dato || typeof dato !== "object" || Array.isArray(dato)) return invalido;
		const alumno = porId.get(dato.id);
		if (!alumno || alumno.id === votante.id || vistos.has(alumno.id) || !nom && !asignados.has(alumno.id)) return invalido;
		const puntaje = nom ? 5 : dato.puntaje;
		if (!Number.isInteger(puntaje) || puntaje < 1 || puntaje > 5) return invalido;
		vistos.add(alumno.id);
		calificaciones.push({
			id: alumno.id,
			nombre: alumno.nombre,
			puntaje
		});
	}
	if (s.tipo === "legado" && !nom && calificaciones.every((c) => c.puntaje === 1)) return { error: "En esta votación anterior no se admite asignar 1 a todos." };
	const bloqueos = fd.getAll("bloqueadoMoodleId");
	const valor = bloqueos[0] ?? "";
	if (bloqueos.length > 1 || typeof valor !== "string") return invalido;
	const bloqueado = /^[1-9]\d*$/.test(valor) ? porId.get(Number(valor)) : void 0;
	if (valor && (!s.permiteBloqueo || !bloqueado || bloqueado.id === votante.id || nom && vistos.has(bloqueado.id))) return { error: "Revisá el pedido de separación. Podés elegir a una sola persona del curso." };
	return { voto: {
		votanteMoodleId: votante.id,
		votanteNombre: votante.nombre,
		calificaciones,
		bloqueadoMoodleId: bloqueado?.id ?? null,
		bloqueadoNombre: bloqueado?.nombre ?? null
	} };
}
function nombresVisibles(alumnos) {
	const cantidades = /* @__PURE__ */ new Map();
	for (const { nombre } of alumnos) cantidades.set(nombre, (cantidades.get(nombre) ?? 0) + 1);
	return alumnos.map(({ id, nombre }) => ({
		id,
		nombre: cantidades.get(nombre) === 1 ? nombre : nombre + " · ID Moodle " + id
	}));
}
function datosKiosko(s, alumnos, votaron, fijo = null) {
	const modo = s.modoVoto === "nominacion" ? "nominacion" : "calificacion";
	const yaVotaron = fijo !== null ? votaron.has(fijo) ? [fijo] : [] : alumnos.filter((a) => votaron.has(a.id)).map((a) => a.id);
	const cerrada = !votacionAbierta(s);
	const asignaciones = {};
	const visibles = cerrada || fijo !== null && (votaron.has(fijo) || !alumnos.some((a) => a.id === fijo)) ? [] : nombresVisibles(alumnos);
	if (modo === "calificacion") {
		for (const a of visibles) if ((fijo === null || fijo === a.id) && !votaron.has(a.id)) asignaciones[a.id] = muestraDe(s, a.id, visibles);
	}
	const roster = fijo !== null && modo === "calificacion" && !s.permiteBloqueo ? visibles.filter((a) => a.id === fijo || asignaciones[fijo]?.some((b) => b.id === a.id)) : visibles;
	return {
		titulo: s.titulo,
		cursoNombre: s.cursoNombre,
		tipo: s.tipo,
		maxElecciones: s.cantidadEvaluar,
		permiteBloqueo: s.permiteBloqueo,
		roster,
		yaVotaron,
		asignaciones,
		modo,
		fijo,
		cerrada
	};
}
async function enviarVoto(s, alumnos, fd, guardar, pase) {
	const voto = validarVoto(s, alumnos, fd, pase?.id);
	if ("error" in voto) return {
		estado: 400,
		error: voto.error
	};
	try {
		const resultado = await guardar(s.id, voto.voto, pase?.token, alumnos);
		if (resultado === "ok") return { ok: true };
		return {
			estado: 409,
			error: resultado === "ya_voto" ? "El voto ya fue registrado." : "La votación ya no está disponible."
		};
	} catch {
		return {
			estado: 503,
			error: "No se pudo guardar el voto. Volvé a intentar."
		};
	}
}
//#endregion
//#region src/lib/server/agrupamientos/roles.ts
var ROLES = [
	{
		id: "coordinacion",
		nombre: "Coordinación",
		alto: true,
		descripcion: "Organiza la tarea, se asegura de que todos participen y es quien consulta al docente."
	},
	{
		id: "relatoria",
		nombre: "Relatoría",
		alto: true,
		descripcion: "Presenta el trabajo del grupo frente a la clase."
	},
	{
		id: "registro",
		nombre: "Registro",
		alto: false,
		descripcion: "Anota las ideas y los acuerdos del grupo."
	},
	{
		id: "materiales",
		nombre: "Materiales",
		alto: false,
		descripcion: "Consigue, reparte y cuida los materiales."
	},
	{
		id: "tiempo",
		nombre: "Tiempo y armonía",
		alto: false,
		descripcion: "Cuida los tiempos y que todos se escuchen con respeto."
	}
];
var APOYO = {
	id: "apoyo",
	nombre: "Apoyo",
	alto: false,
	descripcion: "Colabora con el rol que más lo necesite."
};
/** Papeles de la tutoría entre pares (conviene alternarlos en parte de la actividad). */
var ROLES_TUTORIA = [
	{
		id: "tutor",
		nombre: "Tutor/a",
		alto: true,
		descripcion: "Explica, pregunta y acompaña sin resolver por el otro."
	},
	{
		id: "tutorado",
		nombre: "Tutorado/a",
		alto: false,
		descripcion: "Practica en voz alta, pregunta y corrige con ayuda."
	},
	{
		id: "par",
		nombre: "Par",
		alto: false,
		descripcion: "Sin nota cargada: el docente define quién tutorea."
	}
];
var ROL_POR_ID = new Map([
	...ROLES,
	APOYO,
	...ROLES_TUTORIA
].map((r) => [r.id, r]));
function costo(id, rol, ctx) {
	let c = 0;
	if (rol.alto && ctx.acompanar.has(id)) c -= 4;
	if (rol.alto && ctx.referentes.has(id)) c += 1;
	const previos = ctx.previos.get(id) ?? [];
	previos.slice(0, 3).forEach((p, i) => {
		if (p === rol.id) c += 3 - i;
	});
	if (rol.alto && previos[0] && ROL_POR_ID.get(previos[0])?.alto) c += 1;
	return c;
}
function permutaciones(n) {
	if (n === 0) return [[]];
	const res = [];
	for (const p of permutaciones(n - 1)) for (let i = 0; i <= p.length; i++) res.push([
		...p.slice(0, i),
		n - 1,
		...p.slice(i)
	]);
	return res;
}
var PERMS = /* @__PURE__ */ new Map();
var permsDe = (n) => {
	if (!PERMS.has(n)) PERMS.set(n, permutaciones(n));
	return PERMS.get(n);
};
/** Asigna un rol a cada miembro de cada grupo (determinístico). */
function asignarRoles(grupos, ctx) {
	return grupos.map((gr) => {
		const k = gr.length;
		if (k === 0) return [];
		if (k > 7) return gr.map((m, i) => ({
			...m,
			rol: ROLES[i]?.id ?? "apoyo"
		}));
		const roles = Array.from({ length: k }, (_, i) => ROLES[i] ?? APOYO);
		let mejor = [];
		let mejorCosto = Infinity;
		for (const p of permsDe(k)) {
			let c = 0;
			for (let i = 0; i < k; i++) c += costo(gr[i].id, roles[p[i]], ctx);
			if (c < mejorCosto) {
				mejorCosto = c;
				mejor = p;
			}
		}
		return gr.map((m, i) => ({
			...m,
			rol: roles[mejor[i]].id
		}));
	});
}
//#endregion
//#region src/lib/server/agrupamientos/seguimiento.ts
var valoracion = z.enum([
	"funciono",
	"regular",
	"no_funciono"
]);
var respuesta = z.object({
	respuesta: valoracion,
	comentario: z.string().trim().max(500).transform((s) => s || null)
});
var evaluacionAdulta = z.object({
	evaluacion: valoracion,
	nota: z.string().trim().max(1e3).transform((s) => s || null)
});
function hashEncuesta(valor) {
	if (typeof valor !== "string" || !/^[a-f0-9]{64}$/.test(valor)) return null;
	return createHash("sha256").update(valor).digest("hex");
}
function nuevaEncuesta() {
	const clave = randomBytes(32).toString("hex");
	return {
		clave,
		tokenHash: hashEncuesta(clave)
	};
}
function finalizado(sesion, hoy = hoyDeClase()) {
	return sesion.estado === "cerrada" && !!sesion.grupoId && (sesion.finalizado || !!sesion.hasta && fechaValida$1(sesion.hasta) && sesion.hasta < hoy);
}
var gruposSchema = z.array(z.array(z.object({
	id: z.number().int().positive().safe(),
	rol: z.unknown().optional()
})).min(1)).min(1);
function integrantes(raw) {
	try {
		const grupos = gruposSchema.parse(JSON.parse(raw));
		const ids = grupos.flat().map((a) => a.id);
		return new Set(ids).size === ids.length ? grupos : null;
	} catch {
		return null;
	}
}
function leerGrupos(raw) {
	return integrantes(raw)?.map((fila) => fila.map((a) => a.id)) ?? null;
}
function gruposLegado(raw, padron) {
	const grupos = integrantes(raw);
	const actuales = new Map(padron.map((a) => [a.id, a.nombre]));
	if (!grupos || !grupos.flat().every((a) => actuales.has(a.id))) return null;
	return grupos.map((fila) => fila.map(({ id, rol: valor }) => {
		const rol = typeof valor === "string" && ROL_POR_ID.has(valor) ? valor : void 0;
		return {
			id,
			nombre: actuales.get(id),
			rol
		};
	}));
}
/** Antes de construir un grafo, recortar los dos extremos y resolver nombres desde Moodle. */
function votosActivos(votos, padron) {
	const nombres = new Map(padron.map((a) => [a.id, a.nombre]));
	const votaron = /* @__PURE__ */ new Set();
	const activos = [];
	for (const v of votos) {
		const id = v.votanteMoodleId;
		if (!nombres.has(id) || votaron.has(id)) continue;
		votaron.add(id);
		const vistos = new Set([id]);
		const calificaciones = [];
		for (const c of v.calificaciones) {
			if (vistos.has(c.id) || !nombres.has(c.id) || !Number.isInteger(c.puntaje) || c.puntaje < 1 || c.puntaje > 5) continue;
			vistos.add(c.id);
			calificaciones.push({
				id: c.id,
				nombre: nombres.get(c.id),
				puntaje: c.puntaje
			});
		}
		const otro = v.bloqueadoMoodleId;
		const bloqueo = otro && otro !== id && nombres.has(otro) ? otro : null;
		activos.push({
			votanteMoodleId: id,
			votanteNombre: nombres.get(id),
			calificaciones,
			bloqueadoMoodleId: bloqueo,
			bloqueadoNombre: bloqueo ? nombres.get(bloqueo) : null
		});
	}
	return activos;
}
function participantes(grupos, padron, avances) {
	const nombres = new Map(padron.map((a) => [a.id, a.nombre]));
	const porAlumno = new Map(avances.map((a) => [a.alumnoMoodleId, a]));
	return grupos.flatMap((grupo, i) => grupo.filter((id) => nombres.has(id)).map((id) => {
		const avance = porAlumno.get(id);
		return {
			id,
			nombre: nombres.get(id),
			grupo: i + 1,
			respondio: !!avance?.respondio,
			vigente: !!avance?.vigente && !avance.respondio
		};
	}));
}
function detalleReservado(padron, votos, historia, devoluciones) {
	const nombres = new Map(padron.map((a) => [a.id, a.nombre]));
	const info = new Map(padron.map((a) => [a.id, {
		emitidas: [],
		recibidas: [],
		pideSepararse: null,
		pidieronSepararse: [],
		historial: [],
		respuesta: null,
		comentario: null
	}]));
	for (const v of votosActivos(votos, padron)) {
		const id = v.votanteMoodleId;
		const emisor = info.get(id);
		for (const [indice, c] of v.calificaciones.entries()) {
			emisor?.emitidas.push({
				nombre: c.nombre,
				puntaje: c.puntaje,
				orden: indice + 1
			});
			info.get(c.id)?.recibidas.push({
				nombre: v.votanteNombre,
				puntaje: c.puntaje,
				orden: indice + 1
			});
		}
		const otro = v.bloqueadoMoodleId;
		if (otro && otro !== id && nombres.has(otro)) {
			if (emisor) emisor.pideSepararse = nombres.get(otro);
			info.get(otro)?.pidieronSepararse.push(nombres.get(id));
		}
	}
	for (const h of historia) for (const grupo of leerGrupos(h.gruposJson) ?? []) for (const id of grupo) info.get(id)?.historial.push({
		fecha: h.fecha,
		titulo: h.titulo,
		tipo: h.tipo,
		companeros: grupo.filter((i) => i !== id && nombres.has(i)).map((i) => nombres.get(i))
	});
	for (const d of devoluciones) {
		const a = info.get(d.alumnoMoodleId);
		if (a && d.respuesta) {
			a.respuesta = d.respuesta;
			a.comentario = d.comentario;
		}
	}
	return Object.fromEntries(info);
}

export { ROLES as R, validarPeriodo as a, padronValido as b, promediar as c, votacionAbierta as d, asignarRoles as e, ROLES_TUTORIA as f, gruposActuales as g, finalizado as h, participantes as i, detalleReservado as j, evaluacionAdulta as k, leerGrupos as l, nuevaEncuesta as m, nombresVisibles as n, enviarVoto as o, padronActivo as p, paseIndividual as q, datosKiosko as r, muestraDe as s, gruposLegado as t, ROL_POR_ID as u, votosActivos as v, hashEncuesta as w, respuesta as x, verificarPase as y };
//# sourceMappingURL=seguimiento-v40Kli2y.js.map
