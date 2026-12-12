<script lang="ts">
  type Opcion = { id: number; nombre: string };
  let { ficha, mes, hasta }: {
    ficha: { cursos: Opcion[]; alumnos: Opcion[]; curso?: Opcion; alumno?: Opcion };
    mes?: string; hasta?: string
  } = $props();
  const opciones = $derived.by(() => {
    const nombres = new Set<string>();
    const repetidos = new Set<string>();
    for (const a of ficha.alumnos) {
      if (nombres.has(a.nombre)) repetidos.add(a.nombre);
      nombres.add(a.nombre);
    }
    return repetidos;
  });
</script>

{#if ficha.curso}
  <div class="filtros card print:hidden">
    <form method="GET">
      <label><span class="form-label">Curso</span>
        <select name="curso" required class="form-input">
          {#each ficha.cursos as c (c.id)}<option value={c.id} selected={c.id === ficha.curso.id}>{c.nombre}</option>{/each}
        </select>
      </label>
      {#if mes}<input type="hidden" name="mes" value={mes} />{/if}
      <button type="submit" class="btn-secondary">Cambiar curso</button>
    </form>
    {#if ficha.alumnos.length}
      <form method="GET">
        <input type="hidden" name="curso" value={ficha.curso.id} />
        <label><span class="form-label">Estudiante de {ficha.curso.nombre}</span>
          <select name="alumno" required class="form-input">
            <option value="" disabled selected={!ficha.alumno}>Seleccioná un estudiante</option>
            {#each ficha.alumnos as a (a.id)}
              <option value={a.id} selected={a.id === ficha.alumno?.id}>{a.nombre}{opciones.has(a.nombre) ? ' · ID ' + a.id : ''}</option>
            {/each}
          </select>
        </label>
        {#if mes}<label class="mes"><span class="form-label">Mes</span>
          <input class="form-input" type="month" name="mes" required max={hasta} value={mes} />
        </label>{/if}
        <button type="submit" class="btn-primary">Consultar</button>
      </form>
    {:else}<p>El curso no tiene estudiantes activos.</p>{/if}
  </div>
{:else}<p class="card">No hay cursos disponibles en tu cuenta de Preceptoría.</p>{/if}

<style>
  .filtros{display:grid;gap:1rem;align-items:end}
  form{display:flex;align-items:end;flex-wrap:wrap;gap:.6rem;min-width:0}
  label{min-width:0;flex:1 1 12rem}
  .mes{flex:0 1 11rem}
  button{min-height:44px;min-width:max-content}
  @media(min-width:1050px){.filtros{grid-template-columns:2fr 3fr}}
  @media print{.filtros{display:none!important}}
</style>
