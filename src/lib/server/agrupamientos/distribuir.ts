import type { AlumnoRef, VotoParsed } from './tipos.js';
import { barajar } from './grafo.js';

export type OpcionesDistribucion = {
  tipo: 'bancos' | 'trabajo';
  criterio: 'afinidad' | 'azar' | 'desempeno';
  tamano: number;
  notas?: Record<number, number>;
  anteriores?: number[][];
  semilla?: number;
};

type Pesos = Float64Array[];
const prohibido = -Infinity;

// Índices internos del padrón. Solo se devuelven los ID y nombres que llegaron en él.
function relaciones(padron: AlumnoRef[], votos: VotoParsed[], opciones: OpcionesDistribucion, maximo: number) {
  const n = padron.length;
  const indice = new Map(padron.map((a, i) => [a.id, i]));
  const puntos = Array.from({ length: n }, () => new Int8Array(n));
  const peso = Array.from({ length: n }, () => new Float64Array(n));
  const restricciones = new Uint32Array(n);
  for (const v of votos) {
    const i = indice.get(v.votanteMoodleId);
    if (i === undefined) continue;
    const j = v.bloqueadoMoodleId === null ? undefined : indice.get(v.bloqueadoMoodleId);
    if (j !== undefined && i !== j && peso[i][j] !== prohibido) {
      peso[i][j] = peso[j][i] = prohibido;
      restricciones[i]++;
      restricciones[j]++;
    }
    for (const c of v.calificaciones) {
      const k = indice.get(c.id);
      if (k !== undefined && i !== k && Number.isInteger(c.puntaje) && c.puntaje >= 1 && c.puntaje <= 5) {
        // Una sola intensidad por dirección, aun si hay registros duplicados.
        puntos[i][k] = c.puntaje - 3;
      }
    }
  }

  const notas = padron.map(a => opciones.criterio === 'desempeno' ? opciones.notas?.[a.id] : undefined);
  const conocidas = notas.filter((x): x is number => Number.isFinite(x));
  const rango = conocidas.length ? Math.max(...conocidas) - Math.min(...conocidas) || 1 : 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (peso[i][j] === prohibido) continue;
      let valor = 0;
      if (opciones.criterio === 'afinidad') {
        // La falta de respuesta es neutra, como un 3. Una elección mutua
        // pesa más que una unilateral y se tiene en cuenta la nota más baja.
        const a = puntos[i][j], b = puntos[j][i];
        valor = a + b + Math.min(0, a, b) / 2 + (a > 0 && b > 0 ? 3 : 0);
      } else if (Number.isFinite(notas[i]) && Number.isFinite(notas[j])) {
        const distancia = Math.abs(notas[i]! - notas[j]!) / rango;
        // Repartir primero las evidencias disponibles entre los equipos.
        // Dentro de esa distribución, mezclar desempeños diferentes.
        valor = distancia + distancia ** 2 - (maximo > 2 ? 2 * maximo : 0);
      }
      peso[i][j] = peso[j][i] = valor;
    }
  }

  const rotacion = opciones.criterio === 'afinidad' ? 1.25 : 0.01;
  for (const grupo of opciones.anteriores ?? []) {
    const ids = [...new Set(grupo)].map(id => indice.get(id)).filter((x): x is number => x !== undefined);
    for (const a of ids) for (const b of ids) {
      if (a !== b) peso[a][b] -= rotacion;
    }
    // En un curso impar, desempatar a favor de quien estuvo solo.
    if (maximo === 2 && ids.length === 1) {
      const a = ids[0];
      for (let b = 0; b < n; b++) {
        peso[a][b] += 0.001;
        peso[b][a] += 0.001;
      }
    }
  }
  return { peso, restricciones, notas };
}

