import { d as db, j as divisionesAula, m as materiasDivision, b as agrupamientoSesiones, k as agrupamientoVotos, e as agrupamientoGrupos, n as aulaPlanos } from './db-EpmJEgiT.js';
import { r as rolesDe, j as puedeEvaluarConRoles, i as idCursoDeAlcance, l as puedeGestionarPreceptoriaCurso, h as esAdmin, p as puedeEvaluarCurso, v as veTodasLasSesionesDeCurso } from './authz-DlvN1z8g.js';
import { a as listarAlumnosDeCurso } from './cursos-BLTRB02r.js';
import { h as hoyDeClase } from './fecha2-C5R1YQ7I.js';
import { b as padronValido, a as validarPeriodo, d as votacionAbierta, s as muestraDe, t as gruposLegado, u as ROL_POR_ID, g as gruposActuales } from './seguimiento-v40Kli2y.js';
import { eq, inArray, or, and, desc, sql, getTableColumns, lte, gte } from 'drizzle-orm';
import { randomUUID, randomBytes, randomInt } from 'node:crypto';

//#region src/lib/server/agrupamientos/grafo.ts
var clave = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
function construirGrafo(votos, roster, modo) {
	const nombres = /* @__PURE__ */ new Map();
	for (const v of votos) {
		nombres.set(v.votanteMoodleId, v.votanteNombre);
		for (const c of v.calificaciones) if (!nombres.has(c.id)) nombres.set(c.id, c.nombre);
	}
	for (const a of roster) nombres.set(a.id, a.nombre);
	const votantes = new Set(votos.map((v) => v.votanteMoodleId));
	const puntajes = /* @__PURE__ */ new Map();
	const orden = /* @__PURE__ */ new Map();
	for (const v of votos) {
		const m = /* @__PURE__ */ new Map();
		const o = [];
		for (const c of v.calificaciones) {
			if (c.id === v.votanteMoodleId || m.has(c.id)) continue;
			m.set(c.id, c.puntaje);
			if (modo === "nominacion" || c.puntaje >= 4) o.push(c.id);
		}
		puntajes.set(v.votanteMoodleId, m);
		orden.set(v.votanteMoodleId, o);
	}
	const elige = (a, b) => {
		const p = puntajes.get(a)?.get(b);
		if (p == null) return false;
		return modo === "nominacion" ? true : p >= 4;
	};
	const peso = (a, b) => {
		const p = puntajes.get(a)?.get(b);
		if (p == null) return 0;
		return modo === "nominacion" ? 1 : (p - 1) / 4;
	};
	const recibidasMap = /* @__PURE__ */ new Map();
	const exposicionMap = /* @__PURE__ */ new Map();
	for (const [a, m] of puntajes) for (const [b] of m) {
		if (elige(a, b)) recibidasMap.set(b, (recibidasMap.get(b) ?? 0) + 1);
		if (modo === "calificacion") exposicionMap.set(b, (exposicionMap.get(b) ?? 0) + 1);
	}
	const exposicion = (b) => modo === "nominacion" ? votantes.size - (votantes.has(b) ? 1 : 0) : exposicionMap.get(b) ?? 0;
	const paresMutuos = [];
	const mutuas = /* @__PURE__ */ new Map();
	for (const [a, o] of orden) for (const b of o) if (a < b && elige(b, a)) {
		paresMutuos.push([a, b]);
		mutuas.set(a, [...mutuas.get(a) ?? [], b]);
		mutuas.set(b, [...mutuas.get(b) ?? [], a]);
	}
	const bloqueos = /* @__PURE__ */ new Set();
	const paresBloqueados = [];
	const rechazos = /* @__PURE__ */ new Map();
	for (const v of votos) {
		const b = v.bloqueadoMoodleId;
		if (b == null || b === v.votanteMoodleId) continue;
		rechazos.set(b, (rechazos.get(b) ?? 0) + 1);
		const k = clave(v.votanteMoodleId, b);
		if (!bloqueos.has(k)) {
			bloqueos.add(k);
			paresBloqueados.push(v.votanteMoodleId < b ? [v.votanteMoodleId, b] : [b, v.votanteMoodleId]);
		}
	}
	const ids = new Set([...roster.map((a) => a.id), ...votantes]);
	if (roster.length === 0) for (const id of nombres.keys()) ids.add(id);
	return {
		modo,
		alumnos: [...ids].map((id) => ({
			id,
			nombre: nombres.get(id) ?? `#${id}`
		})).sort((x, y) => x.nombre.localeCompare(y.nombre, "es")),
		nombre: (id) => nombres.get(id) ?? `#${id}`,
		votantes,
		elige,
		peso,
		opino: (a, b) => a !== b && (modo === "nominacion" ? votantes.has(a) : puntajes.get(a)?.has(b) === true),
		eleccionesDe: (a) => orden.get(a) ?? [],
		recibidas: (b) => recibidasMap.get(b) ?? 0,
		exposicion,
		mutuasDe: (a) => mutuas.get(a) ?? [],
		paresMutuos,
		bloqueado: (a, b) => bloqueos.has(clave(a, b)),
		rechazosRecibidos: (b) => rechazos.get(b) ?? 0,
		paresBloqueados
	};
}
/** Capacidades equilibradas: N alumnos en grupos de ~tamano (difieren a lo sumo en 1). */
function capacidades(n, tamano) {
	const numGrupos = Math.max(1, Math.ceil(n / Math.max(1, tamano)));
	const base = Math.floor(n / numGrupos);
	const extra = n % numGrupos;
	return Array.from({ length: numGrupos }, (_, i) => base + (i < extra ? 1 : 0));
}
/**
* Reparte una lista ya ordenada en "serpiente" (1,2,3…3,2,1) para que cada
* grupo reciba de cada franja del orden. Nunca junta a dos alumnos con pedido
* de no quedar juntos si existe algún grupo con lugar donde no choquen.
*/
function distribuirSerpentina(ordenados, tamano, bloqueado) {
	if (ordenados.length === 0) return [];
	const caps = capacidades(ordenados.length, tamano);
	const G = caps.length;
	const grupos = Array.from({ length: G }, () => []);
	const conflictos = (gi, x) => grupos[gi].filter((m) => bloqueado(m.id, x.id)).length;
	let g = 0;
	let dir = 1;
	const avanzar = () => {
		g += dir;
		if (g >= G) {
			g = G - 1;
			dir = -1;
		} else if (g < 0) {
			g = 0;
			dir = 1;
		}
	};
	for (const x of ordenados) {
		let elegido = -1;
		let gg = g;
		let dd = dir;
		for (let k = 0; k < 2 * G && elegido < 0; k++) {
			if (grupos[gg].length < caps[gg] && conflictos(gg, x) === 0) elegido = gg;
			gg += dd;
			if (gg >= G) {
				gg = G - 1;
				dd = -1;
			} else if (gg < 0) {
				gg = 0;
				dd = 1;
			}
		}
		if (elegido < 0) {
			let mejor = -1;
			for (let i = 0; i < G; i++) {
				if (grupos[i].length >= caps[i]) continue;
				if (mejor < 0 || conflictos(i, x) < conflictos(mejor, x) || conflictos(i, x) === conflictos(mejor, x) && grupos[i].length < grupos[mejor].length) mejor = i;
			}
			elegido = mejor < 0 ? 0 : mejor;
		}
		grupos[elegido].push(x);
		avanzar();
	}
	return repararBloqueos(grupos.filter((gr) => gr.length > 0), bloqueado);
}
/**
* Si quedó algún par con pedido de no estar juntos (los últimos en ubicarse
* pueden no tener opción), intercambia a uno de ellos con alguien de otro
* grupo siempre que baje la cantidad de choques. No toca nada más.
*/
function repararBloqueos(grupos, bloqueado) {
	const choques = (gr) => {
		let c = 0;
		for (let i = 0; i < gr.length; i++) for (let j = i + 1; j < gr.length; j++) if (bloqueado(gr[i].id, gr[j].id)) c++;
		return c;
	};
	for (let ronda = 0; ronda < 10; ronda++) {
		let cambio = false;
		for (let gi = 0; gi < grupos.length; gi++) {
			if (choques(grupos[gi]) === 0) continue;
			for (let a = 0; a < grupos[gi].length && choques(grupos[gi]) > 0; a++) for (let gj = 0; gj < grupos.length; gj++) {
				if (gj === gi) continue;
				let hecho = false;
				for (let b = 0; b < grupos[gj].length; b++) {
					const antes = choques(grupos[gi]) + choques(grupos[gj]);
					const x = grupos[gi][a];
					const y = grupos[gj][b];
					grupos[gi][a] = y;
					grupos[gj][b] = x;
					if (choques(grupos[gi]) + choques(grupos[gj]) < antes) {
						hecho = true;
						cambio = true;
						break;
					}
					grupos[gi][a] = x;
					grupos[gj][b] = y;
				}
				if (hecho) break;
			}
		}
		if (!cambio) break;
	}
	return grupos;
}
/**
* Mejora local: intercambia alumnos de la MISMA franja entre grupos (así no se
* rompe el equilibrio) para que cada uno tenga al menos un vínculo dentro de su
* grupo, y para deshacer pedidos de no quedar juntos que hayan quedado.
*/
function mejorarConApoyo(grupos, franjaDe, g, rondas = 20) {
	const res = grupos.map((gr) => [...gr]);
	const valor = (gr) => {
		let v = 0;
		for (const m of gr) if (gr.some((x) => x.id !== m.id && (g.elige(m.id, x.id) || g.elige(x.id, m.id)))) v += 1;
		for (let i = 0; i < gr.length; i++) for (let j = i + 1; j < gr.length; j++) if (g.bloqueado(gr[i].id, gr[j].id)) v -= 100;
		return v;
	};
	for (let r = 0; r < rondas; r++) {
		let mejoro = false;
		for (let gi = 0; gi < res.length; gi++) for (let gj = gi + 1; gj < res.length; gj++) for (let a = 0; a < res[gi].length; a++) for (let b = 0; b < res[gj].length; b++) {
			const x = res[gi][a];
			const y = res[gj][b];
			if (franjaDe(x.id) !== franjaDe(y.id)) continue;
			const antes = valor(res[gi]) + valor(res[gj]);
			res[gi][a] = y;
			res[gj][b] = x;
			if (valor(res[gi]) + valor(res[gj]) > antes) mejoro = true;
			else {
				res[gi][a] = x;
				res[gj][b] = y;
			}
		}
		if (!mejoro) break;
	}
	return res;
}
/** Barajado determinístico (misma semilla → mismo orden). */
function barajar(arr, semilla) {
	const a = [...arr];
	let t = semilla >>> 0;
	const rand = () => {
		t = t + 1831565813 | 0;
		let r = Math.imul(t ^ t >>> 15, 1 | t);
		r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
		return ((r ^ r >>> 14) >>> 0) / 4294967296;
	};
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}
/** Grupos al azar (reproducibles por semilla) que respetan los pedidos de no quedar juntos. */
function agruparAlAzar(g, tamano, semilla) {
	return distribuirSerpentina(barajar(g.alumnos, semilla), tamano, g.bloqueado);
}
//#endregion
//#region src/lib/server/agrupamientos/distribuir.ts
var prohibido = -Infinity;
function relaciones(padron, votos, opciones, maximo) {
	const n = padron.length;
	const indice = new Map(padron.map((a, i) => [a.id, i]));
	const puntos = Array.from({ length: n }, () => new Int8Array(n));
	const peso = Array.from({ length: n }, () => new Float64Array(n));
	const restricciones = new Uint32Array(n);
	for (const v of votos) {
		const i = indice.get(v.votanteMoodleId);
		if (i === void 0) continue;
		const j = v.bloqueadoMoodleId === null ? void 0 : indice.get(v.bloqueadoMoodleId);
		if (j !== void 0 && i !== j && peso[i][j] !== prohibido) {
			peso[i][j] = peso[j][i] = prohibido;
			restricciones[i]++;
			restricciones[j]++;
		}
		for (const c of v.calificaciones) {
			const k = indice.get(c.id);
			if (k !== void 0 && i !== k && Number.isInteger(c.puntaje) && c.puntaje >= 1 && c.puntaje <= 5) puntos[i][k] = c.puntaje - 3;
		}
	}
	const notas = padron.map((a) => opciones.criterio === "desempeno" ? opciones.notas?.[a.id] : void 0);
	const conocidas = notas.filter((x) => Number.isFinite(x));
	const rango = conocidas.length ? Math.max(...conocidas) - Math.min(...conocidas) || 1 : 1;
	for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
		if (peso[i][j] === prohibido) continue;
		let valor = 0;
		if (opciones.criterio === "afinidad") {
			const a = puntos[i][j], b = puntos[j][i];
			valor = a + b + Math.min(0, a, b) / 2 + (a > 0 && b > 0 ? 3 : 0);
		} else if (Number.isFinite(notas[i]) && Number.isFinite(notas[j])) {
			const distancia = Math.abs(notas[i] - notas[j]) / rango;
			valor = distancia + distancia ** 2 - (maximo > 2 ? 2 * maximo : 0);
		}
		peso[i][j] = peso[j][i] = valor;
	}
	const rotacion = opciones.criterio === "afinidad" ? 1.25 : .01;
	for (const grupo of opciones.anteriores ?? []) {
		const ids = [...new Set(grupo)].map((id) => indice.get(id)).filter((x) => x !== void 0);
		for (const a of ids) for (const b of ids) if (a !== b) peso[a][b] -= rotacion;
		if (maximo === 2 && ids.length === 1) {
			const a = ids[0];
			for (let b = 0; b < n; b++) {
				peso[a][b] += .001;
				peso[b][a] += .001;
			}
		}
	}
	return {
		peso,
		restricciones,
		notas
	};
}
function bancos(orden, peso) {
	const n = orden.length;
	const vecinos = peso.map((fila, i) => orden.filter((j) => i !== j && fila[j] !== prohibido).sort((a, b) => fila[b] - fila[a]));
	const pareja = new Int32Array(n).fill(-1);
	for (const v of orden) {
		if (pareja[v] !== -1) continue;
		const u = vecinos[v].find((x) => pareja[x] === -1);
		if (u !== void 0) {
			pareja[v] = u;
			pareja[u] = v;
		}
	}
	function aumentar(raiz) {
		const padre = new Int32Array(n).fill(-1);
		const base = Int32Array.from({ length: n }, (_, i) => i);
		const visitado = new Uint8Array(n);
		const cola = [raiz];
		visitado[raiz] = 1;
		function ancestro(a, b) {
			const camino = new Uint8Array(n);
			for (;;) {
				a = base[a];
				camino[a] = 1;
				if (pareja[a] === -1) break;
				a = padre[pareja[a]];
			}
			while (!camino[base[b]]) b = padre[pareja[base[b]]];
			return base[b];
		}
		function contraer(a, b) {
			const comun = ancestro(a, b);
			const ciclo = new Uint8Array(n);
			function marcar(v, hijo) {
				while (base[v] !== comun) {
					const otro = pareja[v];
					ciclo[base[v]] = ciclo[base[otro]] = 1;
					padre[v] = hijo;
					hijo = otro;
					v = padre[otro];
				}
			}
			marcar(a, b);
			marcar(b, a);
			for (let i = 0; i < n; i++) {
				if (!ciclo[base[i]]) continue;
				base[i] = comun;
				if (!visitado[i]) {
					visitado[i] = 1;
					cola.push(i);
				}
			}
		}
		for (let p = 0; p < cola.length; p++) {
			const v = cola[p];
			for (const u of vecinos[v]) {
				if (base[v] === base[u] || pareja[v] === u) continue;
				if (u === raiz || pareja[u] !== -1 && padre[pareja[u]] !== -1) contraer(v, u);
				else if (padre[u] === -1) {
					padre[u] = v;
					if (pareja[u] === -1) {
						for (let x = u; x !== -1;) {
							const y = padre[x], siguiente = pareja[y];
							pareja[x] = y;
							pareja[y] = x;
							x = siguiente;
						}
						return;
					}
					const otro = pareja[u];
					visitado[otro] = 1;
					cola.push(otro);
				}
			}
		}
	}
	for (const v of orden) if (pareja[v] === -1) aumentar(v);
	const grupos = [];
	for (const v of orden) if (pareja[v] === -1) grupos.push([v]);
	else if (v < pareja[v]) grupos.push([v, pareja[v]]);
	return grupos;
}
function aporte(peso, alumno, grupo, excluir = -1) {
	let total = 0;
	for (const miembro of grupo) if (miembro !== excluir) total += peso[alumno][miembro];
	return total;
}
function equipos(orden, peso, maximo) {
	const grupos = Array.from({ length: Math.ceil(orden.length / maximo) }, () => []);
	for (const alumno of orden) {
		let destino;
		let mejor = prohibido;
		for (const grupo of grupos) {
			if (grupo.length >= maximo || destino && grupo.length > destino.length) continue;
			const valor = aporte(peso, alumno, grupo);
			if (valor !== prohibido && (!destino || grupo.length < destino.length || valor > mejor)) {
				destino = grupo;
				mejor = valor;
			}
		}
		if (destino) {
			destino.push(alumno);
			continue;
		}
		let ubicado = false;
		for (const grupo of grupos) {
			for (let i = 0; i < grupo.length; i++) {
				const otro = grupo[i];
				if (aporte(peso, alumno, grupo, otro) === prohibido) continue;
				const libre = grupos.find((g) => g !== grupo && g.length < maximo && aporte(peso, otro, g) !== prohibido);
				if (!libre) continue;
				libre.push(otro);
				grupo[i] = alumno;
				ubicado = true;
				break;
			}
			if (ubicado) break;
		}
		if (!ubicado) grupos.push([alumno]);
	}
	let cambio;
	do {
		cambio = false;
		for (const chico of grupos) for (const grande of grupos) {
			if (grande.length < chico.length + 2) continue;
			const indice = grande.findIndex((a) => aporte(peso, a, chico) !== prohibido);
			if (indice >= 0) {
				chico.push(grande.splice(indice, 1)[0]);
				cambio = true;
			}
		}
	} while (cambio);
	return grupos;
}
function mejorar(grupos, peso) {
	for (let ronda = 0; ronda < 8; ronda++) {
		let cambio = false;
		for (let i = 0; i < grupos.length; i++) for (let j = 0; j < i; j++) {
			const a = grupos[i], b = grupos[j];
			for (let x = 0; x < a.length; x++) for (let y = 0; y < b.length; y++) {
				const u = a[x], v = b[y];
				const antes = aporte(peso, u, a, u) + aporte(peso, v, b, v);
				if (aporte(peso, u, b, v) + aporte(peso, v, a, u) > antes + 1e-9) {
					a[x] = v;
					b[y] = u;
					cambio = true;
				}
			}
		}
		if (!cambio) break;
	}
}
function distribuir(alumnos, votos, opciones) {
	const unicos = /* @__PURE__ */ new Map();
	for (const { id, nombre } of alumnos) if (!unicos.has(id)) unicos.set(id, {
		id,
		nombre
	});
	const padron = [...unicos.values()];
	if (!padron.length) return [];
	const maximo = opciones.tipo === "bancos" ? 2 : Number.isFinite(opciones.tamano) ? Math.min(10, Math.max(2, Math.trunc(opciones.tamano))) : 4;
	const { peso, restricciones, notas } = relaciones(padron, votos, opciones, maximo);
	const indices = padron.map((_, i) => i);
	const orden = opciones.criterio === "azar" ? barajar(indices, opciones.semilla ?? Math.floor(Math.random() * 2 ** 32)) : indices;
	orden.sort((a, b) => {
		if (restricciones[a] !== restricciones[b]) return restricciones[b] - restricciones[a];
		const x = notas[a], y = notas[b];
		if (!Number.isFinite(x)) return Number.isFinite(y) ? 1 : 0;
		return Number.isFinite(y) ? y - x : -1;
	});
	const grupos = maximo === 2 ? bancos(orden, peso) : equipos(orden, peso, maximo);
	mejorar(grupos, peso);
	for (const grupo of grupos) grupo.sort((a, b) => a - b);
	return grupos.sort((a, b) => a[0] - b[0]).map((g) => g.map((i) => padron[i]));
}
//#endregion
//#region src/lib/server/agrupamientos/cierre.ts
var Aviso = class extends Error {};
function parseCalificaciones(raw) {
	try {
		const arr = JSON.parse(raw);
		if (!Array.isArray(arr)) return [];
		return arr.map((c) => ({
			id: Number(c.id),
			nombre: String(c.nombre ?? ""),
			puntaje: Number(c.puntaje)
		})).filter((c) => Number.isInteger(c.id) && c.id > 0 && Number.isInteger(c.puntaje) && c.puntaje >= 1 && c.puntaje <= 5);
	} catch {
		return [];
	}
}
async function listarVotos(sesionId, tx = db) {
	return (await tx.select().from(agrupamientoVotos).where(eq(agrupamientoVotos.sesionId, sesionId)).orderBy(agrupamientoVotos.votanteNombre)).map((r) => ({
		id: r.id,
		votanteMoodleId: r.votanteMoodleId,
		votanteNombre: r.votanteNombre,
		calificaciones: parseCalificaciones(r.calificaciones),
		bloqueadoMoodleId: r.bloqueadoMoodleId,
		bloqueadoNombre: r.bloqueadoNombre
	}));
}
async function bloquear(tx, id) {
	const [s] = await tx.select({
		...getTableColumns(agrupamientoSesiones),
		fecha: sql`date_format(${agrupamientoSesiones.fecha}, '%Y-%m-%d')`
	}).from(agrupamientoSesiones).where(eq(agrupamientoSesiones.id, id)).for("update");
	if (!s) throw new Aviso("La votación ya no está disponible.");
	return s;
}
async function reservar(tx, divisionId, desde, hasta) {
	const [fila] = await tx.select().from(divisionesAula).where(eq(divisionesAula.id, divisionId)).for("update");
	if (!fila || !validarPeriodo(desde, hasta, hoyDeClase())) throw new Aviso("Revisá las fechas del período.");
	const [otra] = await tx.select().from(agrupamientoSesiones).where(and(eq(agrupamientoSesiones.divisionId, divisionId), eq(agrupamientoSesiones.tipo, "bancos"), eq(agrupamientoSesiones.finalizado, false), lte(agrupamientoSesiones.fecha, hasta), gte(agrupamientoSesiones.hasta, desde))).limit(1);
	if (otra) throw new Aviso("El curso ya tiene bancos reservados para ese período en «" + otra.titulo + "». Elegí otras fechas o finalizá la distribución anterior.");
}
async function guardarResultado(tx, s, padron, respuestas, notas, origenAnterior = null) {
	if (s.grupoId) return;
	if (!padronValido(padron) || s.tipo === "legado") throw new Aviso("Revisá la matrícula y la división del curso.");
	const bancos = s.tipo === "bancos";
	let anteriores = [];
	if (bancos && s.divisionId) {
		const [ultimo] = await tx.select({ datos: agrupamientoGrupos.gruposJson }).from(agrupamientoSesiones).innerJoin(agrupamientoGrupos, eq(agrupamientoGrupos.id, agrupamientoSesiones.grupoId)).where(and(eq(agrupamientoSesiones.divisionId, s.divisionId), eq(agrupamientoSesiones.tipo, "bancos"), lte(agrupamientoSesiones.fecha, s.fecha))).orderBy(desc(agrupamientoSesiones.fecha), desc(agrupamientoGrupos.id)).limit(1);
		if (ultimo) anteriores = gruposActuales(ultimo.datos, padron).map((g) => g.map((a) => a.id));
	}
	const resultado = distribuir(padron, respuestas, {
		tipo: s.tipo,
		criterio: s.criterio,
		tamano: s.tamano,
		notas,
		anteriores
	});
	const gruposJson = JSON.stringify(resultado);
	const [g] = await tx.insert(agrupamientoGrupos).values({
		sesionId: s.id,
		nombre: s.titulo,
		modo: bancos ? "ubicacion" : s.criterio,
		gruposJson,
		metaJson: origenAnterior
	});
	if (bancos) await tx.insert(aulaPlanos).values({
		cursoMoodleId: s.cursoMoodleId,
		cursoNombre: s.cursoNombre,
		nombre: s.titulo,
		columnas: 3,
		bancosJson: gruposJson,
		origen: "votacion",
		sesionId: s.id,
		vigente: true,
		createdBy: s.createdBy
	});
	await tx.update(agrupamientoSesiones).set({
		estado: "cerrada",
		grupoId: g.insertId,
		votoToken: null,
		updatedAt: /* @__PURE__ */ new Date()
	}).where(eq(agrupamientoSesiones.id, s.id));
}
async function nuevaDistribucion(d, padron, notas) {
	if (!padronValido(padron) || !validarPeriodo(d.fecha, d.hasta, hoyDeClase())) throw new Aviso("Revisá la matrícula y el período.");
	return db.transaction(async (tx) => {
		if (d.tipo === "bancos") {
			if (!d.divisionId || d.criterio !== "afinidad" || d.tamano !== 2) throw new Aviso("Revisá la división.");
			await reservar(tx, d.divisionId, d.fecha, d.hasta);
		}
		const votar = d.criterio === "afinidad";
		const [r] = await tx.insert(agrupamientoSesiones).values({
			...d,
			estado: "abierta",
			cantidadEvaluar: 5,
			modoVoto: "calificacion",
			permiteBloqueo: votar,
			semilla: votar ? randomBytes(32).toString("hex") : null,
			votoToken: votar ? randomUUID() : null,
			padronJson: JSON.stringify(padron)
		});
		if (!votar) await guardarResultado(tx, await bloquear(tx, r.insertId), padron, [], notas);
		return r.insertId;
	});
}
function fila(sesionId, v) {
	return {
		sesionId,
		votanteMoodleId: v.votanteMoodleId,
		votanteNombre: v.votanteNombre,
		calificaciones: JSON.stringify(v.calificaciones),
		bloqueadoMoodleId: v.bloqueadoMoodleId,
		bloqueadoNombre: v.bloqueadoNombre
	};
}
async function registrarVoto(id, voto, token, padron) {
	return db.transaction(async (tx) => {
		const s = await bloquear(tx, id);
		if (!votacionAbierta(s) || token !== void 0 && token !== s.votoToken || !padronValido(padron) || !padron.some((a) => a.id === voto.votanteMoodleId)) return "cerrada";
		const previos = await listarVotos(id, tx);
		if (previos.some((v) => v.votanteMoodleId === voto.votanteMoodleId)) return "ya_voto";
		await tx.insert(agrupamientoVotos).values(fila(id, voto));
		const emitidos = [...previos, voto];
		if (s.tipo !== "legado" && padron.every((a) => emitidos.some((v) => v.votanteMoodleId === a.id))) await guardarResultado(tx, s, padron, emitidos);
		return "ok";
	});
}
async function cerrar(id, padron, opciones) {
	return db.transaction(async (tx) => {
		const s = await bloquear(tx, id);
		if (s.grupoId) return;
		if (s.finalizado || !padronValido(padron)) throw new Aviso("Revisá la matrícula y el estado de la votación.");
		const emitidos = await listarVotos(id, tx);
		const origen = s.tipo === "legado" ? JSON.stringify({
			fechaVotacion: s.fecha,
			materiaId: s.cursoMoodleId,
			materia: s.cursoNombre
		}) : null;
		const faltan = padron.filter((a) => !emitidos.some((v) => v.votanteMoodleId === a.id));
		if (s.tipo === "legado") {
			const d = opciones.division;
			const fecha = hoyDeClase(), hasta = opciones.hasta ?? "";
			if (!d || !d.materias.includes(s.cursoMoodleId) || !emitidos.length) throw new Aviso("Para recuperar los votos, vinculá la materia con su curso.");
			await reservar(tx, d.id, fecha, hasta);
			const cambios = {
				tipo: "bancos",
				divisionId: d.id,
				cursoMoodleId: d.cursoBaseId,
				cursoNombre: d.nombre,
				fecha,
				hasta,
				padronJson: JSON.stringify(padron)
			};
			await tx.update(agrupamientoSesiones).set(cambios).where(eq(agrupamientoSesiones.id, id));
			Object.assign(s, cambios);
		} else if (opciones.simular && votacionAbierta(s)) for (const a of faltan) {
			const lista = muestraDe(s, a.id, padron);
			const evitar = a === faltan[0] ? lista[0] : null;
			const v = {
				votanteMoodleId: a.id,
				votanteNombre: a.nombre,
				calificaciones: lista.map((c) => ({
					...c,
					puntaje: randomInt(1, 6)
				})),
				bloqueadoMoodleId: evitar?.id ?? null,
				bloqueadoNombre: evitar?.nombre ?? null
			};
			await tx.insert(agrupamientoVotos).values(fila(id, v));
			emitidos.push(v);
		}
		if (!opciones.parcial && padron.some((a) => !emitidos.some((v) => v.votanteMoodleId === a.id))) throw new Aviso("Todavía faltan votos. Confirmá el cierre parcial.");
		if (!emitidos.some((v) => padron.some((a) => a.id === v.votanteMoodleId))) throw new Aviso("Hace falta al menos un voto del curso.");
		await guardarResultado(tx, s, padron, emitidos, void 0, origen);
	});
}
async function finalizar(id, conResultado) {
	await db.transaction(async (tx) => {
		const s = await bloquear(tx, id);
		if (s.tipo === "legado" || !!s.grupoId !== conResultado || s.finalizado) throw new Aviso("El estado cambió. Recargá la página.");
		await tx.update(agrupamientoSesiones).set({
			finalizado: true,
			estado: "cerrada",
			votoToken: null,
			updatedAt: /* @__PURE__ */ new Date()
		}).where(eq(agrupamientoSesiones.id, id));
		await tx.update(aulaPlanos).set({ vigente: false }).where(and(eq(aulaPlanos.sesionId, id), eq(aulaPlanos.origen, "votacion")));
	});
}
//#endregion
//#region src/lib/server/agrupamientos/divisiones.ts
async function divisiones() {
	const [lista, materias] = await Promise.all([db.select().from(divisionesAula).orderBy(divisionesAula.nombre), db.select().from(materiasDivision)]);
	return lista.map((d) => ({
		...d,
		materias: materias.filter((m) => m.divisionId === d.id).map((m) => m.cursoMoodleId)
	})).filter((d) => d.materias.includes(d.cursoBaseId));
}
async function divisionDe(materiaId) {
	return (await divisiones()).find((d) => d.materias.includes(materiaId)) ?? null;
}
async function alumnosDe(id) {
	return (await listarAlumnosDeCurso(id)).map((a) => ({
		id: a.id,
		nombre: a.fullname.trim().slice(0, 200)
	})).sort((a, b) => a.id - b.id);
}
async function mismaMatricula(ids) {
	if (!ids.length) return false;
	const padrones = await Promise.all(ids.map(alumnosDe));
	const base = padrones[0];
	return base.length >= 2 && new Set(base.map((a) => a.id)).size === base.length && padrones.every((p) => p.length === base.length && p.every((a, i) => a.id === base[i].id && !!a.nombre));
}
async function gestionaBancos(uid, d) {
	const roles = await rolesDe(uid);
	if (roles.some((r) => r.rol === "admin" || r.rol === "directivo")) return true;
	const pre = roles.filter((r) => r.rol === "preceptor");
	if (pre.length && pre.every((r) => r.scope === null)) return true;
	const autorizadas = d.materias.filter((id) => puedeEvaluarConRoles(roles, id) || pre.some((r) => idCursoDeAlcance(r.scope) === id));
	if (autorizadas.includes(d.cursoBaseId)) return true;
	if (!autorizadas.length) return false;
	return mismaMatricula([d.cursoBaseId, autorizadas[0]]).catch(() => false);
}
async function guardarDivision(nombre, cursoBaseId, ids) {
	return db.transaction(async (tx) => {
		const [fila] = await tx.insert(divisionesAula).values({
			nombre,
			cursoBaseId
		});
		await tx.insert(materiasDivision).values(ids.map((cursoMoodleId) => ({
			cursoMoodleId,
			divisionId: fila.insertId
		})));
		return fila.insertId;
	});
}
//#endregion
//#region src/lib/server/agrupamientos/stats.ts
function media(nums) {
	if (nums.length === 0) return 0;
	return nums.reduce((a, b) => a + b, 0) / nums.length;
}
function mediana(nums) {
	if (nums.length === 0) return 0;
	const s = [...nums].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}
