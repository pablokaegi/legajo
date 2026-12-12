<script lang="ts">
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import { beforeNavigate } from '$app/navigation';
  import { navigating } from '$app/state';
  import type { SubmitFunction } from '@sveltejs/kit';
  import type { PageProps } from './$types';
  import type { Plan } from '$lib/aula/procedimental.js';
  import PlanillaClase from '$lib/components/PlanillaClase.svelte';

  let { data, form }: PageProps = $props();
  const curso = $derived('/cursos/' + data.curso.id);
  const ruta = $derived(curso + '/clase');
  const clave = $derived([curso, data.fecha, data.bloque, data.revision, data.inicial.join(',')].join(':'));
  const dia = (fecha: string) => fecha.split('-').reverse().join('/');
  let fecha = $derived(data.fecha);
  let bloque = $derived(data.bloque);
  const cambio = $derived(fecha !== data.fecha || bloque !== data.bloque);
  let ocupado = $state(false);
  let redirigiendo = false;
  let fallo = $derived(form?.mensaje ?? '');
  let aviso = $state<HTMLDivElement>();
  let registro: HTMLFormElement;
  let carga: HTMLInputElement;

  beforeNavigate(({ cancel }) => {
    if (ocupado && !redirigiendo) cancel();
  });

  function enviar(plan: Plan) {
    if (ocupado || cambio || navigating.to) return;
    // requestSubmit recoge el contenido del formulario en el mismo evento.
    carga.value = JSON.stringify(plan);
    registro.requestSubmit();
  }

  const guardar: SubmitFunction = ({ formData, cancel }) => {
    if (ocupado || cambio || navigating.to || !formData.get('plan') ||
        formData.get('fecha') !== data.fecha || formData.get('bloque') !== String(data.bloque) ||
        formData.get('revision') !== String(data.revision)) {
      cancel();
      return;
    }
    ocupado = true;
    fallo = '';
    carga.value = '';
    return async ({ result, update }) => {
      try {
        if (result.type === 'error') {
          fallo = 'No pudimos confirmar el guardado. Revisá la conexión y la clase antes de volver a intentarlo.';
        } else {
          redirigiendo = result.type === 'redirect';
          await update({ reset: false });
        }
      } catch {
        fallo = 'No pudimos actualizar la pantalla. Comprobá si se guardó la clase antes de volver a enviarla.';
      } finally {
        redirigiendo = false;
        ocupado = false;
      }
      await tick();
      if (fallo) aviso?.focus();
    };
  };
</script>

<svelte:head>
  <title>Planilla de clase · {data.curso.nombre} — Legajo</title>
</svelte:head>

