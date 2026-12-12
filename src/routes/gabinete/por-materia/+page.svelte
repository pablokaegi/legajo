<script lang="ts">
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
  const fecha = new Intl.DateTimeFormat('es-AR', { day:'numeric', month:'short', year:'numeric', timeZone:'America/Argentina/Cordoba' });
  const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
  const corta = (s: string) => s.replace(/ · Campus Alere$/, '');
  const decisiones = { mantener: 'Mantener', ajustar: 'Ajustar', cerrar: 'Cerrar', pendiente: 'Pendiente de revisión' };
  let materia = $state(0);
  const lista = $derived(data.evaluaciones.filter(e => !materia || e.cursoId === materia));
  const estudiante = $derived(data.alumno);
  const fallidas = $derived(data.materias.filter(m => m.errorLectura));
  const calificados = $derived(data.evaluaciones.filter(e => e.nota !== null).length);
  type Evaluacion = PageProps['data']['evaluaciones'][number];
  const sobreDiez = (e: Evaluacion) => !e.escala && e.minimo === 0 && e.maximo === 10;
  const sobreDos = (e: Evaluacion) => !e.escala && e.minimo === 0 && e.maximo === 2;
  const detalle = (e: Evaluacion) => e.nombre + (e.fecha ? ' · ' + fecha.format(e.fecha * 1000) : '');
  const resumen = $derived.by(() => {
    const porCurso = new Map<number, Evaluacion[]>();
    for (const e of data.evaluaciones) {
      const fila = porCurso.get(e.cursoId) ?? [];
      fila.push(e);
      porCurso.set(e.cursoId, fila);
    }
    return data.materias.map(m => {
      const notas = (porCurso.get(m.id) ?? []).sort((a,b) =>
        (a.fecha ?? Infinity) - (b.fecha ?? Infinity) || a.id - b.id);
      return { ...m, diez: notas.filter(sobreDiez), dos: notas.filter(sobreDos),
        otras: notas.filter(e => !sobreDiez(e) && !sobreDos(e)) };
    });
  });
  const hayOtras = $derived(resumen.some(m => m.otras.length));
  const dia = (v: string | Date) => (typeof v === 'string' ? v : v.toISOString()).slice(0,10).split('-').reverse().join('/');
</script>

<svelte:head><title>Trayectoria entre materias · Legajo</title></svelte:head>

