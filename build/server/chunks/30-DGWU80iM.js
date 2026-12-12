import { p as private_env } from './shared-server-asDUS7ug.js';
import { d as db, E as aulaOrales, G as fichasApoyo } from './db-D3AMiEi_.js';
import { y as puedeVerEvidenciasDeGabinete } from './authz-DBsGhERN.js';
import { e as exigirGabinete } from './acceso-CmhzJDmZ.js';
import { d as destinoCuestionarioCiencias } from './aulaPiloto-DOF4KwBO.js';
import { E as ESTADOS_ORAL, N as NOMBRES_APOYO_ORAL, n as notaOral } from './oral-CxTel9uq.js';
import { l as leerCuestionarioCiencias } from './cuestionario-ciencias-mTt73EBe.js';
import { error } from '@sveltejs/kit';
import { and, eq, inArray } from 'drizzle-orm';
import './chunk-BBx_TEkp.js';
import 'mysql2/promise';
import 'drizzle-orm/mysql2';
import 'drizzle-orm/mysql2/migrator';
import 'drizzle-orm/mysql-core';
import 'node:path';
import 'node:fs';
import './aula-rest-C5MreoLw.js';
import './rest-qugARKMk.js';
import 'zod';

//#region src/lib/server/services/cruceCiencias.ts
var criterios = {
	"Calcula caudales": "caudales",
	"Compara caudales": "caudales",
	"Reconoce una comparación justa": "justificacion"
};
var preguntas = {
	lectura: "¿Qué parte de la consigna entendió mejor al escucharla?",
	guia_visual: "¿Qué paso pudo resolver con la guía sin otra indicación?",
	comunicador: "¿Qué parte de la explicación pudo expresar con el comunicador?",
	tiempo_adicional: "¿Qué pudo completar o revisar con el tiempo extra del oral?",
	otro: "¿En qué parte de la tarea le resultó útil el apoyo del oral?"
};
function rubrica(fila) {
	if (!fila) return {
		estado: "Sin registro",
		puntos: null,
		apoyo: null
	};
	if (fila.estado !== "evaluado") return {
		estado: ESTADOS_ORAL[fila.estado],
		puntos: null,
		apoyo: null
	};
	const apoyo = fila.apoyo ? NOMBRES_APOYO_ORAL[fila.apoyo] ?? null : null;
	if (fila.versionRubrica !== 2) return {
		estado: "Otra versión de la rúbrica",
		puntos: null,
		apoyo
	};
	const { caudales, unidades, justificacion } = fila;
	const nota = notaOral(fila);
	if (nota === null) return {
		estado: "Rúbrica incompleta",
		puntos: null,
		apoyo
	};
	return {
		estado: "Evaluado",
		puntos: {
			caudales,
			unidades,
			justificacion,
			nota
		},
		apoyo
	};
}
function evolucion(alumno, indice) {
	const mediciones = [];
	if (!alumno.errorLectura) for (const intento of alumno.intentos) {
		const valor = intento.puntajes?.[indice];
		if (intento.estado !== "Finalizado" || valor == null) continue;
		mediciones.push({
			intento: intento.numero,
			valor
		});
		if (mediciones.length === 2) break;
	}
	const [actual = null, anterior = null] = mediciones;
	return {
		actual,
		anterior,
		cambio: !actual ? "Sin datos" : !anterior ? "Inicial" : actual.valor === anterior.valor ? "Se mantiene" : actual.valor > anterior.valor ? "Subió" : "Bajó"
	};
}
function proximaObservacion(nombre, nivel, unidades) {
	switch (nombre) {
		case "Calcula caudales": return nivel === 2 ? "En el oral resolvió el cálculo. Pedile que muestre cómo pasa de litros y minutos a L/min en otro ejemplo." : unidades === 2 ? "Pedile que calcule el caudal de cada canilla y explique qué divide por qué." : "Pedile que divida los litros por los minutos y escriba L/min junto a cada resultado.";
		case "Compara caudales": return "Dale dos caudales ya calculados y pedile que elija el mayor. Así se puede observar la comparación por separado.";
		case "Reconoce una comparación justa": return nivel === 2 ? "En el oral justificó su decisión. Probá con otra situación y preguntale qué condiciones mantendría iguales." : "Pedile que explique qué mantendría igual en ambas canillas y qué dato respalda su decisión.";
	}
}
function seguimiento(alumno, objetivos, fila, acuerdo) {
	const oral = rubrica(fila);
	const resultados = objetivos.map((nombre, indice) => {
		const criterio = criterios[nombre];
		return {
			nombre,
			criterio,
			nivel: oral.puntos?.[criterio] ?? null,
			...evolucion(alumno, indice)
		};
	});
	function logros(fuente) {
		const intento = resultados[0]?.[fuente]?.intento;
		if (!intento || !resultados.every((r) => r[fuente]?.intento === intento)) return null;
		return {
			intento,
			cantidad: resultados.filter((r) => r[fuente]?.valor === 1).length
		};
	}
	const actual = logros("actual");
	const anterior = logros("anterior");
	const revisar = resultados.find((r) => r.actual && r.actual.valor < 1);
	let propuesta = null;
	if (revisar) propuesta = proximaObservacion(revisar.nombre, revisar.nivel, oral.puntos?.unidades ?? null);
	else if (resultados.every((r) => r.actual?.valor === 1)) if (oral.puntos?.unidades !== 2 && oral.puntos) propuesta = "Pedile que exprese ambos caudales con sus unidades.";
	else if (oral.puntos?.caudales !== 2) propuesta = "Pedile que muestre en voz alta cómo calcula y compara dos caudales.";
	else propuesta = "Pedile que justifique una comparación nueva con datos y una condición que mantendría igual.";
	const ficha = acuerdo ? {
		ajuste: acuerdo.ajuste,
		ofrecido: acuerdo.ofrecido,
		decision: acuerdo.decision,
		revision: acuerdo.revision
	} : null;
	const preguntaApoyo = oral.apoyo && fila?.apoyo ? preguntas[fila.apoyo] : null;
	return {
		id: alumno.id,
		nombre: alumno.nombre,
		errorLectura: alumno.errorLectura,
		intentos: alumno.errorLectura ? [] : alumno.intentos,
		oral,
		resultados,
		propuesta,
		ficha,
		preguntaApoyo,
		logros: actual ? {
			actual,
			anterior
		} : null
	};
}
function cruzarCiencias(quiz, orales, fichas) {
	const porAlumno = new Map(orales?.map((f) => [f.alumnoMoodleId, f]));
	const acuerdos = new Map(fichas?.map((f) => [f.alumnoMoodleId, f]));
	return {
		titulo: quiz.titulo,
		limiteIntentos: quiz.limiteIntentos,
		errorOrales: orales === null,
		errorFichas: fichas === null,
		estudiantes: quiz.estudiantes.map((a) => seguimiento(a, quiz.objetivos, porAlumno.get(a.id), acuerdos.get(a.id)))
	};
}
//#endregion
//#region src/lib/server/services/registrosCiencias.ts
async function leerRegistrosCiencias(cursoId, tareaId, ids) {
	if (!ids.length) return {
		orales: [],
		fichas: []
	};
	const [orales, fichas] = await Promise.all([Number.isSafeInteger(tareaId) && tareaId > 0 ? db.select({
		alumnoMoodleId: aulaOrales.alumnoMoodleId,
		estado: aulaOrales.estado,
		versionRubrica: aulaOrales.versionRubrica,
		caudales: aulaOrales.caudales,
		unidades: aulaOrales.unidades,
		justificacion: aulaOrales.justificacion,
		apoyo: aulaOrales.apoyo
	}).from(aulaOrales).where(and(eq(aulaOrales.cursoMoodleId, cursoId), eq(aulaOrales.tareaMoodleId, tareaId), inArray(aulaOrales.alumnoMoodleId, ids))).catch(() => null) : null, db.select({
		alumnoMoodleId: fichasApoyo.alumnoMoodleId,
		ajuste: fichasApoyo.ajuste,
		ofrecido: fichasApoyo.ofrecido,
		decision: fichasApoyo.decision,
		revision: fichasApoyo.revision
	}).from(fichasApoyo).where(and(eq(fichasApoyo.cursoMoodleId, cursoId), inArray(fichasApoyo.alumnoMoodleId, ids))).catch(() => null)]);
	return {
		orales,
		fichas
	};
}
//#endregion
//#region src/routes/gabinete/aula-ciencias/+page.server.ts
var load = async ({ locals, setHeaders }) => {
	setHeaders({ "cache-control": "private, no-store" });
	const usuarioId = await exigirGabinete(locals.usuario);
	const destino = destinoCuestionarioCiencias();
	if (!destino) error(404, "El cuestionario de Ciencias no está configurado en el piloto.");
	if (!await puedeVerEvidenciasDeGabinete(usuarioId, destino.cursoId)) error(403, "El curso de Ciencias está fuera de tu alcance de gabinete.");
	const quiz = await leerCuestionarioCiencias(private_env, destino.quizId).catch(() => {
		error(503, "No se pudo consultar el cuestionario o su padrón. Revisá el Moodle de prueba y volvé a intentar.");
	});
	const { orales, fichas } = await leerRegistrosCiencias(destino.cursoId, Number(private_env.MOODLE_AULA_TAREA_ID), quiz.estudiantes.map((e) => e.id));
	return cruzarCiencias(quiz, orales, fichas);
};

var _page_server_ts = /*#__PURE__*/Object.freeze({
	__proto__: null,
	load: load
});

const index = 30;
let component_cache;
const component = async () => component_cache ??= (await import('./_page.svelte-RpWaVFK_.js')).default;
const server_id = "src/routes/gabinete/aula-ciencias/+page.server.ts";
const imports = ["_app/immutable/nodes/30.DsAxd6V-.js","_app/immutable/chunks/C_soZYQ9.js","_app/immutable/chunks/COmfa3Ut.js","_app/immutable/chunks/O956YCrv.js","_app/immutable/chunks/DymAb4Hh.js"];
const stylesheets = ["_app/immutable/assets/30.0BHl-poj.css"];
const fonts = [];

export { component, fonts, imports, index, _page_server_ts as server, server_id, stylesheets };
//# sourceMappingURL=30-DGWU80iM.js.map