<div class="pagina">
  <div class="enlaces">
    <a href={curso}>← Volver al curso</a>
    <a href="/agrupamientos/scrum?curso={data.curso.id}">Scrum en el aula</a>
    <a href={curso + '/evaluaciones?anio=' + data.fecha.slice(0, 4)}>Orales y evaluaciones</a>
    <a href={curso + '/promedio?anio=' + data.fecha.slice(0, 4)}>Notas y promedio →</a>
  </div>
  <div>
    <p class="materia">{data.curso.nombre}</p>
    <h1>Planilla de clase</h1>
  </div>

  <div class="selector">
    <form method="GET" action={ruta}>
      <fieldset disabled={ocupado || !!navigating.to}>
        <label>Fecha
          <input type="date" name="fecha" max={data.hoy} required bind:value={fecha} />
        </label>
        <label>Bloque
          <select name="bloque" bind:value={bloque}>
            {#each [1, 2, 3, 4, 5, 6, 7, 8] as numero}
              <option value={numero}>{numero}</option>
            {/each}
          </select>
        </label>
        <button type="submit" class="abrir" disabled={!cambio}>Abrir clase</button>
      </fieldset>
    </form>
    {#if data.recientes.length}
      <nav aria-label="Clases recientes">
        <span>Recientes</span>
        {#each data.recientes as clase}
          {@const actual = data.fecha === clase.fecha && data.bloque === clase.bloque}
          {#if actual}
            <span aria-current="page">{dia(clase.fecha)} · B{clase.bloque}</span>
          {:else}
            <a href={ruta + '?fecha=' + clase.fecha + '&bloque=' + clase.bloque}>
              {dia(clase.fecha)} · B{clase.bloque}
            </a>
          {/if}
        {/each}
      </nav>
    {/if}
  </div>

  {#if fallo}
    <div class="mensaje error" role="alert" tabindex="-1" bind:this={aviso}>{fallo}</div>
  {:else if data.guardado && !ocupado && !cambio}
    <p class="mensaje exito" role="status">Clase guardada · {dia(data.fecha)} · Bloque {data.bloque}</p>
  {/if}
  {#if cambio}
    <div class="mensaje pendiente" role="status">
      <span>Seguís viendo el {dia(data.fecha)}, bloque {data.bloque}. Si abrís otra clase, perderás los cambios sin guardar.</span>
      <button type="button" onclick={() => { fecha = data.fecha; bloque = data.bloque; }}>Seguir editando esta clase</button>
    </div>
  {/if}

  <form method="POST" action={ruta} use:enhance={guardar} bind:this={registro} hidden>
    <input type="hidden" name="fecha" value={data.fecha} />
    <input type="hidden" name="bloque" value={data.bloque} />
    <input type="hidden" name="revision" value={data.revision} />
    <input type="hidden" name="plan" bind:this={carga} />
    <input type="hidden" name="confirmar" value="si" />
  </form>

  <div inert={cambio || !!navigating.to} aria-busy={ocupado}>
    {#key clave}
      <PlanillaClase alumnos={data.alumnos} curso={data.curso.nombre + ' · Bloque ' + data.bloque}
        fecha={data.fecha} inicial={data.inicial} existente={data.existente} {enviar} {ocupado} />
    {/key}
  </div>
</div>

<style>
  .pagina{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;color:#39253c;--uva:#4b2d50;--borde:#e4d7e3}
  .enlaces,nav,.pendiente{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem}
  .enlaces{justify-content:space-between}
  a,button,[aria-current]{display:inline-flex;min-height:44px;align-items:center;justify-content:center;font-weight:600;color:var(--uva);font-size:.9rem}
  a:hover,.pendiente button{text-decoration:underline;text-underline-offset:3px}
  .materia{font-size:.95rem;font-weight:600;color:#714873;overflow-wrap:anywhere}
  h1{font-weight:750;font-size:clamp(1.55rem,4vw,2rem);letter-spacing:-.025em;line-height:1.2}
  .selector{border:1px solid var(--borde);background:white;padding:1rem;border-radius:1rem}
  fieldset{display:grid;grid-template-columns:minmax(0,2fr) minmax(5rem,1fr) auto;align-items:end;gap:.75rem;min-width:0}
  label{display:grid;gap:.25rem;font-size:.85rem;font-weight:600;min-width:0}
  input,select,.abrir{font-size:1rem;min-height:46px;border-radius:.7rem;padding:.5rem .75rem;width:100%;min-width:0}
  input,select{font-weight:500;border:1px solid #c4a9c0}
  .abrir{background:var(--uva);color:white;padding-inline:1.25rem}
  button{cursor:pointer}
  button:disabled{opacity:.48;cursor:default}
  nav{border-top:1px solid var(--borde);margin-top:.85rem;padding-top:.75rem;color:#655168;font-size:.85rem}
  nav a,[aria-current]{border:1px solid var(--borde);font-size:.84rem;padding:.4rem .65rem;border-radius:.7rem}
  [aria-current]{background:#f5e9f3;border-color:#be9dbd}
  .mensaje{border-radius:.85rem;padding:.8rem 1rem;font-size:.9rem;scroll-margin-top:6rem}
  .exito{color:#11573e;background:#e4f7ed}
  .error{color:#842432;background:#ffebed}
  .pendiente{background:#fff3de;color:#784018;justify-content:space-between}
  [inert]{opacity:.55}
  @media(max-width:34rem){
    fieldset{grid-template-columns:minmax(0,2fr) minmax(5rem,1fr)}
    .abrir{grid-column:1/-1}
    .enlaces a{font-size:.82rem}
  }
</style>
