<script lang="ts">
  let { data } = $props();

  let busqueda = $state('');
  let seleccionados = $state<Set<number>>(new Set());

  const esPreceptorODir = $derived(data.puedePreceptoria);
  const seleccionGrupal = $derived(esPreceptorODir || data.puedeEvaluar);
  const rutaClase = $derived('/cursos/' + data.cursoId + '/clase' +
    (seleccionados.size ? '?alumnos=' + [...seleccionados].join(',') : ''));

  let alumnosFiltrados = $derived(
    busqueda.trim().length === 0
      ? data.alumnos
      : data.alumnos.filter(a =>
          a.fullname.toLowerCase().includes(busqueda.toLowerCase())
        )
  );

  function toggleAlumno(id: number) {
    const s = new Set(seleccionados);
    s.has(id) ? s.delete(id) : s.add(id);
    seleccionados = s;
  }

  function seleccionarTodos() {
    seleccionados = new Set(alumnosFiltrados.map(a => a.id));
  }

  function deseleccionarTodos() {
    seleccionados = new Set();
  }

  function urlBulk(destino: 'faltas' | 'amonestaciones' | 'reincorporaciones' | 'observaciones') {
    const ids = [...seleccionados].join(',');
    if (destino === 'observaciones') {
      if (seleccionados.size === 1) {
        const id = [...seleccionados][0];
        const alumno = data.alumnos.find(a => a.id === id);
        const nombre = encodeURIComponent(alumno?.fullname ?? '');
        return `/observaciones/nueva?cursoId=${data.cursoId}&alumnoId=${id}&alumnoNombre=${nombre}`;
      }
      return `/observaciones/nueva?cursoId=${data.cursoId}&alumnos=${ids}`;
    }
    const base = `/preceptor/${destino}/nueva`;
    if (destino === 'faltas') {
      return `${base}?cursoId=${data.cursoId}&alumnos=${ids}`;
    }
    if (seleccionados.size === 1) {
      const id = [...seleccionados][0];
      return `${base}?cursoId=${data.cursoId}&alumnoId=${id}`;
    }
    return `${base}?cursoId=${data.cursoId}&alumnos=${ids}`;
  }
</script>

<svelte:head>
  <title>{data.cursoNombre} — Legajo</title>
</svelte:head>

