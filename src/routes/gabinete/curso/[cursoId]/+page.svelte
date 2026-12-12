<script lang="ts">
  import { enhance } from '$app/forms';
  import { goto } from '$app/navigation';

  let { data, form } = $props();

  let nivelFiltro = $state<0 | 1 | 2 | 3>(0);
  let cargandoNotas = $state(false);
  let filas = $derived(nivelFiltro ? data.filas.filter((f) => f.nivel === nivelFiltro) : data.filas);
  let porNivel = $derived({
    3: data.filas.filter((f) => f.nivel === 3).length,
    2: data.filas.filter((f) => f.nivel === 2).length,
    1: data.filas.filter((f) => f.nivel === 1).length
  });

  const COLOR: Record<string, string> = {
    alerta: 'bg-red-100 text-red-800',
    atencion: 'bg-amber-100 text-amber-800',
    ok: 'bg-green-50 text-green-700',
    sin_datos: 'bg-gray-50 text-gray-400'
  };
  const ICONO: Record<string, string> = { alerta: '●', atencion: '◐', ok: '○', sin_datos: '–' };
  const NIVEL_CLS: Record<number, string> = {
    3: 'bg-red-600 text-white', 2: 'bg-amber-500 text-white', 1: 'bg-green-600 text-white'
  };
  const AREAS = [
    ['asistencia', 'Asistencia'], ['conducta', 'Conducta'], ['rendimiento', 'Rendimiento'], ['vinculos', 'Vínculos']
  ] as const;

  async function consultarNotas() {
    cargandoNotas = true;
    await goto('?notas=1', { invalidateAll: true, noScroll: true });
    cargandoNotas = false;
  }
</script>

<svelte:head><title>Alerta temprana — {data.cursoNombre}</title></svelte:head>