// Emparejamiento máximo en un grafo no bipartito (Edmonds). Las preferencias
// ordenan las búsquedas, pero nunca le quitan una pareja posible a la clase.
function bancos(orden: number[], peso: Pesos): number[][] {
  const n = orden.length;
  const vecinos = peso.map((fila, i) => orden.filter(j => i !== j && fila[j] !== prohibido)
    .sort((a, b) => fila[b] - fila[a]));
  const pareja = new Int32Array(n).fill(-1);
  for (const v of orden) {
    if (pareja[v] !== -1) continue;
    const u = vecinos[v].find(x => pareja[x] === -1);
    if (u !== undefined) { pareja[v] = u; pareja[u] = v; }
  }

  function aumentar(raiz: number) {
    const padre = new Int32Array(n).fill(-1);
    const base = Int32Array.from({ length: n }, (_, i) => i);
    const visitado = new Uint8Array(n);
    const cola = [raiz];
    visitado[raiz] = 1;

    function ancestro(a: number, b: number) {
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

    function contraer(a: number, b: number) {
      const comun = ancestro(a, b);
      const ciclo = new Uint8Array(n);
      function marcar(v: number, hijo: number) {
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
        if (!visitado[i]) { visitado[i] = 1; cola.push(i); }
      }
    }

    for (let p = 0; p < cola.length; p++) {
      const v = cola[p];
      for (const u of vecinos[v]) {
        if (base[v] === base[u] || pareja[v] === u) continue;
        if (u === raiz || (pareja[u] !== -1 && padre[pareja[u]] !== -1)) {
          // Un ciclo impar se explora como un solo vértice.
          contraer(v, u);
        } else if (padre[u] === -1) {
          padre[u] = v;
          if (pareja[u] === -1) {
            // Invertir el camino alternante entre dos alumnos libres.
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
  const grupos: number[][] = [];
  for (const v of orden) {
    if (pareja[v] === -1) grupos.push([v]);
    else if (v < pareja[v]) grupos.push([v, pareja[v]]);
  }
  return grupos;
}

function aporte(peso: Pesos, alumno: number, grupo: number[], excluir = -1) {
  let total = 0;
  for (const miembro of grupo) if (miembro !== excluir) total += peso[alumno][miembro];
  return total;
}

function equipos(orden: number[], peso: Pesos, maximo: number) {
  const grupos: number[][] = Array.from({ length: Math.ceil(orden.length / maximo) }, () => []);
  for (const alumno of orden) {
    let destino: number[] | undefined;
    let mejor = prohibido;
    for (const grupo of grupos) {
      if (grupo.length >= maximo || (destino && grupo.length > destino.length)) continue;
      const valor = aporte(peso, alumno, grupo);
      if (valor !== prohibido && (!destino || grupo.length < destino.length || valor > mejor)) {
        destino = grupo;
        mejor = valor;
      }
    }
    if (destino) { destino.push(alumno); continue; }

    // Si todos los lugares libres chocan, intentar mover a un compañero
    // antes de abrir un equipo extra. Nunca se flexibiliza un bloqueo.
    let ubicado = false;
    for (const grupo of grupos) {
      for (let i = 0; i < grupo.length; i++) {
        const otro = grupo[i];
        if (aporte(peso, alumno, grupo, otro) === prohibido) continue;
        const libre = grupos.find(g => g !== grupo && g.length < maximo && aporte(peso, otro, g) !== prohibido);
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

  // Cada traslado reduce la diferencia de tamaños sin introducir conflictos.
  let cambio: boolean;
  do {
    cambio = false;
    for (const chico of grupos) for (const grande of grupos) {
      if (grande.length < chico.length + 2) continue;
      const indice = grande.findIndex(a => aporte(peso, a, chico) !== prohibido);
      if (indice >= 0) {
        chico.push(grande.splice(indice, 1)[0]);
        cambio = true;
      }
    }
  } while (cambio);
  return grupos;
}

// Intercambios estrictamente mejores: mantienen la cantidad de parejas, los
// tamaños y la validez de cada grupo. La calidad de la afinidad es heurística.
function mejorar(grupos: number[][], peso: Pesos) {
  for (let ronda = 0; ronda < 8; ronda++) {
    let cambio = false;
    for (let i = 0; i < grupos.length; i++) for (let j = 0; j < i; j++) {
      const a = grupos[i], b = grupos[j];
      for (let x = 0; x < a.length; x++) for (let y = 0; y < b.length; y++) {
        const u = a[x], v = b[y];
        const antes = aporte(peso, u, a, u) + aporte(peso, v, b, v);
        const despues = aporte(peso, u, b, v) + aporte(peso, v, a, u);
        if (despues > antes + 1e-9) {
          a[x] = v; b[y] = u;
          cambio = true;
        }
      }
    }
    if (!cambio) break;
  }
}

export function distribuir(alumnos: AlumnoRef[], votos: VotoParsed[], opciones: OpcionesDistribucion): AlumnoRef[][] {
  const unicos = new Map<number, AlumnoRef>();
  for (const { id, nombre } of alumnos) if (!unicos.has(id)) unicos.set(id, { id, nombre });
  const padron = [...unicos.values()];
  if (!padron.length) return [];
  const maximo = opciones.tipo === 'bancos' ? 2
    : Number.isFinite(opciones.tamano) ? Math.min(10, Math.max(2, Math.trunc(opciones.tamano))) : 4;
  const { peso, restricciones, notas } = relaciones(padron, votos, opciones, maximo);
  const indices = padron.map((_, i) => i);
  const orden = opciones.criterio === 'azar'
    ? barajar(indices, opciones.semilla ?? Math.floor(Math.random() * 2 ** 32)) : indices;
  orden.sort((a, b) => {
    if (restricciones[a] !== restricciones[b]) return restricciones[b] - restricciones[a];
    const x = notas[a], y = notas[b];
    if (!Number.isFinite(x)) return Number.isFinite(y) ? 1 : 0;
    return Number.isFinite(y) ? y! - x! : -1;
  });

  const grupos = maximo === 2 ? bancos(orden, peso) : equipos(orden, peso, maximo);
  mejorar(grupos, peso);
  // La posición de una persona dentro de la lista no comunica su desempeño.
  for (const grupo of grupos) grupo.sort((a, b) => a - b);
  return grupos.sort((a, b) => a[0] - b[0]).map(g => g.map(i => padron[i]));
}