<div class="space-y-4">
  <!-- Encabezado con nombre del curso -->
  <div>
    <a href="/cursos" class="text-indigo-600 text-sm hover:underline">← Cursos</a>
    <h1 class="text-xl font-bold text-gray-900 mt-1">{data.cursoNombre}</h1>
  </div>

  {#if data.error}
    <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
      {data.error}
    </div>
  {:else if data.alumnos.length === 0}
    <div class="card text-center py-10">
      <p class="text-gray-500">No hay alumnos en este curso</p>
    </div>
  {:else}
    {#if data.puedePromedio}
      <nav aria-label="Evaluación del curso" class="flex flex-wrap gap-2">
        <a class="rounded-xl bg-[#613968] text-white text-center font-semibold px-4 py-3 flex-1 min-w-44" href="/cursos/{data.cursoId}/evaluaciones">Orales y evaluaciones</a>
        {#if data.puedeEvaluar}
          <a class="rounded-xl bg-[#4b2d50] text-white text-center font-semibold px-4 py-3 flex-1" href={rutaClase}>Planilla de clase</a>
          <a class="rounded-xl border border-[#c4a9c0] bg-white text-[#4b2d50] text-center font-semibold px-4 py-3 flex-1 min-w-40" href="/agrupamientos/scrum?curso={data.cursoId}">Scrum en el aula</a>
        {/if}
        <a class="rounded-xl border border-[#c4a9c0] bg-white text-[#4b2d50] text-center font-semibold px-4 py-3 flex-1" href="/cursos/{data.cursoId}/promedio">Notas y promedio</a>
      </nav>
    {/if}
    <!-- Buscador prominente -->
    <div class="relative">
      <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span>
      <input
        type="search"
        bind:value={busqueda}
        placeholder="Buscar alumno..."
        class="form-input pl-8"
      />
    </div>

    <div class="flex items-center justify-between">
      <p class="text-sm text-gray-500">
        {alumnosFiltrados.length}{busqueda ? ` de ${data.alumnos.length}` : ''} alumno/s
      </p>
      {#if seleccionGrupal}
        <div class="flex gap-3 text-xs">
          <button onclick={seleccionarTodos} class="text-indigo-600 hover:underline">Seleccionar todos</button>
          {#if seleccionados.size > 0}
            <button onclick={deseleccionarTodos} class="text-gray-400 hover:underline">Ninguno</button>
          {/if}
        </div>
      {/if}
    </div>

    <div class="space-y-2" class:pb-48={seleccionados.size > 0}>
      {#each alumnosFiltrados as alumno}
        <div class="card flex items-center gap-3
                    {seleccionGrupal && seleccionados.has(alumno.id) ? 'border-indigo-400 bg-indigo-50' : ''}">
          {#if seleccionGrupal}
            <button
              onclick={() => toggleAlumno(alumno.id)}
              aria-pressed={seleccionados.has(alumno.id)}
              class="w-9 h-9 rounded-lg border-2 flex-shrink-0 flex items-center justify-center transition-colors
                     {seleccionados.has(alumno.id) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 hover:border-indigo-400'}"
              aria-label="Seleccionar {alumno.fullname}"
            >
              {#if seleccionados.has(alumno.id)}
                <span class="text-white text-xs font-bold leading-none">✓</span>
              {/if}
            </button>
          {/if}

          <div class="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <span class="text-indigo-600 font-semibold text-sm">
              {alumno.firstname[0]}{alumno.lastname[0]}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-medium text-gray-900 truncate">{alumno.fullname}</p>
            {#if alumno.email}
              <p class="text-xs text-gray-400 truncate">{alumno.email}</p>
            {/if}
          </div>
          <div class="flex gap-2 flex-shrink-0">
            <a
              href="/cursos/{data.cursoId}/alumnos/{alumno.id}/notas?nombre={encodeURIComponent(alumno.fullname)}"
              class="text-sm text-indigo-600 hover:underline"
              title="Ver notas"
            >📊</a>
            <a
              href="/observaciones/nueva?cursoId={data.cursoId}&alumnoId={alumno.id}&alumnoNombre={encodeURIComponent(alumno.fullname)}"
              class="text-sm text-indigo-600 hover:underline"
              title="Registrar observación"
            >✏️</a>
            {#if esPreceptorODir}
              <a
                href="/preceptor/legajo/{alumno.id}?curso={data.cursoId}"
                class="text-sm text-indigo-600 hover:underline"
                title="Ver legajo completo"
              >📋</a>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

{#if seleccionGrupal && seleccionados.size > 0}
  <div class="fixed bottom-16 sm:bottom-4 left-0 right-0 flex justify-center px-4 z-20 pointer-events-none">
    <div class="bg-gray-900 text-white rounded-2xl shadow-xl px-4 py-3 flex flex-wrap items-center gap-2 max-w-3xl w-full pointer-events-auto">
      <span class="text-sm font-semibold flex-1">
        {seleccionados.size} alumno{seleccionados.size !== 1 ? 's' : ''} seleccionado{seleccionados.size !== 1 ? 's' : ''}
      </span>
      {#if data.puedeEvaluar}
        <a href={rutaClase} class="bg-purple-100 text-purple-950 text-sm font-semibold px-3 py-3 rounded-lg">Evaluar en grupo</a>
      {/if}
      <a
        href={urlBulk('observaciones')}
        class="bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
        title="Registrar observación"
      >✏️ Observ.</a>
      {#if esPreceptorODir}
      <a
        href={urlBulk('faltas')}
        class="bg-amber-500 hover:bg-amber-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
        title="Registrar falta"
      >⏳ Falta</a>
      <a
        href={urlBulk('amonestaciones')}
        class="bg-red-500 hover:bg-red-400 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
        title="Registrar amonestación"
      >⚠️ Amonest.</a>
      {#if data.puedeReincorporar}
        <a
          href={urlBulk('reincorporaciones')}
          class="bg-green-600 hover:bg-green-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
          title="Registrar reincorporación"
        >↩️ Reinc.</a>
      {/if}
      {/if}
      <button
        onclick={deseleccionarTodos}
        class="text-gray-400 hover:text-white text-sm px-1 transition-colors"
        aria-label="Cerrar barra"
      >✕</button>
    </div>
  </div>
{/if}