/** Desviación estándar muestral (igual que statistics.stdev de Python). */
function desviacion(nums) {
	if (nums.length < 2) return 0;
	const m = media(nums);
	const varianza = nums.reduce((a, b) => a + (b - m) ** 2, 0) / (nums.length - 1);
	return Math.sqrt(varianza);
}
function redondear(n, decimales = 2) {
	const f = 10 ** decimales;
	return Math.round(n * f) / f;
}
//#endregion
//#region src/lib/server/agrupamientos/analizar.ts
var BASE_MINIMA = 3;
function analizarRelacionesSociales(g) {
	if (g.votantes.size === 0) return null;
	const nom = g.modo === "nominacion";
	const ref = (id) => ({
		id,
		nombre: g.nombre(id)
	});
	const metricas = g.alumnos.map((a) => {
		const exposicion = g.exposicion(a.id);
		const recibidas = g.recibidas(a.id);
		return {
			id: a.id,
			nombre: a.nombre,
			voto: g.votantes.has(a.id),
			recibidas,
			exposicion,
			tasa: exposicion > 0 ? redondear(recibidas / exposicion, 3) : null,
			mutuas: g.mutuasDe(a.id).length,
			rechazos: g.rechazosRecibidos(a.id)
		};
	});
	const conBase = metricas.filter((m) => m.exposicion >= BASE_MINIMA && m.tasa != null);
	const tasas = conBase.map((m) => m.tasa);
	const mediaT = media(tasas);
	const desvT = desviacion(tasas);
	let elecciones = 0;
	let devueltas = 0;
	for (const a of g.votantes) for (const b of g.eleccionesDe(a)) {
		if (!g.opino(b, a)) continue;
		elecciones++;
		if (g.elige(b, a)) devueltas++;
	}
	const porcentajeReciprocidad = elecciones > 0 ? redondear(devueltas / elecciones * 100, 0) : 0;
	const reciprocas = g.paresMutuos.map(([a, b]) => ({
		a: ref(a),
		b: ref(b)
	}));
	const vecinos = /* @__PURE__ */ new Map();
	for (const [a, b] of g.paresMutuos) {
		vecinos.set(a, [...vecinos.get(a) ?? [], b]);
		vecinos.set(b, [...vecinos.get(b) ?? [], a]);
	}
	const visto = /* @__PURE__ */ new Set();
	const clusters = [];
	for (const inicio of vecinos.keys()) {
		if (visto.has(inicio)) continue;
		const comp = [];
		const pila = [inicio];
		visto.add(inicio);
		while (pila.length) {
			const x = pila.pop();
			comp.push(x);
			for (const y of vecinos.get(x) ?? []) if (!visto.has(y)) {
				visto.add(y);
				pila.push(y);
			}
		}
		if (comp.length < 2) continue;
		const enComp = new Set(comp);
		const aristas = g.paresMutuos.filter(([a, b]) => enComp.has(a) && enComp.has(b)).length;
		const posibles = comp.length * (comp.length - 1) / 2;
		clusters.push({
			miembros: comp.map(ref).sort((x, y) => x.nombre.localeCompare(y.nombre, "es")),
			densidad: redondear(aristas / posibles * 100, 0)
		});
	}
	clusters.sort((a, b) => b.miembros.length - a.miembros.length || b.densidad - a.densidad);
	const paraAcompanar = [];
	const menosElegidos = [];
	for (const m of metricas) {
		const observaciones = [];
		const sugerencias = [];
		let prioridad = 0;
		const conDatos = m.exposicion >= BASE_MINIMA && m.tasa != null;
		let pocoElegido = false;
		if (conDatos && m.recibidas === 0) {
			observaciones.push(nom ? `Nadie lo eligió en esta votación (podían hacerlo ${m.exposicion} compañeros).` : `Ninguno de los ${m.exposicion} compañeros que lo calificaron le dio 4 o 5.`);
			prioridad += 3;
			pocoElegido = true;
		} else if (conDatos && desvT > 0 && m.tasa < mediaT - desvT) {
			observaciones.push("Recibió menos elecciones que la mayoría del curso.");
			prioridad += 2;
			pocoElegido = true;
		}
		if (nom && m.voto && m.mutuas === 0 && m.recibidas > 0) {
			observaciones.push("Ninguna de sus elecciones fue recíproca.");
			prioridad += 1;
		}
		if (m.rechazos >= 2) {
			observaciones.push(`${m.rechazos} compañeros pidieron no quedar en el mismo grupo.`);
			prioridad += 2;
		} else if (m.rechazos === 1) {
			observaciones.push("Un compañero pidió no quedar en el mismo grupo.");
			prioridad += 1;
		}
		if (pocoElegido) menosElegidos.push(m.id);
		if (prioridad < 2) continue;
		if (!m.voto) observaciones.push("No participó de la votación.");
		const eligio = g.eleccionesDe(m.id).map(g.nombre);
		if (eligio.length > 0) sugerencias.push(`Ubicarlo con al menos uno de los compañeros que eligió: ${eligio.join(", ")}.`);
		else sugerencias.push("Ubicarlo con compañeros receptivos y con buena disposición.");
		sugerencias.push("Asignarle un rol con valor y responsabilidad dentro del grupo (vocero, coordinador de materiales, relator).");
		if (pocoElegido) sugerencias.push("Hacer visible alguna fortaleza suya frente al grupo para elevar su reconocimiento.");
		if (m.rechazos > 0) sugerencias.push("Evitar ubicarlo con quienes marcaron incompatibilidad; trabajar ese vínculo aparte.");
		paraAcompanar.push({
			id: m.id,
			nombre: m.nombre,
			prioridad: Math.min(prioridad, 5),
			observaciones,
			sugerencias
		});
	}
	paraAcompanar.sort((a, b) => b.prioridad - a.prioridad || a.nombre.localeCompare(b.nombre, "es"));
	const referentes = [];
	for (const m of conBase) {
		if (m.rechazos > 0) continue;
		if (!(m.tasa >= mediaT + desvT && m.recibidas >= BASE_MINIMA)) continue;
		const cualidades = [nom ? `Lo eligieron ${m.recibidas} de ${m.exposicion} compañeros` : `${m.recibidas} de ${m.exposicion} compañeros le dieron 4 o 5`];
		if (m.mutuas >= 2) cualidades.push(`${m.mutuas} vínculos recíprocos`);
		referentes.push({
			id: m.id,
			nombre: m.nombre,
			puntaje: m.recibidas,
			cualidades
		});
	}
	referentes.sort((a, b) => b.puntaje - a.puntaje);
	const totalCurso = g.alumnos.length;
	const participacion = totalCurso > 0 ? redondear(g.votantes.size / totalCurso * 100, 0) : 0;
	const advertencias = [];
	if (!nom) advertencias.push("Sesión con el formato anterior: cada alumno calificó solo a unos pocos compañeros asignados al azar, así que casi ningún par se evaluó mutuamente. Los vínculos recíprocos y los subgrupos son poco confiables; para una lectura sólida, hacé una votación nueva con elección de compañeros.");
	if (participacion < 70) advertencias.push(`Votó el ${participacion}% del curso: la lectura es parcial (los que no votaron no pudieron elegir a nadie).`);
	const sinBase = metricas.filter((m) => m.exposicion < BASE_MINIMA).length;
	if (sinBase > 0) advertencias.push(`${sinBase} alumno(s) sin datos suficientes para sacar conclusiones (menos de ${BASE_MINIMA} compañeros podían elegirlos).`);
	const recomendaciones = [];
	const nadie = paraAcompanar.filter((p) => metricas.find((m) => m.id === p.id)?.recibidas === 0);
	if (nadie.length > 0) recomendaciones.push({
		texto: `${nadie.length} alumno(s) no recibieron elecciones. Ubicarlos con al menos uno de los compañeros que ELLOS eligieron: tener un vínculo recíproco en el aula protege frente al aislamiento aunque la aceptación general sea baja.`,
		fundamento: "Parker & Asher (1993), Developmental Psychology 29(4)."
	});
	if (paraAcompanar.length > 0) recomendaciones.push({
		texto: "Para los alumnos menos elegidos, asignarles roles con estatus y competencias visibles dentro del grupo, y destacar públicamente algo que hacen bien (asignar competencia). Subir su reconocimiento cambia cómo los ven sus compañeros.",
		fundamento: "Instrucción Compleja — Cohen & Lotan, \"Designing Groupwork\" (tratamiento del estatus)."
	});
	if (referentes.length > 0) recomendaciones.push({
		texto: "Distribuir a los alumnos más elegidos en distintos grupos y darles roles que requieran escuchar y sumar a otros (no solo liderar), sin sobrecargarlos.",
		fundamento: "Cohen & Lotan (estatus en el grupo); tutoría entre pares — Topping (2005)."
	});
	const cerrados = clusters.filter((c) => c.miembros.length >= 4 && c.densidad >= 50);
	if (cerrados.length > 0) recomendaciones.push({
		texto: `Se detectaron ${cerrados.length} subgrupo(s) muy cerrado(s). Intercalar a sus integrantes con otros compañeros en algunas actividades favorece la integración del curso.`,
		fundamento: "Hipótesis del contacto intergrupal — Gordon Allport."
	});
	recomendaciones.push({
		texto: "Rotar la conformación de los grupos y repetir la votación cada tanto: el sociograma es una foto del momento, no una etiqueta. Comparar votaciones permite ver la evolución.",
		fundamento: "Sociometría — Jacob Moreno."
	});
	recomendaciones.push({
		texto: "Comunicar a los alumnos que la votación sirve para armar mejores equipos de trabajo, no para rankear a nadie. Mantener los resultados en reserva y usarlos con cuidado.",
		fundamento: "Uso ético de la sociometría en el aula (Mayeux, Underwood & Risser, 2007)."
	});
	const alta = paraAcompanar.filter((a) => a.prioridad >= 3).length;
	return {
		modo: g.modo,
		totalParticipantes: g.votantes.size,
		totalCurso,
		participacion,
		metricas,
		reciprocas,
		porcentajeReciprocidad,
		clusters,
		paraAcompanar,
		menosElegidos,
		referentes,
		recomendaciones,
		advertencias,
		climaGrupal: alta >= Math.max(3, Math.ceil(totalCurso * .15)) ? "requiere_atencion" : "equilibrado"
	};
}
//#endregion
//#region src/lib/server/services/agrupamientos.ts
var camposSesion = {
	...getTableColumns(agrupamientoSesiones),
	fecha: sql`date_format(${agrupamientoSesiones.fecha}, '%Y-%m-%d')`
};
async function puedeVerSesion(uid, s) {
	if (await veTodasLasSesionesDeCurso(uid, s.cursoMoodleId)) return true;
	return puedeGestionarSesion(uid, s);
}
async function puedeGestionarSesion(uid, s) {
	if (s.tipo === "bancos") {
		const division = await divisionDe(s.cursoMoodleId);
		return !!division && division.id === s.divisionId && division.cursoBaseId === s.cursoMoodleId && gestionaBancos(uid, division);
	}
	if (s.tipo === "legado" && await puedeGestionarPreceptoriaCurso(uid, s.cursoMoodleId)) return true;
	return await esAdmin(uid) || s.createdBy === uid && await puedeEvaluarCurso(uid, s.cursoMoodleId);
}
async function listarSesiones(filtros) {
	if (filtros.cursosPermitidos?.length === 0) return [];
	const conditions = [];
	if (filtros.estado) conditions.push(eq(agrupamientoSesiones.estado, filtros.estado));
	if (filtros.cursosPermitidos) conditions.push(inArray(agrupamientoSesiones.cursoMoodleId, filtros.cursosPermitidos));
	if (filtros.cursosSupervisados) {
		const propias = eq(agrupamientoSesiones.createdBy, filtros.usuarioId);
		conditions.push(filtros.cursosSupervisados.length ? or(propias, inArray(agrupamientoSesiones.cursoMoodleId, filtros.cursosSupervisados)) : propias);
	}
	const sesiones = await db.select(camposSesion).from(agrupamientoSesiones).where(conditions.length ? or(and(...conditions), filtros.divisiones.length ? and(eq(agrupamientoSesiones.tipo, "bancos"), inArray(agrupamientoSesiones.divisionId, filtros.divisiones)) : void 0) : void 0).orderBy(desc(agrupamientoSesiones.fecha), desc(agrupamientoSesiones.createdAt));
	if (!sesiones.length) return [];
	const conteos = await db.select({
		sesionId: agrupamientoVotos.sesionId,
		n: sql`count(*)`
	}).from(agrupamientoVotos).where(inArray(agrupamientoVotos.sesionId, sesiones.map((s) => s.id))).groupBy(agrupamientoVotos.sesionId);
	const porSesion = new Map(conteos.map((c) => [c.sesionId, Number(c.n)]));
	return sesiones.map((s) => ({
		...s,
		cantidadVotos: porSesion.get(s.id) ?? 0
	}));
}
async function listarSesionesDelCurso(cursoMoodleId) {
	return db.select(camposSesion).from(agrupamientoSesiones).where(eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId)).orderBy(agrupamientoSesiones.fecha, agrupamientoSesiones.createdAt);
}
async function obtenerSesion(id) {
	const [row] = await db.select(camposSesion).from(agrupamientoSesiones).where(eq(agrupamientoSesiones.id, id)).limit(1);
	return row ?? null;
}
async function obtenerSesionPorToken(token) {
	const [row] = await db.select(camposSesion).from(agrupamientoSesiones).where(eq(agrupamientoSesiones.votoToken, token)).limit(1);
	return row ?? null;
}
function modoDe(sesion) {
	return sesion.modoVoto === "nominacion" ? "nominacion" : "calificacion";
}
async function cambiarPases(id, habilitar) {
	const [r] = await db.update(agrupamientoSesiones).set({
		votoToken: habilitar ? randomUUID() : null,
		semilla: sql`coalesce(semilla, ${randomBytes(32).toString("hex")})`,
		updatedAt: /* @__PURE__ */ new Date()
	}).where(and(eq(agrupamientoSesiones.id, id), eq(agrupamientoSesiones.estado, "abierta")));
	return r.affectedRows === 1;
}
/** Devuelve el id del votante de cada voto ya emitido en la sesión. */
async function idsQueVotaron(sesionId) {
	const rows = await db.select({ votanteMoodleId: agrupamientoVotos.votanteMoodleId }).from(agrupamientoVotos).where(eq(agrupamientoVotos.sesionId, sesionId));
	return new Set(rows.map((r) => r.votanteMoodleId));
}
async function listarGrupos(sesion, padron) {
	const g = agrupamientoGrupos;
	return (await db.select({
		id: g.id,
		nombre: g.nombre,
		modo: g.modo,
		gruposJson: g.gruposJson,
		evaluacion: g.evaluacion,
		evaluacionNota: g.evaluacionNota
	}).from(g).innerJoin(agrupamientoSesiones, eq(g.sesionId, agrupamientoSesiones.id)).where(esLegado(sesion)).orderBy(desc(g.createdAt))).flatMap(({ gruposJson, ...r }) => {
		const grupos = gruposLegado(gruposJson, padron);
		return grupos ? [{
			...r,
			grupos
		}] : [];
	});
}
/**
* Agrupaciones guardadas de un curso (para mostrarlas en la pizarra). Solo
* integrantes y roles: nada del análisis. Respeta quién puede ver qué sesión.
*/
async function agrupacionesDelCurso(cursoMoodleId, acceso) {
	const hoy = hoyDeClase();
	const conds = [eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId), or(eq(agrupamientoSesiones.tipo, "legado"), and(eq(agrupamientoSesiones.tipo, "trabajo"), eq(agrupamientoSesiones.finalizado, false), sql`${agrupamientoSesiones.fecha} <= ${hoy} and ${agrupamientoSesiones.hasta} >= ${hoy}`))];
	if (!acceso.verTodas) conds.push(eq(agrupamientoSesiones.createdBy, acceso.usuarioId));
	return (await db.select({
		g: agrupamientoGrupos,
		sesion: agrupamientoSesiones.titulo
	}).from(agrupamientoGrupos).innerJoin(agrupamientoSesiones, eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id)).where(and(...conds)).orderBy(desc(agrupamientoGrupos.createdAt)).limit(30)).filter((r) => r.g.modo !== "ubicacion").map((r) => {
		let grupos = [];
		try {
			const parsed = JSON.parse(r.g.gruposJson);
			if (Array.isArray(parsed)) grupos = parsed.filter(Array.isArray).map((g) => g.map((m) => ({
				id: Number(m?.id),
				nombre: String(m?.nombre ?? ""),
				rol: typeof m?.rol === "string" && ROL_POR_ID.has(m.rol) ? ROL_POR_ID.get(m.rol).nombre : null
			})));
		} catch {}
		return {
			id: r.g.id,
			nombre: r.g.nombre,
			modo: r.g.modo,
			sesion: r.sesion,
			createdAt: r.g.createdAt,
			grupos
		};
	});
}
function esLegado(sesion) {
	const s = agrupamientoSesiones;
	return and(eq(s.id, sesion.id), eq(s.tipo, "legado"), eq(s.createdBy, sesion.createdBy), eq(s.cursoMoodleId, sesion.cursoMoodleId), sql`${s.grupoId} IS NULL`);
}
async function editarLegado(sesion, cambio) {
	return db.transaction(async (tx) => {
		const [fila] = await tx.select({ id: agrupamientoSesiones.id }).from(agrupamientoSesiones).where(esLegado(sesion)).for("update");
		return fila ? cambio(tx) : false;
	});
}
async function guardarGrupos(sesion, nombre, modo, grupos, meta = null) {
	return editarLegado(sesion, async (tx) => {
		await tx.insert(agrupamientoGrupos).values({
			sesionId: sesion.id,
			nombre,
			modo,
			gruposJson: JSON.stringify(grupos),
			metaJson: meta ? JSON.stringify(meta) : null
		});
		return true;
	});
}
/**
* Roles recientes de cada alumno en las agrupaciones guardadas del curso
* (el más reciente primero, hasta 3), para rotarlos.
*/
async function rolesPreviosDelCurso(cursoMoodleId) {
	const rows = await db.select({ gruposJson: agrupamientoGrupos.gruposJson }).from(agrupamientoGrupos).innerJoin(agrupamientoSesiones, eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id)).where(eq(agrupamientoSesiones.cursoMoodleId, cursoMoodleId)).orderBy(desc(agrupamientoGrupos.createdAt)).limit(20);
	const previos = /* @__PURE__ */ new Map();
	for (const r of rows) {
		let grupos;
		try {
			grupos = JSON.parse(r.gruposJson);
		} catch {
			continue;
		}
		if (!Array.isArray(grupos) || !grupos.every((g) => Array.isArray(g) && g.every((m) => m?.id))) continue;
		for (const g of grupos) {
			if (!Array.isArray(g)) continue;
			for (const m of g) {
				const id = Number(m?.id);
				if (!Number.isInteger(id) || typeof m?.rol !== "string" || !ROL_POR_ID.has(m.rol)) continue;
				const lista = previos.get(id) ?? [];
				if (lista.length < 3) previos.set(id, [...lista, m.rol]);
			}
		}
	}
	return previos;
}
var EVALUACIONES = [
	"funciono",
	"regular",
	"no_funciono"
];
function editarGrupoGuardado(sesion, padron, id, cambio) {
	return editarLegado(sesion, async (tx) => {
		const g = agrupamientoGrupos;
		const filtro = and(eq(g.id, id), eq(g.sesionId, sesion.id));
		const [fila] = await tx.select({ datos: g.gruposJson }).from(g).where(filtro).for("update");
		if (!fila || !gruposLegado(fila.datos, padron)) return false;
		await cambio(tx, filtro);
		return true;
	});
}
async function evaluarGrupos(sesion, padron, id, evaluacion, nota) {
	return editarGrupoGuardado(sesion, padron, id, async (tx, filtro) => {
		await tx.update(agrupamientoGrupos).set({
			evaluacion,
			evaluacionNota: nota,
			evaluadoAt: evaluacion ? /* @__PURE__ */ new Date() : null
		}).where(filtro);
	});
}
/** Cuántas agrupaciones funcionaron / regular / no, por modo, en esas sesiones. */
async function evaluacionesPorModo(sesionIds) {
	if (sesionIds.length === 0) return [];
	const rows = await db.select({
		modo: agrupamientoGrupos.modo,
		evaluacion: agrupamientoGrupos.evaluacion
	}).from(agrupamientoGrupos).where(inArray(agrupamientoGrupos.sesionId, sesionIds));
	const porModo = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const c = porModo.get(r.modo) ?? {
			funciono: 0,
			regular: 0,
			no_funciono: 0,
			sinEvaluar: 0
		};
		if (r.evaluacion === "funciono" || r.evaluacion === "regular" || r.evaluacion === "no_funciono") c[r.evaluacion]++;
		else c.sinEvaluar++;
		porModo.set(r.modo, c);
	}
	return [...porModo.entries()].map(([modo, c]) => ({
		modo,
		...c
	}));
}
/** Borra una agrupación guardada SOLO si pertenece a la sesión indicada. */
async function eliminarGrupos(sesion, padron, id) {
	return editarGrupoGuardado(sesion, padron, id, async (tx, filtro) => {
		await tx.delete(agrupamientoGrupos).where(filtro);
	});
}
/**
* Devuelve, para un alumno, el historial de agrupaciones guardadas en las que
* participó: con qué compañeros quedó y la lectura pedagógica del sociograma
* de esa sesión (si estaba bien valorado o si conviene acompañarlo).
*/
async function obtenerHistorialAgrupamientosDeAlumno(alumnoMoodleId, cursosPermitidos, incluirAnalisis = false) {
	if (cursosPermitidos?.length === 0) return [];
	const rows = await db.select({
		grupo: agrupamientoGrupos,
		sesion: agrupamientoSesiones
	}).from(agrupamientoGrupos).innerJoin(agrupamientoSesiones, eq(agrupamientoGrupos.sesionId, agrupamientoSesiones.id)).where(cursosPermitidos ? inArray(agrupamientoSesiones.cursoMoodleId, cursosPermitidos) : void 0).orderBy(desc(agrupamientoGrupos.createdAt));
	const entradas = [];
	const analisisCache = /* @__PURE__ */ new Map();
	for (const row of rows) {
		let grupos;
		try {
			grupos = JSON.parse(row.grupo.gruposJson);
		} catch {
			continue;
		}
		if (!Array.isArray(grupos)) continue;
		const miGrupo = grupos.find((g) => g.some((m) => Number(m.id) === alumnoMoodleId));
		if (!miGrupo) continue;
		const companeros = miGrupo.filter((m) => Number(m.id) !== alumnoMoodleId).map((m) => ({
			id: Number(m.id),
			nombre: String(m.nombre ?? "")
		}));
		if (incluirAnalisis && row.sesion.criterio === "afinidad" && !analisisCache.has(row.sesion.id)) {
			const grafo = construirGrafo(await listarVotos(row.sesion.id), grupos.flat().map((m) => ({
				id: Number(m.id),
				nombre: String(m.nombre ?? "")
			})).filter((m) => Number.isInteger(m.id) && m.id > 0), modoDe(row.sesion));
			analisisCache.set(row.sesion.id, analizarRelacionesSociales(grafo));
		}
		const analisis = analisisCache.get(row.sesion.id);
		let notaPedagogica = { tipo: null };
		if (analisis) {
			const acomp = analisis.paraAcompanar.find((a) => a.id === alumnoMoodleId);
			const refe = analisis.referentes.find((r) => r.id === alumnoMoodleId);
			if (acomp) notaPedagogica = {
				tipo: "acompanar",
				observaciones: acomp.observaciones,
				sugerencias: acomp.sugerencias
			};
			else if (refe) notaPedagogica = {
				tipo: "referente",
				cualidades: refe.cualidades
			};
		}
		entradas.push({
			sesionId: row.sesion.id,
			sesionTitulo: row.sesion.titulo,
			cursoNombre: row.sesion.cursoNombre,
			fecha: row.sesion.fecha,
			modo: row.grupo.modo,
			nombreAgrupacion: row.grupo.nombre,
			companeros,
			rol: (() => {
				const r = miGrupo.find((m) => Number(m.id) === alumnoMoodleId)?.rol;
				return typeof r === "string" ? ROL_POR_ID.get(r)?.nombre ?? null : null;
			})(),
			notaPedagogica
		});
	}
	return entradas;
}

export { Aviso as A, distribuirSerpentina as B, rolesPreviosDelCurso as C, capacidades as D, mediana as E, repararBloqueos as F, EVALUACIONES as G, idsQueVotaron as H, registrarVoto as I, obtenerSesion as J, puedeVerSesion as K, media as L, obtenerHistorialAgrupamientosDeAlumno as M, agrupacionesDelCurso as N, obtenerSesionPorToken as O, listarSesionesDelCurso as a, listarVotos as b, analizarRelacionesSociales as c, divisiones as d, construirGrafo as e, evaluacionesPorModo as f, gestionaBancos as g, alumnosDe as h, mismaMatricula as i, guardarDivision as j, finalizar as k, listarSesiones as l, modoDe as m, nuevaDistribucion as n, divisionDe as o, cerrar as p, cambiarPases as q, puedeGestionarSesion as r, distribuir as s, redondear as t, eliminarGrupos as u, evaluarGrupos as v, guardarGrupos as w, agruparAlAzar as x, listarGrupos as y, mejorarConApoyo as z };
//# sourceMappingURL=agrupamientos-6n6G5gNY.js.map
