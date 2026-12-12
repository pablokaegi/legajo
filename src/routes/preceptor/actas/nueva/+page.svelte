<script lang="ts">
  import { hoyCordoba } from '../../fecha.js';
  import { enhance } from '$app/forms';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();

  let guardando  = $state(false);
  let fecha      = $state(hoyCordoba());
  let tareas     = $state<{ descripcion: string; dueDate: string }[]>([]);

  // Alumnos vinculados (opcional)
  let cursoElegido     = $state<{ id: number; nombre: string } | null>(null);
  let alumnosCurso     = $state<{ id: number; fullname: string }[]>([]);
  let alumnosVinculados = $state<Map<number, string>>(new Map());
  let cargandoAlumnos  = $state(false);
  let busquedaAlumno   = $state('');

  async function cargarAlumnosCurso(id: number) {
    const curso = data.cursos.find(c => c.id === id);
    cursoElegido = null;
    alumnosVinculados = new Map();
    alumnosCurso = [];
    if (!curso) return;
    cursoElegido = { id: curso.id, nombre: curso.displayname || curso.fullname };
    cargandoAlumnos = true;
    busquedaAlumno = '';
    try {
      const res  = await fetch(`/api/moodle/cursos/${id}/alumnos`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Error');
      alumnosCurso = json;
    } catch (e) {
      alert('Error al cargar alumnos: ' + (e instanceof Error ? e.message : e));
    } finally {
      cargandoAlumnos = false;
    }
  }

  function toggleAlumno(a: { id: number; fullname: string }) {
    const m = new Map(alumnosVinculados);
    m.has(a.id) ? m.delete(a.id) : m.set(a.id, a.fullname);
    alumnosVinculados = m;
  }

  let alumnosFiltrados = $derived(
    busquedaAlumno.trim()
      ? alumnosCurso.filter(a => a.fullname.toLowerCase().includes(busquedaAlumno.toLowerCase()))
      : alumnosCurso
  );

  let alumnosPayload = $derived(
    [...alumnosVinculados.entries()].map(([id, nombre]) => ({
      alumnoMoodleId: id,
      alumnoNombre: nombre
    }))
  );

  function agregarTarea() { tareas = [...tareas, { descripcion: '', dueDate: '' }]; }
  function quitarTarea(i: number) { tareas = tareas.filter((_, idx) => idx !== i); }
</script>

<svelte:head><title>Nueva acta — Legajo</title></svelte:head>

<div class="space-y-4">
  <div class="flex items-center gap-2">
    <a href="/preceptor/actas" class="text-indigo-600 text-sm hover:underline">← Actas</a>
    <h2 class="text-lg font-bold text-gray-900">Nueva acta</h2>
  </div>

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{form.error}</div>
  {/if}

  <form
    method="POST"
    use:enhance={() => { guardando = true; return async ({ update }) => { await update(); guardando = false; }; }}
    class="space-y-4"
  >
    <input type="hidden" name="tareas"    value={JSON.stringify(tareas)} />
    <input type="hidden" name="asistentes" value="[]" />
    <input type="hidden" name="alumnos"   value={JSON.stringify(alumnosPayload)} />

    <div>
      <label class="form-label">Fecha *</label>
      <input type="date" name="fecha" bind:value={fecha} required class="form-input" />
    </div>

    <div>
      <label class="form-label">Título *</label>
      <input type="text" name="titulo" required maxlength="300" class="form-input"
        placeholder="Ej: Reunión de seguimiento — 3°A" />
    </div>

    <div>
      <label class="form-label">Resumen / Descripción *</label>
      <textarea name="resumen" rows="5" required maxlength="10000"
        class="form-input resize-none" placeholder="Describí los temas tratados..."></textarea>
    </div>

    <div>
      <label class="form-label">Acuerdos <span class="text-gray-400 font-normal">(opcional)</span></label>
      <textarea name="acuerdos" rows="3" maxlength="10000"
        class="form-input resize-none" placeholder="Acuerdos tomados en la reunión..."></textarea>
    </div>

    <!-- Tareas -->
    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <span class="form-label mb-0">Tareas / compromisos</span>
        <button type="button" onclick={agregarTarea}
          class="text-sm text-indigo-600 hover:underline">+ Agregar tarea</button>
      </div>
      {#each tareas as tarea, i}
        <div class="card border-indigo-200 space-y-2">
          <input type="text" bind:value={tarea.descripcion}
            placeholder="Describí la tarea..." class="form-input text-sm" maxlength="2000" />
          <div class="flex gap-2 items-center">
            <input type="date" bind:value={tarea.dueDate} class="form-input text-sm flex-1" />
            <button type="button" onclick={() => quitarTarea(i)}
              class="text-xs text-red-400 hover:text-red-600">✕ quitar</button>
          </div>
        </div>
      {/each}
    </div>

    <section class="card space-y-3">
      <label class="form-label" for="curso-acta">Curso del acta</label>
      <select class="form-input" id="curso-acta" disabled={cargandoAlumnos}
        required={!data.institucional} onchange={e => cargarAlumnosCurso(Number(e.currentTarget.value))}>
        <option value="">{data.institucional ? 'Acta institucional sin estudiantes vinculados' : 'Elegí un curso'}</option>
        {#each data.cursos as curso}
          <option value={curso.id}>{curso.displayname || curso.fullname}</option>
        {/each}
      </select>
      <input type="hidden" name="cursoMoodleId" value={cursoElegido?.id ?? ''} />
      {#if cargandoAlumnos}
        <p role="status" class="text-sm">Consultando matrícula…</p>
      {:else if cursoElegido}
        <p class="text-sm text-gray-600">Podés vincular estudiantes del curso. Al cambiar de curso se borra la selección.</p>
        <input type="search" bind:value={busquedaAlumno} placeholder="Buscar estudiante" class="form-input text-sm" aria-label="Buscar estudiante"/>
        <div class="space-y-1.5 max-h-48 overflow-y-auto">
          {#each alumnosFiltrados as alumno}
            <button type="button" onclick={() => toggleAlumno(alumno)}
              aria-pressed={alumnosVinculados.has(alumno.id)}
              class="w-full text-left px-3 py-2 rounded-lg border text-sm flex items-center gap-2 transition-colors
              {alumnosVinculados.has(alumno.id) ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-indigo-200'}">
              {alumnosVinculados.has(alumno.id) ? '✓' : '○'} {alumno.fullname}
            </button>
          {:else}
            <p class="text-sm text-gray-500">No hay coincidencias.</p>
          {/each}
        </div>
        <p class="text-xs font-medium">Estudiantes vinculados · {alumnosVinculados.size}</p>
      {/if}
    </section>

    <button type="submit" class="btn-primary w-full" disabled={guardando || cargandoAlumnos || (!data.institucional && !cursoElegido)}>
      {guardando ? 'Guardando...' : 'Crear acta'}
    </button>
  </form>
</div>
