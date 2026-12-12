<script lang="ts">
  import { goto } from '$app/navigation';
  import InformeClase from './InformeClase.svelte';

  let { data } = $props();

  let filtroAlumno = $derived(data.filtros.alumno);
  let filtroCurso = $derived(data.filtros.curso);
  let exportando = $state(false);
  let informeAbierto = $state<number | null>(null);

  function buildUrl(page?: number) {
    const params = new URLSearchParams();
    if (filtroAlumno) params.set('alumno', filtroAlumno);
    if (filtroCurso) params.set('curso', filtroCurso);
    if (page && page > 1) params.set('page', String(page));
    const qs = params.toString();
    return `/observaciones/historial${qs ? '?' + qs : ''}`;
  }

  function aplicarFiltros() {
    goto(buildUrl(), { replaceState: true });
  }

  function limpiarFiltros() {
    filtroAlumno = '';
    filtroCurso = '';
    goto('/observaciones/historial', { replaceState: true });
  }

  function verAlumno(nombre: string) {
    goto(`/observaciones/historial?alumno=${encodeURIComponent(nombre)}`, { replaceState: true });
  }

  function irPagina(p: number) {
    goto(buildUrl(p), { replaceState: true });
  }

  async function exportarFiltro(formato: 'pdf' | 'xls') {
    exportando = true;
    try {
      const params = new URLSearchParams(data.filtros);
      params.set('formato', formato);
      const res = await fetch(`/api/export?${params.toString()}`);
      if (!res.ok) {
        const err = await res.json();
        alert(err.error ?? 'Error al exportar');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `observaciones-internas.${formato === 'pdf' ? 'pdf' : 'xlsx'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Error al generar el archivo');
    } finally {
      exportando = false;
    }
  }

  const actitudLabel = (v: number) => ['', '😐', '🙂', '😊', '😄', '🌟'][v] ?? v;
</script>

<svelte:head>
  <title>Historial — Legajo</title>
</svelte:head>

<div class="space-y-4">
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold text-gray-900">Historial</h1>
    <a href="/observaciones/nueva" class="text-sm text-indigo-600 hover:underline">+ Nueva</a>
  </div>

  {#if data.guardado}
    <div class="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2">
      ✓ Observación guardada correctamente
    </div>
  {/if}

  <!-- Filtros -->
  <div class="card space-y-3">
    <p class="text-sm font-medium text-gray-700">Buscar alumno o curso</p>
    <div class="grid grid-cols-2 gap-2">
      <div>
        <label for="filtro-alumno" class="form-label text-xs">Alumno</label>
        <input
          id="filtro-alumno"
          type="search"
          bind:value={filtroAlumno}
          placeholder="Nombre o apellido"
          class="form-input text-sm py-2"
        />
      </div>
      <div>
        <label for="filtro-curso" class="form-label text-xs">Curso</label>
        <input
          id="filtro-curso"
          type="search"
          bind:value={filtroCurso}
          placeholder="Nombre del curso"
          class="form-input text-sm py-2"
        />
      </div>
    </div>
    <div class="flex gap-2">
      <button onclick={aplicarFiltros} class="btn-primary py-2 text-sm">Buscar</button>
      {#if filtroAlumno || filtroCurso}
        <button onclick={limpiarFiltros} class="btn-secondary py-2 text-sm">Limpiar</button>
      {/if}
    </div>
  </div>

  {#if data.observaciones.length === 0}
    <div class="card text-center py-10">
      <p class="text-gray-500">No hay observaciones registradas</p>
      <a href="/observaciones/nueva" class="text-indigo-600 text-sm mt-2 inline-block">
        Registrar la primera
      </a>
    </div>
  {:else}
    <!-- Exportar vista actual -->
    <div class="card space-y-3">
      <div>
        <p class="text-sm font-medium text-gray-700">Archivos de uso interno</p>
        <p class="text-xs text-gray-400">Hasta 500 registros con matrícula activa. Estos archivos pueden incluir notas internas y varios estudiantes. Para WhatsApp o correo, prepará un informe individual debajo de cada observación.</p>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button
          onclick={() => exportarFiltro('pdf')}
          disabled={exportando}
          class="btn-secondary py-2 text-sm"
        >
          PDF
        </button>
        <button
          onclick={() => exportarFiltro('xls')}
          disabled={exportando}
          class="btn-secondary py-2 text-sm"
        >
          Excel
        </button>
      </div>
    </div>

    <p class="text-sm text-gray-500">
      {data.total} registro/s · Página {data.page} de {data.totalPages}
    </p>
    <div class="space-y-3">
      {#each data.observaciones as obs (obs.id)}
        <div class="card space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <button
                onclick={() => verAlumno(obs.alumnoNombre)}
                class="font-semibold text-gray-900 truncate hover:text-indigo-600 transition-colors text-left"
              >
                {obs.alumnoNombre}
              </button>
              <p class="text-xs text-gray-600">{obs.cursoNombre} · ID Moodle {obs.alumnoMoodleId}</p>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <span class="text-xs text-gray-400">{obs.fecha}</span>
            </div>
          </div>

          <div class="flex gap-4 text-sm">
            <div class="flex items-center gap-1">
              <span class="text-gray-500">Actitud</span>
              {#if obs.actitud != null}
                <span class="font-semibold text-indigo-600">{obs.actitud}/5</span>
                <span>{actitudLabel(obs.actitud)}</span>
              {:else}—{/if}
            </div>
            <div class="flex items-center gap-1">
              <span class="text-gray-500">Part.</span>
              <span class="font-semibold text-indigo-600">{obs.participacion == null ? '—' : obs.participacion + '/5'}</span>
            </div>
            <div class="flex items-center gap-1">
              {#if obs.tareaCompleta == null}
                <span class="text-gray-500">Tarea —</span>
              {:else if obs.tareaCompleta}
                <span class="badge-ok">Tarea ✓</span>
              {:else}
                <span class="badge-error">Tarea ✗</span>
              {/if}
            </div>
          </div>

          {#if obs.observacionTexto}
            <p class="text-sm text-gray-600 border-t border-gray-100 pt-2 italic">
              <strong>Nota interna</strong> · {obs.observacionTexto}
            </p>
          {/if}
          <button type="button" class="btn-secondary py-2 text-sm print:hidden"
            aria-expanded={informeAbierto === obs.id}
            onclick={() => informeAbierto = informeAbierto === obs.id ? null : obs.id}>
            {informeAbierto === obs.id ? 'Cerrar informe' : 'Informe para la familia · WhatsApp'}
          </button>
          {#if informeAbierto === obs.id}
            <InformeClase clase={obs} />
          {/if}
        </div>
      {/each}
    </div>

    {#if data.totalPages > 1}
      <div class="flex items-center justify-center gap-3 pt-2">
        <button
          onclick={() => irPagina(data.page - 1)}
          disabled={data.page <= 1}
          class="btn-secondary py-2 px-4 text-sm w-auto"
        >
          Anterior
        </button>
        <span class="text-sm text-gray-500">
          {data.page} / {data.totalPages}
        </span>
        <button
          onclick={() => irPagina(data.page + 1)}
          disabled={data.page >= data.totalPages}
          class="btn-secondary py-2 px-4 text-sm w-auto"
        >
          Siguiente
        </button>
      </div>
    {/if}
  {/if}
</div>
