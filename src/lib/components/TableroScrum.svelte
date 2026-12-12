<script lang="ts">
  import { enhance } from '$app/forms';
  import { tick } from 'svelte';
  import type { SubmitFunction } from '@sveltejs/kit';
  import type { EstadoTarea, Tarea } from '$lib/aula/scrum.js';
  import Icono from './IconoLegajo.svelte';

  let { tareas, alumnos, editable, campos }: {
    tareas: Tarea[];
    alumnos: { id: number; nombre: string }[];
    editable: boolean;
    campos: Record<string, string>;
  } = $props();

  const columnas: { estado: EstadoTarea; nombre: string; ayuda: string }[] = [
    { estado: 'pendiente', nombre: 'Backlog', ayuda: 'Ideas y tareas para más adelante.' },
    { estado: 'hacer', nombre: 'Por hacer', ayuda: 'Tareas elegidas para este sprint.' },
    { estado: 'curso', nombre: 'En curso', ayuda: 'Tareas que el equipo ya empezó.' },
    { estado: 'hecha', nombre: 'Hechas', ayuda: 'Trabajos terminados con su evidencia.' }
  ];
  const paso: Record<EstadoTarea, { texto: string; destino: EstadoTarea }> = {
    pendiente: { texto: 'Sumar al sprint', destino: 'hacer' },
    hacer: { texto: 'Empezar', destino: 'curso' },
    curso: { texto: 'Terminar', destino: 'hecha' },
    hecha: { texto: 'Reabrir', destino: 'curso' }
  };
  const listas = $derived(columnas.map(c => ({ ...c, filas: tareas.filter(t => t.estado === c.estado) })));
  const delSprint = $derived(tareas.filter(t => t.estado !== 'pendiente').length);
  const terminadas = $derived(tareas.filter(t => t.estado === 'hecha').length);
  const personas = $derived(new Map(alumnos.map(a => [a.id, a.nombre])));
  const limite = $derived(tareas.length >= 200);
  let dialogo = $state<HTMLDialogElement>();
  let id = $state<number | null>(null);
  let titulo = $state('');
  let estado = $state<EstadoTarea>('hacer');
  let responsable = $state('');
  let evidencia = $state('');
  let contexto = $state<Record<string, string>>({});
  let guardando = $state<number | null>(null);
  let problema = $state('');
  const ocupado = $derived(guardando !== null);
  const requierePersona = $derived(estado === 'hecha' || estado === 'curso');
  const puedeGuardar = $derived(editable && !ocupado && !!titulo.trim() &&
    (!requierePersona || personas.has(Number(responsable))) &&
    (estado !== 'hecha' || !!evidencia.trim()));

  // Una tarea del backlog no cuenta en el compromiso actual hasta que se suma al sprint.
  // El formulario de edición conserva el equipo y la revisión que se abrieron.
  async function editar(tarea?: Tarea, destino?: EstadoTarea) {
    if (!editable || ocupado || (!tarea && limite)) return;
    id = tarea?.id ?? null;
    titulo = tarea?.titulo ?? '';
    responsable = tarea?.responsable && personas.has(tarea.responsable) ? String(tarea.responsable) : '';
    estado = destino ?? tarea?.estado ?? 'hacer';
    evidencia = tarea?.evidencia ?? '';
    contexto = { ...campos };
    problema = '';
    await tick();
    if (!dialogo) return;
    dialogo.showModal();
    const campo = requierePersona && !responsable ? 'responsable'
      : estado === 'hecha' && !evidencia.trim() ? 'evidencia' : 'titulo';
    dialogo.querySelector<HTMLElement>('[name="' + campo + '"]')?.focus();
  }

  function requiereEdicion(tarea: Tarea, destino: EstadoTarea) {
    return destino === 'hecha' || (destino === 'curso' &&
      (tarea.responsable === null || !personas.has(tarea.responsable)));
  }

  const enviar: SubmitFunction = ({ cancel, formData }) => {
    const edicion = formData.get('operacion') === 'tarea';
    if (!editable || ocupado || (edicion && !puedeGuardar)) return cancel();
    guardando = Number(formData.get('id'));
    problema = '';
    return async ({ result, update }) => {
      try {
        if (result.type === 'failure') {
          const mensaje = result.data?.error;
          problema = typeof mensaje === 'string' ? mensaje : 'No se guardó la tarea. Revisá los datos.';
        }
        if (result.type === 'success' && edicion) dialogo?.close();
        await update({ reset: false });
      } finally {
        guardando = null;
      }
    };
  };
</script>

