<script lang="ts">
  import { untrack } from 'svelte';
  import type { CampoClase } from '$lib/informes/familia.js';
  import type { PageProps } from './$types';
  import { enhance } from '$app/forms';
  import { hoyDeClase } from '$lib/informes/fecha.js';
  import type { MoodleUser } from '$lib/server/moodle/types';

  let { data, form }: PageProps = $props();
  const inicial = untrack(() => data.preselect);

  // Preselect individual (ícono ✏️ de un alumno) → ir directo al paso 3
  const preselectSingle = !!(inicial.cursoId && inicial.alumnoId);
  // Preselect bulk (barra de acciones del curso) → ir directo al paso 3 con varios alumnos
  const preselectBulk   = !!(inicial.cursoId && inicial.alumnos?.length);

  let paso = $state((preselectSingle || preselectBulk) ? 3 : 1);

  let cursoSeleccionado = $state<{ id: number; nombre: string } | null>(
    inicial.cursoId
      ? {
          id: inicial.cursoId,
          nombre: inicial.cursoNombre ?? ''
        }
      : null
  );

  // Multi-select de alumnos
  let alumnos = $state<MoodleUser[]>([]);
  let seleccionados = $state<Set<number>>(
    preselectSingle
      ? new Set([inicial.alumnoId!])
      : preselectBulk
        ? new Set(inicial.alumnos!.map((a: { id: number }) => a.id))
        : new Set()
  );
  let alumnosNombres = $state<Map<number, string>>(
    preselectSingle
      ? new Map([[inicial.alumnoId!, inicial.alumnoNombre ?? '']])
      : preselectBulk
        ? new Map(inicial.alumnos!.map((a: { id: number; fullname: string }) => [a.id, a.fullname]))
        : new Map()
  );

  let cargandoAlumnos = $state(false);
  let errorAlumnos = $state<string | null>(null);
  let busquedaAlumno = $state('');
  let busquedaCurso = $state('');

  // Campos del formulario
  const escala = ['1', '2', '3', '4', '5'].map(valor => ({ valor, texto: valor }));
  const criterios: { campo: CampoClase; nombre: string; opciones: { valor: string; texto: string }[] }[] = [
    { campo: 'tareaCompleta', nombre: 'Tarea', opciones: [
      { valor: 'true', texto: 'Completa' }, { valor: 'false', texto: 'Incompleta' }
    ] },
    { campo: 'participacion', nombre: 'Participación', opciones: escala },
    { campo: 'trabajoAulico', nombre: 'Trabajo áulico', opciones: escala },
    { campo: 'actitud', nombre: 'Conducta', opciones: escala },
    { campo: 'celular', nombre: 'Celular · advertencias', opciones:
      ['0', '1', '2', '3'].map(valor => ({ valor, texto: valor })) },
    { campo: 'llegadaTarde', nombre: 'Llegada tarde', opciones: [
      { valor: 'false', texto: 'No' }, { valor: 'true', texto: 'Sí' }
    ] }
  ];
  let activos = $state<Partial<Record<CampoClase, boolean>>>({});
  let valores = $state<Record<CampoClase, string>>({
    actitud: '5', tareaCompleta: 'true', participacion: '5', trabajoAulico: '5', celular: '0', llegadaTarde: 'false'
  });
  const puedeEvaluar = $derived(!!cursoSeleccionado && data.evaluables.includes(cursoSeleccionado.id));
  const conIndicadores = $derived(puedeEvaluar && criterios.some(({ campo }) => activos[campo]));
  const excepciones = $derived(seleccionados.size ? '?alumnos=' + [...seleccionados].join(',') : '');
  let observacionTexto = $state('');
  let fecha = $state(hoyDeClase());
  let guardando = $state(false);

  // ─── Cargar alumnos al seleccionar curso ────────────────────────────────────
  async function seleccionarCurso(id: number, nombre: string) {
    cursoSeleccionado = { id, nombre };
    activos = {};
    observacionTexto = '';
    cargandoAlumnos = true;
    errorAlumnos = null;
    alumnos = [];
    seleccionados = new Set();
    busquedaAlumno = '';

    try {
      const res = await fetch(`/api/moodle/cursos/${id}/alumnos`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Error al cargar alumnos');
      alumnos = json;
      alumnosNombres = new Map(json.map((a: MoodleUser) => [a.id, a.fullname]));
      paso = 2;
    } catch (err) {
      errorAlumnos = err instanceof Error ? err.message : 'Error desconocido';
    } finally {
      cargandoAlumnos = false;
    }
  }

  function toggleAlumno(id: number) {
    const s = new Set(seleccionados);
    s.has(id) ? s.delete(id) : s.add(id);
    seleccionados = s;
  }

  function seleccionarTodos() {
    seleccionados = new Set([...seleccionados, ...alumnosFiltrados.map(a => a.id)]);
  }

  function deseleccionarTodos() {
    seleccionados = new Set();
  }

  let alumnosFiltrados = $derived(
    busquedaAlumno.trim()
      ? alumnos.filter(a => a.fullname.toLowerCase().includes(busquedaAlumno.toLowerCase()))
      : alumnos
  );

  let cursosFiltrados = $derived(
    busquedaCurso.trim()
      ? data.cursos.filter((c: { displayname?: string; fullname: string; shortname: string }) => {
          const q = busquedaCurso.toLowerCase();
          return (c.displayname || c.fullname).toLowerCase().includes(q) ||
                 c.shortname.toLowerCase().includes(q);
        })
      : data.cursos
  );

  let alumnosPayload = $derived(
    [...seleccionados].map(id => ({
      alumnoMoodleId: id,
      alumnoNombre: alumnosNombres.get(id) ?? ''
    }))
  );

  let nombresSeleccionados = $derived(
    [...seleccionados].map(id => alumnosNombres.get(id) ?? '').filter(Boolean)
  );

  const ESCALA_LABELS = ['Muy bajo', 'Bajo', 'Regular', 'Bueno', 'Excelente'];
</script>

<svelte:head>
  <title>Nueva observación — Legajo</title>
</svelte:head>

<div class="space-y-4">
  <!-- Encabezado con progreso -->
  <div>
    <div class="flex items-center gap-2 mb-1">
      {#if paso > 1 && !preselectSingle && !preselectBulk}
        <button onclick={() => { paso = paso - 1; }} class="text-indigo-600 text-sm">← Volver</button>
      {/if}
      <h1 class="text-xl font-bold text-gray-900">Nueva observación</h1>
    </div>
    <div class="flex gap-1 mt-2">
      {#each [1, 2, 3] as p}
        <div class="h-1 flex-1 rounded-full {p <= paso ? 'bg-indigo-500' : 'bg-gray-200'} transition-colors"></div>
      {/each}
    </div>
    <p class="text-xs text-gray-400 mt-1">
      Paso {paso} de 3{paso === 2 && seleccionados.size > 0 ? ` — ${seleccionados.size} seleccionado/s` : ''}
    </p>
  </div>

  {#if paso > 1 && cursoSeleccionado && puedeEvaluar}
    <aside class="flex flex-wrap items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
      <div class="min-w-48 flex-1">
        <p class="text-sm font-semibold text-indigo-900">Recomendado para registrar toda la clase</p>
        <p class="mt-1 text-sm text-indigo-800">Marcá solo las excepciones. Al cerrar la planilla, el resto de los presentes recibe el valor óptimo en los criterios activos.</p>
        {#if seleccionados.size}
          <p class="mt-1 text-xs text-indigo-700">Se lleva solo la selección de {seleccionados.size} estudiante/s a la planilla.</p>
        {/if}
      </div>
      <a class="btn-primary text-center" href="/cursos/{cursoSeleccionado.id}/clase{excepciones}">Evaluar por curso</a>
    </aside>
  {/if}

  <!-- ── PASO 1: Seleccionar curso ─────────────────────────────────────────── -->
  {#if paso === 1}
    <p class="text-sm font-medium text-gray-700">Seleccioná el curso</p>
    {#if data.cursos.length === 0}
      <div class="card text-center py-8">
        <p class="text-gray-500 text-sm">No hay cursos disponibles</p>
      </div>
    {:else}
      <div class="relative">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span>
        <input
          type="search"
          bind:value={busquedaCurso}
          placeholder="Buscar curso..."
          class="form-input pl-9 w-full"
        />
      </div>
      {#if cursosFiltrados.length === 0}
        <div class="card text-center py-6">
          <p class="text-gray-500 text-sm">Ningún curso coincide con la búsqueda.</p>
        </div>
      {:else}
        <div class="space-y-2">
          {#each cursosFiltrados as curso}
            <div class="card flex items-center gap-3 flex-wrap">
              <button
                onclick={() => seleccionarCurso(curso.id, curso.fullname)}
                class="min-w-44 flex-1 text-left {cargandoAlumnos ? 'opacity-50 cursor-wait' : ''}"
                disabled={cargandoAlumnos}
              >
                <span class="block font-medium text-gray-900">{curso.displayname || curso.fullname}</span>
                <span class="block text-xs text-gray-600">{curso.shortname} · Observación puntual →</span>
              </button>
              {#if data.evaluables.includes(curso.id)}
                <a class="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                  href="/cursos/{curso.id}/clase">Evaluar por curso</a>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
      {#if cargandoAlumnos}
        <p class="text-center text-sm text-gray-500 animate-pulse">Cargando alumnos...</p>
      {/if}
      {#if errorAlumnos}
        <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {errorAlumnos}
        </div>
      {/if}
    {/if}
  {/if}

  <!-- ── PASO 2: Seleccionar alumno/s (multi) ──────────────────────────────── -->
  {#if paso === 2}
    <div class="bg-indigo-50 rounded-lg px-3 py-2 text-sm">
      <strong class="text-indigo-700">{cursoSeleccionado?.nombre}</strong>
      <button onclick={() => { paso = 1; }} class="ml-2 text-xs text-gray-400 hover:text-gray-700">(cambiar)</button>
    </div>

    <div class="flex gap-2">
      <input
        type="search"
        bind:value={busquedaAlumno}
        placeholder="Buscar alumno..."
        class="form-input flex-1"
      />
      <button onclick={seleccionarTodos} class="text-xs text-indigo-600 hover:underline whitespace-nowrap">Todos</button>
      <button onclick={deseleccionarTodos} class="text-xs text-gray-400 hover:underline whitespace-nowrap">Ninguno</button>
    </div>

    {#if seleccionados.size > 0}
      <div class="bg-indigo-600 text-white text-sm rounded-lg px-3 py-2 flex items-center justify-between">
        <span>{seleccionados.size} alumno/s seleccionado/s</span>
        <button
          onclick={() => { paso = 3; }}
          class="bg-white text-indigo-600 text-xs font-semibold px-3 py-1 rounded-lg"
        >
          Continuar →
        </button>
      </div>
    {/if}

    <div class="space-y-2">
      {#each alumnosFiltrados as alumno}
        <button
          aria-pressed={seleccionados.has(alumno.id)}
          onclick={() => toggleAlumno(alumno.id)}
          class="card w-full text-left flex items-center gap-3 transition-colors
                 {seleccionados.has(alumno.id) ? 'border-indigo-400 bg-indigo-50' : 'hover:border-indigo-200'}"
        >
          <div class="w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center
                      {seleccionados.has(alumno.id) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'}">
            {#if seleccionados.has(alumno.id)}
              <span class="text-white text-xs font-bold">✓</span>
            {/if}
          </div>
          <div class="flex-1">
            <p class="font-medium text-gray-900 text-sm">{alumno.fullname}</p>
          </div>
        </button>
      {/each}
    </div>
  {/if}

  <!-- ── PASO 3: Formulario ────────────────────────────────────────────────── -->
  {#if paso === 3}
    <div class="bg-indigo-50 rounded-lg px-3 py-2 text-sm space-y-1">
      <p><strong class="text-indigo-700">{cursoSeleccionado?.nombre}</strong></p>
      {#if nombresSeleccionados.length <= 3}
        <p class="text-gray-600">{nombresSeleccionados.join(', ')}</p>
      {:else}
        <p class="text-gray-600">{nombresSeleccionados.slice(0, 3).join(', ')} y {nombresSeleccionados.length - 3} más</p>
      {/if}
      {#if !preselectSingle && !preselectBulk}
        <button onclick={() => { paso = 2; }} class="text-xs text-gray-400 hover:underline">← cambiar selección</button>
      {/if}
    </div>

    {#if form?.error}
      <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
        {form.error}
      </div>
    {/if}

    <form
      method="POST"
      use:enhance={() => {
        guardando = true;
        return async ({ update }) => {
          await update();
          guardando = false;
        };
      }}
      class="space-y-5"
    >
      <input type="hidden" name="cursoMoodleId" value={cursoSeleccionado?.id} />
      <input type="hidden" name="cursoNombre" value={cursoSeleccionado?.nombre} />
      <input type="hidden" name="alumnos" value={JSON.stringify(alumnosPayload)} />
      {#if puedeEvaluar}
        <div class="space-y-2">
          <h2 class="font-semibold text-gray-900">Observación puntual</h2>
          <p class="text-sm text-gray-600">Se guarda lo que actives solo para la selección. Los demás alumnos quedan sin cambios.</p>
          <p class="text-sm text-gray-600">
            Solo Tarea y Participación suman si activás «Incluir observaciones puntuales» en el
            <a class="font-medium text-indigo-700 underline" href="/cursos/{cursoSeleccionado?.id}/promedio">promedio</a>.
          </p>
          {#each criterios as criterio (criterio.campo)}
            {@const campo = criterio.campo}
            <div class="rounded-xl border border-gray-200 px-3 py-1 {activos[campo] ? 'bg-indigo-50' : 'bg-white'}">
              <button type="button" role="switch" aria-checked={!!activos[campo]}
                onclick={() => { activos[campo] = !activos[campo]; }}
                class="flex min-h-12 w-full items-center justify-between gap-2 text-left text-sm font-medium text-gray-900">
                {criterio.nombre}
                <span class="inline-flex h-6 w-11 shrink-0 items-center rounded-full {activos[campo] ? 'bg-indigo-600' : 'bg-gray-300'}">
                  <span class="h-4 w-4 rounded-full bg-white shadow transition-transform {activos[campo] ? 'translate-x-6' : 'translate-x-1'}"></span>
                </span>
              </button>
              {#if activos[campo]}
                <div role="group" aria-label={criterio.nombre} class="mb-2 flex gap-2">
                  {#each criterio.opciones as opcion}
                    <button type="button" aria-pressed={valores[campo] === opcion.valor}
                      onclick={() => { valores[campo] = opcion.valor; }}
                      class="min-h-11 flex-1 rounded-lg border text-sm font-semibold
                        {valores[campo] === opcion.valor
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-indigo-300'}">
                      {opcion.texto}
                    </button>
                  {/each}
                </div>
                {#if criterio.opciones === escala}
                  <p class="mb-2 text-xs text-gray-600">{ESCALA_LABELS[Number(valores[campo]) - 1]}</p>
                {/if}
                <input type="hidden" name={campo} value={valores[campo]} />
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      <!-- Observación libre -->
      <div>
        <label for="obs" class="form-label">
          Nota interna {#if conIndicadores}<span class="text-gray-500 font-normal">(opcional)</span>{/if}
        </label>
        <textarea
          id="obs"
          required={!conIndicadores}
          name="observacionTexto"
          bind:value={observacionTexto}
          rows="3"
          maxlength="500"
          placeholder="Ej: No trajo el permiso firmado para el viaje de estudios..."
          class="form-input resize-none"
        ></textarea>
        <p class="text-xs text-gray-600">Nota interna · {observacionTexto.length}/500</p>
        <p class="text-xs text-gray-600">En Historial podés preparar un mensaje distinto para cada familia. Esta nota queda fuera del mensaje.</p>
      </div>

      <!-- Fecha -->
      <div>
        <label for="fecha" class="form-label">Fecha</label>
        <input
          id="fecha"
          type="date"
          name="fecha"
          bind:value={fecha}
            max={hoyDeClase()}
          class="form-input"
        />
      </div>

      <button
        type="submit"
        class="btn-primary w-full"
        disabled={guardando || seleccionados.size === 0 || (!conIndicadores && !observacionTexto.trim())}
      >
        {#if guardando}
          Guardando...
        {:else if seleccionados.size === 1}
          Guardar observación
        {:else}
          Guardar observación para {seleccionados.size} alumnos
        {/if}
      </button>
    </form>
  {/if}
</div>