<div class="trayectoria space-y-4">
  <header class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 class="text-2xl font-bold tracking-tight text-indigo-900">Trayectoria entre materias</h2>
      <p class="mt-1 text-sm text-gray-600">Moodle · Evaluaciones de la demo con datos ficticios</p>
    </div>
    {#if estudiante}
      <form method="GET" data-sveltekit-reload class="flex max-w-full gap-2 print:hidden">
        <select name="alumno" aria-label="Estudiante" class="form-input min-w-0" value={estudiante.id}>
          {#each data.alumnos as a (a.id)}<option value={a.id}>{a.nombre}</option>{/each}
        </select>
        <button type="submit" class="btn-primary w-auto! shrink-0 whitespace-nowrap">Consultar</button>
      </form>
    {/if}
  </header>

  {#if data.padronesSinLeer || fallidas.length}
    <div class="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" role="status">
      La información es parcial.
      {#if data.padronesSinLeer}Hay {data.padronesSinLeer} padrones pendientes de lectura.{/if}
      {#if fallidas.length}Faltan notas de {fallidas.map(m => corta(m.nombre)).join(', ')}.{/if}
      Volvé a consultar para actualizarla.
    </div>
  {/if}
  {#if estudiante}
    <div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-800 p-5 text-white print:border print:bg-white print:text-black">
      <div>
        <h3 class="font-serif text-3xl">{estudiante.nombre}</h3>
        <p class="mt-1 text-sm">{data.materias.length} {data.materias.length === 1 ? 'materia' : 'materias'} · {calificados} {calificados === 1 ? 'evaluación calificada' : 'evaluaciones calificadas'} · {data.objetivos.length} {data.objetivos.length === 1 ? 'objetivo' : 'objetivos'} con rúbrica común</p>
      </div>
      <button type="button" class="min-h-11 rounded-lg border border-white/50 px-4 text-sm font-medium hover:bg-white/10 print:hidden" onclick={() => window.print()}>Imprimir informe</button>
    </div>
    {#snippet notasDe(fila: Evaluacion[], maximo: number | null)}
      <div class="flex flex-wrap gap-1.5">
        {#each fila as e (e.id)}
          <span class={'rounded-lg px-2 py-1 text-center text-sm font-semibold tabular-nums ' +
            (e.nota === null ? 'bg-gray-100 text-gray-600' : maximo === 10 ? 'min-w-8 bg-indigo-100 text-indigo-900' : 'min-w-8 border border-indigo-200 text-indigo-800')}
            title={detalle(e)}>
            <span class="sr-only">{detalle(e)} · </span>{e.escala ?? (e.nota === null ? 'Pendiente' : numero.format(e.nota) + (maximo ? '' : '/' + numero.format(e.maximo)))}
          </span>
        {:else}<span class="text-gray-500">—</span>{/each}
      </div>
    {/snippet}
    <section class="card" id="calificaciones">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-semibold text-lg text-indigo-900">Notas por materia</h3>
        <a class="font-semibold text-indigo-700 underline underline-offset-4 print:hidden" href="#detalle-notas">Ver actividades y fechas ↓</a>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <caption class="sr-only">Calificaciones de {estudiante.nombre} ordenadas por fecha en cada escala de Moodle</caption>
          <thead class="bg-indigo-50 text-indigo-900">
            <tr><th scope="col">Materia</th><th scope="col">Sobre 10</th><th scope="col">Sobre 2</th>{#if hayOtras}<th scope="col">Otras escalas</th>{/if}</tr>
          </thead>
          <tbody>
            {#each resumen as m (m.id)}
              <tr class="border-b border-gray-100">
                <th scope="row"><a class="inline-block py-1 text-indigo-800 hover:underline" href={'/cursos/'+m.id+'/alumnos/'+estudiante.id+'/notas'}>{corta(m.nombre)}</a>
                  <a class="block text-xs font-medium underline text-indigo-700 print:hidden" href={'/cursos/'+m.id+'/promedio?alumno='+estudiante.id}>Ver promedio</a>
                </th>
                {#if m.errorLectura}<td colspan={hayOtras ? 3 : 2}>Lectura pendiente</td>
                {:else}
                  <td>{@render notasDe(m.diez,10)}</td>
                  <td>{@render notasDe(m.dos,2)}</td>
                  {#if hayOtras}<td>{@render notasDe(m.otras,null)}</td>{/if}
                {/if}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="mt-3 text-xs text-gray-600">De la nota más antigua a la más reciente en cada escala. Las actividades sin fecha quedan al final. Abrí una materia para ver el detalle de Moodle.</p>
    </section>
    {#if data.objetivos.length}
      <section aria-label="Evolución por objetivo" class="grid gap-4 lg:grid-cols-2">
        {#each data.objetivos as o (o.clave)}
          <article class="card flex min-w-0 flex-col gap-3">
            <h3 class="text-lg font-semibold text-indigo-900">{o.titulo}</h3>
            <p class={o.reiterado ? 'text-amber-900 font-semibold' : 'text-indigo-700 font-medium'}>{o.lectura}</p>
            <ol class="grid gap-2">
              {#each o.serie as e (e.id)}
                <li class="flex items-center gap-3 border-t border-gray-100 pt-2">
                  <div class="min-w-0 flex-1">
                    <span class="block text-xs text-gray-600">{fecha.format(e.fecha*1000)} · {corta(e.curso)}</span>
                    <span class="font-medium">{e.nombre}</span>
                  </div>
                  <div class="flex items-center gap-1" aria-hidden="true">
                    {#each [1,2] as nivel}<span class={'h-2 w-5 rounded-sm sm:w-8 ' + (e.nota >= nivel ? 'bg-indigo-600' : 'bg-gray-200')}></span>{/each}
                  </div>
                  <b class="text-indigo-900">{e.nota}/2</b>
                </li>
              {/each}
            </ol>
            <div class="mt-auto rounded-xl bg-indigo-50 p-3 text-indigo-900">
              <h4 class="font-semibold">Para la próxima clase</h4>
              <p class="mt-1">{o.accion}</p>
              {#if o.clave === 'MAGNITUDES'}
                <a class="mt-2 inline-block font-semibold underline print:hidden" href="/gabinete/guia?estrategia=matematica">Ver estrategia, seguimiento y evidencia</a>
              {:else if o.clave === 'DATOS'}
                <a class="mt-2 inline-block font-semibold underline print:hidden" href="/gabinete/guia?estrategia=datos">Ver estrategia, seguimiento y evidencia</a>
              {/if}
            </div>
          </article>
        {/each}
      </section>
      <p class="text-xs text-gray-600">0 = sin resolver · 1 = parcial · 2 = logrado. Se señalan dos o más resultados consecutivos por debajo de 2 en la misma rúbrica para orientar la revisión docente.</p>
    {:else}
      <p class="card">Todavía no hay evaluaciones fechadas con rúbrica común. Podés consultar las notas originales por materia.</p>
    {/if}
    {#if data.tieneCiencias}
      <section class="card border-l-4 border-l-indigo-500">
        <h3 class="text-base font-semibold text-indigo-900">Revisión del apoyo de Ciencias</h3>
        {#if data.ficha}
          <p class="mt-1">{data.ficha.ajuste}</p>
          <p class="my-1 font-medium text-indigo-700">
            {data.ficha.ofrecido === 'si' ? 'Ofrecido' : data.ficha.ofrecido === 'no' ? 'Sin ofrecer' : 'Oferta pendiente de confirmar'}
            · {decisiones[data.ficha.decision]} · {dia(data.ficha.revision)}
          </p>
          <p class="text-gray-600">El acuerdo corresponde a Ciencias. Para evaluar su utilidad, verificá en qué tareas se usó y qué pudo resolver con él. La evolución de otras materias por sí sola no demuestra su efecto.</p>
        {:else}
          <p class="mt-1">{data.errorFicha ? 'No se pudo leer la ficha.' : 'Sin acuerdo guardado en Ciencias.'}</p>
        {/if}
        <div class="mt-2 flex flex-wrap gap-x-6 font-semibold text-indigo-700 print:hidden">
          <a class="py-2 underline" href={'/laboratorio/apoyos/fichas?alumnoId=' + estudiante.id}>Abrir ficha de apoyos</a>
          <a class="py-2 underline" href={'/gabinete/aula-ciencias#alumno-' + estudiante.id}>Ver oral y cuestionario</a>
        </div>
      </section>
    {/if}

    <section class="card" id="detalle-notas">
      <header class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-lg font-semibold text-indigo-900">Evaluaciones de Moodle</h3>
        <select class="form-input max-w-full sm:w-auto! print:hidden" aria-label="Filtrar evaluaciones por materia" bind:value={materia}>
          <option value={0}>Todas las materias</option>
          {#each data.materias as m (m.id)}<option value={m.id}>{corta(m.nombre)}</option>{/each}
        </select>
      </header>
      {#if materia}
        <p class="mb-2 text-sm font-medium text-indigo-900">Esta lista muestra solo {corta(data.materias.find(m => m.id === materia)?.nombre ?? 'la materia seleccionada')}. El resumen y los objetivos incluyen todas las materias.</p>
      {/if}
      <p class="mb-2 text-sm text-gray-600">Cada actividad conserva su escala. Las fechas corresponden a la calificación.</p>
      {#each lista as e (e.id)}
        <div class="flex items-center justify-between gap-3 border-t border-gray-100 py-2.5">
          <div>
            <p class="text-xs text-gray-600">{e.fecha ? fecha.format(e.fecha*1000) : 'Sin fecha'} · {corta(e.curso)}</p>
            <a class="font-semibold text-indigo-700 hover:underline" href={'/cursos/' + e.cursoId + '/alumnos/' + estudiante.id + '/notas'}>{e.nombre}</a>
          </div>
          <span class="shrink-0 font-semibold tabular-nums">
            {e.escala ?? (e.nota === null ? 'Pendiente' : numero.format(e.nota) + '/' + numero.format(e.maximo))}
          </span>
        </div>
      {:else}
        <p class="py-3">Sin evaluaciones visibles para esta selección.</p>
      {/each}
    </section>
    <p class="text-xs text-gray-500">Informe reservado para el equipo autorizado de la institución.</p>
  {:else}
    <p class="card">No hay estudiantes con matrícula activa en los cursos habilitados para tu cuenta.</p>
  {/if}
</div>
<style>
  .trayectoria { color: #393040; font-size: .9rem; overflow-wrap: anywhere }
  #detalle-notas { scroll-margin-top: 7rem }
  th, td { padding: .38rem .65rem }
  th { width: 30% }
  @media (max-width: 600px) {
    th, td { padding: .45rem .2rem }
    table { font-size: .78rem }
  }
  article, li, section.card > div { break-inside: avoid }
  @media print {
    .trayectoria { font-size: 10pt }
    .card { box-shadow: none }
    #calificaciones > div { overflow: visible; break-inside: auto }
    tr { break-inside: avoid }
    .trayectoria section[aria-label] { display: grid; grid-template-columns: 1fr 1fr }
  }
</style>
