<script lang="ts">
  import { enhance } from '$app/forms';
  import { untrack } from 'svelte';
  import type { PageProps } from './$types';
  let { data,form }:PageProps=$props();
  let bancos=$derived(data.tipo==='bancos');
  let criterio=$state('afinidad');
  let fecha=$state(untrack(()=>data.hoy));
  let base=$state(untrack(()=>data.disponibles[0]?.id));
  let enviando=$state(false);
  let division=$derived((data.divisiones.find(d=>d.actual)??data.divisiones[0])?.id);
  let materia=$derived((data.materias.find(m=>m.id===data.curso)??data.materias[0])?.id);
</script>

<svelte:head><title>{bancos?'Distribuir bancos':'Crear equipos'} · Legajo</title></svelte:head>
<section class="mx-auto max-w-2xl space-y-4">
  <a class="text-sm font-medium text-indigo-700" href="/agrupamientos">← Agrupamientos</a>
  <header class="space-y-1">
    <p class="text-xs font-bold uppercase tracking-wider text-indigo-700">{bancos?'Preceptoría y docentes · Por curso':'Docentes · Por materia'}</p>
    <h1 class="text-2xl font-bold text-gray-900">{bancos?'Distribuir los bancos':'Armar equipos de trabajo'}</h1>
    <p class="text-sm text-gray-600">{bancos?'El curso comparte un solo plano durante el período elegido. Podés abrir la votación antes del primer día.':'Elegí cuántos estudiantes trabajarán juntos y cómo formar los equipos.'}</p>
  </header>
  {#if form?.error}<p role="alert" class="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{form.error}</p>{/if}
  {#if data.caido}<p role="alert">No se pudo verificar la matrícula en Moodle. Volvé a intentar.</p>
  {:else if bancos && !data.divisiones.length}
    <p class="card text-sm">{data.admin?'Vinculá las materias del curso una sola vez para empezar.':'Pedile a administración que vincule las materias de tu curso y revise tus permisos.'}</p>
  {:else if !bancos && !data.materias.length}
    <p class="card">Esta opción está disponible para docentes de la materia y administración.</p>
  {:else}
    <form method="POST" action="?/crear" class="card space-y-4" use:enhance={()=>{enviando=true;return async({update})=>{enviando=false;await update({reset:false})}}}>
      <input type="hidden" name="tipo" value={data.tipo}/>
      {#if !bancos && data.scrum}
        <input type="hidden" name="scrum" value="1"/>
        <p class="text-sm font-medium text-[#613968]">{criterio==='afinidad'?'La pestaña Scrum se habilita al cerrar la votación.':'Después de generar los equipos podés planificar el primer sprint.'}</p>
      {/if}
      {#if bancos}
        <label>Curso y división<select class="form-input w-full" name="division" bind:value={division} required>
          {#each data.divisiones as d}<option value={d.id}>{d.nombre}</option>{/each}
        </select></label>
        <input type="hidden" name="criterio" value="afinidad"/><input type="hidden" name="tamano" value="2"/>
      {:else}
        <label>Materia<select name="materia" class="form-input w-full" bind:value={materia} required>
          {#each data.materias as m}<option value={m.id}>{m.nombre}</option>{/each}
        </select></label>
        <label>Máximo de integrantes por equipo<select class="form-input w-full" name="tamano">
          {#each [2,3,4,5,6,7,8,9,10] as n}<option value={n} selected={n===4}>{n}</option>{/each}
        </select></label>
        <fieldset><legend class="mb-2 text-sm font-bold">Cómo armar los equipos</legend>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {#each [['afinidad','Por votación'],['azar','Al azar'],['desempeno','Por desempeño']] as opcion}
            <label class="cursor-pointer rounded-xl border p-3 {criterio===opcion[0]?'border-indigo-500 bg-indigo-50':''}">
              <input type="radio" name="criterio" bind:group={criterio} value={opcion[0]}/> {opcion[1]}
            </label>
          {/each}
          </div>
        </fieldset>
      {/if}
      {#if bancos || criterio==='afinidad'}
        <div class="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950">
          <strong>Cada estudiante puntúa a cinco compañeros del 1 al 5.</strong>
          <p class="mt-1">El sorteo se conserva si vuelve a entrar. Si hay menos de cinco compañeros, aparecen todos. Puede pedir en privado que lo separen de una sola persona del curso.</p>
          <p class="mt-1">Con el último voto se guardan {bancos?'los bancos en parejas':'los equipos'}. Cada pedido de separación se respeta, incluso si hace falta dejar un lugar libre.</p>
        </div>
      {:else if criterio==='desempeno'}
        <p class="rounded-xl bg-indigo-50 p-3 text-sm">Se combinan distintos niveles según el promedio de tus notas vigentes del año y las actividades con nota visible en Moodle. Las vinculadas cuentan una vez. Quien no tiene notas se incluye sin asignarle un cero. Las notas no se muestran al grupo.</p>
      {:else}
        <p class="text-sm text-gray-600">El sorteo distribuye a la clase en equipos de tamaño similar. El resultado se conserva al volver a entrar.</p>
      {/if}
      <label>Nombre de {bancos?'la distribución':'la actividad'}
        <input class="form-input w-full" name="titulo" maxlength="150" required placeholder={bancos?'Ej. Bancos de marzo':'Ej. Investigación sobre el agua'}/>
      </label>
      <div class="grid gap-3 sm:grid-cols-2">
        <label>Desde<input class="form-input w-full" type="date" name="fecha" bind:value={fecha} required/></label>
        <label>Hasta inclusive<input class="form-input w-full" type="date" name="hasta" min={fecha>data.hoy?fecha:data.hoy} value={data.hasta} required/></label>
      </div>
      <p class="text-xs text-gray-600">Al terminar el período se habilitan la evaluación del equipo adulto y la encuesta individual.</p>
      <button class="btn-primary w-full" disabled={enviando}>{enviando?'Preparando…':bancos||criterio==='afinidad'?'Abrir votación':'Generar equipos'}</button>
    </form>
  {/if}
  {#if bancos && data.admin && data.disponibles.length}
    <details class="card" open={!data.divisiones.length}>
      <summary class="cursor-pointer font-semibold text-indigo-800">Vincular materias a un curso</summary>
      <form method="POST" action="?/division" class="mt-3 space-y-4">
        <label>Nombre del curso y división<input class="form-input w-full" name="nombre" maxlength="100" required placeholder="Ej. 2.º A · Turno mañana"/></label>
        <label>Matrícula de referencia<select class="form-input w-full" name="base" required bind:value={base}>
          {#each data.disponibles as c}<option value={c.id}>{c.nombre}</option>{/each}
        </select></label>
        <fieldset class="space-y-1"><legend class="text-sm font-semibold">Otras materias de la misma división</legend>
          {#each data.disponibles.filter(c=>c.id!==base) as c (c.id)}
            <label class="py-1"><input type="checkbox" name="materias" value={c.id}/> {c.nombre}</label>
          {/each}
        </fieldset>
        <p class="text-xs text-gray-600">Incluí solo materias con el mismo padrón. Una materia puede pertenecer a una sola división. El curso de referencia ya queda incluido.</p>
        <button class="btn-primary">Guardar curso y materias</button>
      </form>
    </details>
  {/if}
</section>
<style>
  label{display:block;font-size:.9rem;font-weight:600;color:#374151}
  input:not([type=radio],[type=checkbox]),select{display:block;margin-top:.35rem;font-weight:400;min-height:2.8rem}
  input[type=radio],input[type=checkbox]{accent-color:#4f46e5;vertical-align:middle;height:1.15rem;width:1.15rem}
</style>