{#snippet ocultos(datos: Record<string, string>)}
  {#each Object.entries(datos) as [k, v]}
    <input type="hidden" name={k} value={v} />
  {/each}
{/snippet}

<section class="tablero" aria-label="Tablero de tareas del equipo">
  <div class="cabecera">
    <div class="avance">
      <h2>Tareas del sprint</h2>
      {#if delSprint}
        <p>{terminadas} de {delSprint} terminadas</p>
        <progress aria-label="Tareas terminadas en este sprint" value={terminadas} max={delSprint}></progress>
      {:else}
        <p>El sprint todavía no tiene tareas.</p>
      {/if}
    </div>
    {#if editable && !limite}
      <button class="principal" type="button" disabled={ocupado} onclick={() => editar()}>
        <span aria-hidden="true">＋</span> Nueva tarea
      </button>
    {/if}
  </div>
  {#if editable && limite}
    <p>Este sprint ya tiene 200 tareas. Podés actualizar las que están en el tablero.</p>
  {/if}
  {#if problema}<p class="aviso" role="alert">{problema}</p>{/if}
  <div class="columnas" aria-busy={ocupado}>
    {#each listas as columna (columna.estado)}
      <section class="columna {columna.estado}" aria-label={columna.nombre}>
        <div class="titulo">
          <h3>{columna.nombre}</h3>
          <span>{columna.filas.length}</span>
        </div>
        {#if columna.estado === 'pendiente'}
          <p class="ayuda">Quedan fuera de este sprint hasta que las sumes.</p>
        {/if}
        {#each columna.filas as t (t.id)}
          {@const siguiente = paso[t.estado]}
          {@const nombre = t.responsable === null ? '' : personas.get(t.responsable)}
          <article>
            <div class="fila">
              <h4>{t.titulo}</h4>
              {#if editable}
                <button type="button" class="editar" aria-label={'Editar tarea ' + t.titulo} title="Editar tarea"
                  disabled={ocupado} onclick={() => editar(t)}>
                  <Icono nombre="agregar" size={18} />
                </button>
              {/if}
            </div>
            <p class="persona">
              <Icono nombre="grupos" size={16} />
              {nombre || (t.responsable === null ? 'Sin asignar' : 'Revisar responsable')}
            </p>
            {#if t.evidencia}
              <p class="evidencia"><strong>Evidencia</strong>{t.evidencia}</p>
            {/if}
            {#if editable}
              {#snippet control()}
                {#if guardando === t.id}Guardando…
                {:else}
                  {siguiente.texto}
                  {#if t.estado !== 'hecha'}<Icono nombre={t.estado === 'curso' ? 'listo' : 'flecha'} size={16} />{/if}
                {/if}
              {/snippet}
              {#if requiereEdicion(t, siguiente.destino)}
                <button type="button" class="mover" disabled={ocupado}
                  aria-label={siguiente.texto + ' · ' + t.titulo}
                  onclick={() => editar(t, siguiente.destino)}>{@render control()}</button>
              {:else}
                <form method="POST" action="?/guardar" use:enhance={enviar}>
                  {@render ocultos(campos)}
                  <input type="hidden" name="operacion" value="mover" />
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="estado" value={siguiente.destino} />
                  <button type="submit" class="mover" disabled={ocupado}
                    aria-label={siguiente.texto + ' · ' + t.titulo}>{@render control()}</button>
                </form>
              {/if}
            {/if}
          </article>
        {:else}
          {#if columna.estado !== 'pendiente'}<p class="ayuda">{columna.ayuda}</p>{/if}
        {/each}
        {#if editable && !limite && columna.estado === 'pendiente'}
          <button type="button" class="idea" disabled={ocupado} onclick={() => editar(undefined, 'pendiente')}>
            <span aria-hidden="true">＋</span> Agregar al backlog
          </button>
        {/if}
      </section>
    {/each}
  </div>

  {#if editable}
    <dialog bind:this={dialogo} aria-label={id ? 'Editar tarea' : 'Nueva tarea'}
      oncancel={e => { if (ocupado) e.preventDefault(); }}>
      <form method="POST" action="?/guardar" use:enhance={enviar}>
        {@render ocultos(contexto)}
        <input type="hidden" name="operacion" value="tarea" />
        <input type="hidden" name="id" value={id ?? ''} />
        <h2>{id ? estado === 'hecha' ? 'Tarea terminada' : 'Editar tarea' : 'Nueva tarea'}</h2>
        <label>¿Qué hay que hacer?
          <input name="titulo" bind:value={titulo} maxlength="120" required placeholder="Ej. Comparar los resultados del experimento" />
        </label>
        <label>Estado
          <select name="estado" bind:value={estado}>
            {#each columnas as c}
              <option value={c.estado}>{c.estado === 'pendiente' ? 'Backlog · Para más adelante' : c.nombre}</option>
            {/each}
          </select>
        </label>
        <label>Responsable{requierePersona ? ' · Obligatorio' : ''}
          <select name="responsable" bind:value={responsable} required={requierePersona}>
            <option value="">{requierePersona ? 'Elegí un integrante' : 'Sin asignar'}</option>
            {#each alumnos as a (a.id)}
              <option value={String(a.id)}>{a.nombre}</option>
            {/each}
          </select>
        </label>
        <label>Evidencia{estado === 'hecha' ? ' · Obligatoria' : ' (opcional)'}
          <textarea name="evidencia" bind:value={evidencia} maxlength="300" rows="3" required={estado === 'hecha'}
            placeholder="¿Qué produjo el equipo y dónde se puede revisar?"></textarea>
        </label>
        {#if problema}<p class="aviso" role="alert">{problema}</p>{/if}
        <div class="acciones">
          <button type="button" disabled={ocupado} onclick={() => dialogo?.close()}>Cancelar</button>
          <button type="submit" class="principal" disabled={!puedeGuardar}>
            {ocupado ? 'Guardando…' : estado === 'hecha' ? 'Guardar como hecha' : 'Guardar tarea'}
          </button>
        </div>
      </form>
    </dialog>
  {/if}
</section>

<style>
  .tablero {
    --uva: #40213e;
    --malva: #805573;
    --borde: #e4d9e2;
    --gris: #665a67;
    container-type: inline-size;
    color: var(--uva);
    overflow-wrap: anywhere;
  }
  .cabecera, .fila, .titulo, .acciones, .avance, .persona, button {
    display: flex;
    align-items: center;
    gap: .55rem;
  }
  .cabecera, .fila, .titulo { justify-content: space-between }
  .cabecera { flex-wrap: wrap; margin-bottom: 1rem }
  .avance { flex-wrap: wrap; gap: .25rem .8rem; min-width: 0 }
  h2, h3, h4, strong { font-weight: 700 }
  h2 { font-size: 1.1rem }
  .avance p, .ayuda, .persona { color: var(--gris); font-size: .85rem }
  progress { width: 100%; height: .4rem; border: 0; border-radius: 1rem; overflow: hidden; accent-color: var(--malva) }
  progress::-webkit-progress-bar { background: #eee6ee }
  progress::-webkit-progress-value { background: var(--malva) }
  button {
    justify-content: center;
    min-height: 44px;
    padding: .55rem .85rem;
    border-radius: .65rem;
    font-size: .875rem;
    font-weight: 650;
    cursor: pointer;
    touch-action: manipulation;
  }
  button:disabled { opacity: .55; cursor: default }
  button:not(:disabled):hover { box-shadow: inset 0 0 0 2px #b397af }
  button.principal { background: var(--uva); color: white }
  .columnas, .columna, article, dialog form, label { display: grid; grid-template-columns: minmax(0, 1fr); gap: .65rem }
  .columna {
    align-content: start;
    background: #f8f6f8;
    border-radius: .9rem;
    border: 1px solid var(--borde);
    border-top: 4px solid var(--acento);
    padding: .75rem;
  }
  .pendiente { --acento: #ab93a4 }
  .hacer { --acento: #875780 }
  .curso { --acento: #54284e; background: #f7eff7 }
  .hecha { --acento: #426659; background: #f3f8f6 }
  .titulo span { background: white; border: 1px solid var(--borde); border-radius: .55rem; padding: .1rem .55rem; font-size: .8rem; font-weight: 700 }
  article { padding: .75rem; border: 1px solid var(--borde); border-radius: .75rem; background: white; break-inside: avoid }
  .fila { align-items: start }
  h4 { line-height: 1.4; font-size: .95rem }
  .editar { color: var(--malva); width: 44px; flex-shrink: 0; margin: -.55rem -.55rem -.4rem 0; padding: .5rem }
  .persona { gap: .4rem }
  .evidencia { font-size: .85rem; color: var(--gris); white-space: pre-wrap }
  .evidencia strong { display: block; color: var(--uva); font-size: .8rem }
  .mover { background: #f3ebf2; width: 100% }
  .curso .mover { color: white; background: var(--malva) }
  .hecha .mover { color: #355646; background: #edf4ef }
  .idea { border: 1px dashed #b397af }
  .aviso { padding: .75rem; margin-bottom: .6rem; background: #fff4ed; color: #872f1c; border-radius: .65rem }
  dialog {
    margin: auto;
    width: min(29rem, calc(100vw - 2rem));
    max-height: 90dvh;
    border-radius: 1rem;
    background: white;
    color: var(--uva);
    padding: 1.25rem;
    overscroll-behavior: contain;
  }
  dialog::backdrop { background: #21102188 }
  dialog form { gap: .9rem }
  label { gap: .32rem; font-size: .9rem; font-weight: 650 }
  input, textarea, select {
    width: 100%;
    min-height: 44px;
    min-width: 0;
    font-size: 1rem;
    padding: .6rem .7rem;
    border: 1px solid #c7aec3;
    border-radius: .6rem;
    font-weight: 400;
  }
  .acciones { justify-content: end; flex-wrap: wrap }
  @container (min-width: 32rem) {
    .columnas { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  }
  @container (min-width: 52rem) {
    .columnas { grid-template-columns: repeat(4, minmax(0, 1fr)) }
  }
  @container (max-width: 25rem) {
    .cabecera button { width: 100% }
    .acciones button { flex: 1 1 auto; padding-inline: .5rem }
  }
  @media print {
    button, dialog, .aviso { display: none }
    .columnas { grid-template-columns: repeat(2, minmax(0, 1fr)) }
  }
</style>
