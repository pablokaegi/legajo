<script lang="ts">
  import { enhance } from '$app/forms';
  let { hoy, cursos, salida }: {
    hoy: string;
    cursos?: { id: number; nombre: string }[];
    salida?: {
      id: number; titulo: string; fecha: string; destino: string; cursoNombre: string; responsableNombre: string;
      cantidadAlumnos: number | null; costoEstimado: string | null; descripcion: string | null; notas: string | null;
    };
  } = $props();
</script>

<form method="POST" action={salida ? '?/editar' : undefined} use:enhance class="card space-y-4">
  {#if salida}
    <p class="text-sm font-semibold">{salida.cursoNombre}</p>
  {:else}
    <label class="form-label">Curso de Moodle
      <select name="cursoMoodleId" class="form-input" required>
        <option value="">Elegí el curso del viaje</option>
        {#each cursos ?? [] as c}<option value={c.id}>{c.nombre}</option>{/each}
      </select>
    </label>
    <p class="text-xs text-gray-600">Este curso determina la nómina y los permisos. Si viajan varios cursos, creá una salida por curso.</p>
  {/if}
  <label class="form-label">Actividad
    <input name="titulo" required maxlength="200" class="form-input" value={salida?.titulo ?? ''} placeholder="Visita al museo de Ciencias" />
  </label>
  <label class="form-label">Destino
    <input name="destino" required maxlength="300" value={salida?.destino ?? ''} class="form-input" />
  </label>
  <p class="text-xs text-gray-600">La familia verá actividad, destino y fecha. No incluyas datos personales en esos campos.</p>
  <div class="grid gap-3 sm:grid-cols-2">
    <label class="form-label">Fecha
      <input type="date" name="fecha" required min={hoy} value={salida?.fecha ?? ''} class="form-input" />
    </label>
    <label class="form-label">Docente responsable
      <input name="responsableNombre" required maxlength="200" value={salida?.responsableNombre ?? ''} class="form-input" />
    </label>
    <label class="form-label">Cantidad estimada de estudiantes
      <input type="number" name="cantidadAlumnos" min="1" max="500" value={salida?.cantidadAlumnos ?? ''} class="form-input" />
    </label>
    <label class="form-label">Costo estimado por estudiante
      <input name="costoEstimado" maxlength="50" value={salida?.costoEstimado ?? ''} class="form-input" />
    </label>
  </div>
  <label class="form-label">Descripción para la autorización impresa
    <textarea name="descripcion" rows="3" maxlength="3000" class="form-input">{salida?.descripcion ?? ''}</textarea>
  </label>
  <label class="form-label">Notas internas
    <textarea name="notas" rows="2" maxlength="2000" class="form-input">{salida?.notas ?? ''}</textarea>
  </label>
  <button type="submit" class="btn-primary">{salida ? 'Guardar cambios' : 'Guardar borrador'}</button>
</form>