<div class="space-y-4">
  <a href="/gabinete" class="text-indigo-600 text-sm hover:underline">← Tablero</a>

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{form.error}</div>
  {/if}

  <div class="card space-y-1">
    <p class="text-sm font-semibold text-gray-800">🚦 {data.cursoNombre}</p>
    <p class="text-sm text-gray-700">
      El nivel orienta qué revisar primero. Antes de acordar un apoyo, verificá los registros,
      escuchá al estudiante en privado y contrastá lo observado con sus docentes.
      El puntaje carece de validación diagnóstica y predictiva.
    </p>
    <p class="text-xs text-gray-700">Ante una situación urgente, activá el protocolo institucional sin esperar que aumente el puntaje.</p>
    <div class="flex flex-wrap gap-2 pt-1">
      <a href="/cursos/{data.cursoId}/promedio" class="text-sm font-bold text-indigo-800 underline underline-offset-2">Notas y promedio por docente</a>
      <a href="/cursos/{data.cursoId}/evaluaciones" class="text-sm font-bold text-indigo-800 underline underline-offset-2">Recuperatorios y coloquios por núcleo</a>
      <a href="/gabinete/guia" class="text-xs font-semibold text-indigo-700 underline underline-offset-2">Abrir la hoja de ruta de apoyos</a>
      <a href="/aula/{data.cursoId}" class="text-xs text-indigo-700 hover:underline">🪑 Plano del aula</a>
      <a href="/agrupamientos/curso/{data.cursoId}" class="text-xs text-indigo-700 hover:underline">📈 Evolución de vínculos</a>
    </div>
    <details class="pt-2 text-sm text-gray-700">
      <summary class="cursor-pointer font-semibold text-indigo-900">Cómo se calcula y qué puede faltar</summary>
      <p class="mt-2">Los umbrales y plazos son criterios locales de Legajo. Cada área suma una sola vez.
        La alerta (●) vale 2 puntos y la atención (◐) vale 1. Sin señal (○) y sin datos (–) suman 0.
        Cuando faltan datos, el nivel puede subestimar la necesidad de apoyo.</p>
      <p class="mt-2 font-medium">Nivel 1 con 0 o 1 punto · Nivel 2 con 2 o 3 · Nivel 3 desde 4</p>
      <ul class="mt-2 list-disc space-y-2 pl-5">
        <li><strong>Asistencia.</strong> En 30 días, {data.umbrales.ausenciasAtencion} ausencias o
          {data.umbrales.retrasosAtencion} llegadas tarde activan atención. Desde {data.umbrales.ausenciasAlerta}
          ausencias se activa alerta. Se cuentan registros, que pueden repetirse el mismo día. Para calcular
          el porcentaje de ausencias, verificá los días de clase previstos y los días efectivamente ausentes.</li>
        <li><strong>Conducta.</strong> Una amonestación en 60 días activa atención. Si es grave o hay al menos
          tres en ese período, se activa alerta. Un promedio de conducta de {data.umbrales.observacionBaja}/5
          o menos en las observaciones puntuales de 90 días también activa atención.</li>
        <li><strong>Rendimiento.</strong> Al sumar Moodle se usa el porcentaje del total del curso antes
          de redondear. Por debajo del {data.umbrales.notaAtencion} % se activa atención y por debajo del
          {data.umbrales.notaAlerta} %, alerta. Las observaciones puntuales de 90 días también activan atención si
          el porcentaje registrado de tareas completas queda por debajo del 50 % o la participación
          promedio es de {data.umbrales.observacionBaja}/5 o menos.</li>
        <li><strong>Vínculos.</strong> Legajo revisa las últimas tres sesiones de nominación y omite las que
          carecen de votos. La última con datos activa atención si Agrupamientos señala acompañamiento o hay
          dos pedidos de no compartir grupo. Se activa alerta con tres o más pedidos, con cero elecciones
          entre al menos tres votantes posibles o con una señal de acompañamiento en dos o más sesiones,
          aunque estén separadas.</li>
      </ul>
      <p class="mt-2">El sociograma refleja las respuestas de quienes participaron y las oportunidades de elegir.
        Una muestra pequeña limita la interpretación. Revisá la participación y observá el trabajo en clase.
        Las elecciones por sí solas no prueban rechazo ni acoso. Mantené los votos en reserva.</p>
    </details>
  </div>

  <div class="flex flex-wrap items-center gap-2">
    {#each [[0, 'Todos'], [3, `Nivel 3 (${porNivel[3]})`], [2, `Nivel 2 (${porNivel[2]})`], [1, `Nivel 1 (${porNivel[1]})`]] as [n, lbl]}
      <button onclick={() => (nivelFiltro = n as 0 | 1 | 2 | 3)}
        class="text-xs px-3 py-1.5 rounded-full {nivelFiltro === n ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}">
        {lbl}
      </button>
    {/each}
    {#if !data.conNotas}
      <button onclick={consultarNotas} disabled={cargandoNotas} class="text-xs text-indigo-700 hover:underline ml-auto">
        {cargandoNotas ? 'Consultando Moodle…' : '📚 Sumar notas de Moodle (tarda unos segundos)'}
      </button>
    {/if}
  </div>

  {#if !data.hayVotacion}
    <p class="text-xs text-gray-500">
      No hay nominaciones con votos disponibles para calcular Vínculos. Las puntuaciones de afinidad quedan fuera de este indicador.
    </p>
  {/if}

  <div class="space-y-2">
    {#each filas as f (f.id)}
      <div class="card space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-full {NIVEL_CLS[f.nivel]}">N{f.nivel}</span>
            <a href="/gabinete/alumno/{f.id}" class="text-sm font-semibold text-gray-900 truncate hover:text-indigo-700">{f.nombre}</a>
          </div>
          {#if f.casoId}
            <a href="/gabinete/casos/{f.casoId}" class="text-xs text-indigo-700 hover:underline flex-shrink-0">📂 Ver caso</a>
          {:else if f.nivel >= 2}
            <form method="POST" action={data.conNotas ? '?/abrirCaso&notas=1' : '?/abrirCaso'} use:enhance>
              <input type="hidden" name="alumnoId" value={f.id} />
              <button type="submit" class="text-xs px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100">
                + Abrir caso
              </button>
            </form>
          {/if}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {#each AREAS as [clave, titulo]}
            {@const ind = f[clave]}
            <div class="rounded-lg px-2 py-1.5 {COLOR[ind.nivel]}" title={ind.detalle}>
              <p class="text-[11px] font-semibold">{ICONO[ind.nivel]} {titulo}</p>
              <p class="text-[11px] leading-snug">{ind.detalle}</p>
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>

</div>
