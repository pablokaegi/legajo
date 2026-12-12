<script lang="ts">
  import { enhance } from '$app/forms';
  import { onDestroy } from 'svelte';
  import type { SubmitFunction } from '@sveltejs/kit';
  import type { Sprint } from '$lib/aula/scrum.js';

  let { vista, sprint, alumnos, editable, campos, hoy }: {
    vista: 'daily' | 'retro';
    sprint: Sprint;
    alumnos: { id: number; nombre: string }[];
    editable: boolean;
    campos: Record<string, string>;
    hoy: string;
  } = $props();

  const fecha = (dia: string) => dia.split('-').reverse().join('/');
  const nombre = (id: number) => alumnos.find(a => a.id === id)?.nombre ?? 'Integrante fuera del equipo actual';
  const reuniones = $derived([...sprint.dailies].sort((a,b) => b.fecha.localeCompare(a.fecha)));
  const actual = $derived(reuniones.find(d => d.fecha === hoy));
  const anterior = $derived(reuniones.find(d => d.fecha < hoy));
  const puedeAnotar = $derived(editable && !sprint.cierre && alumnos.length > 0);

  // Primero quienes todavía no tuvieron voz. Después, quien lleva más tiempo sin ser vocero.
  const turno = $derived.by(() => {
    const ultima = (id: number) => reuniones.find(d => d.vocero === id)?.fecha ?? '';
    return [...alumnos].sort((a,b) => ultima(a.id).localeCompare(ultima(b.id)))[0];
  });
  const vocero = $derived(alumnos.find(a => a.id === actual?.vocero) ?? turno);
  const hechas = $derived(sprint.tareas.filter(t => t.estado === 'hecha'));
  const faltan = $derived(sprint.tareas.filter(t => t.estado === 'hacer' || t.estado === 'curso'));
  const backlog = $derived(sprint.tareas.filter(t => t.estado === 'pendiente'));
  const comprometidas = $derived(hechas.length + faltan.length);

  let enviando = $state(false);
  let confirmar = $state(false);
  const guardar: SubmitFunction = ({ cancel }) => {
    if (enviando || !editable || sprint.cierre || (vista === 'retro' && !confirmar)) return cancel();
    enviando = true;
    return async ({ result, update }) => {
      try {
        await update({ reset: result.type === 'success' });
      } finally {
        enviando = false;
      }
    };
  };

  const duracion = 180;
  let restante = $state(duracion);
  let enMarcha = $state(false);
  let intervalo: ReturnType<typeof setInterval> | undefined;
  const reloj = $derived(String(Math.floor(restante / 60)).padStart(2, '0') + ':' + String(restante % 60).padStart(2, '0'));

  function pausar() {
    clearInterval(intervalo);
    enMarcha = false;
  }
  function reiniciar() {
    pausar();
    restante = duracion;
  }
  function iniciar() {
    if (enMarcha) return;
    if (!restante) reiniciar();
    enMarcha = true;
    const fin = Date.now() + restante * 1000;
    intervalo = setInterval(() => {
      restante = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
      if (!restante) pausar();
    }, 250);
  }
  onDestroy(() => clearInterval(intervalo));
</script>

{#snippet controles()}
  {#each Object.entries(campos) as [k,v]}
    <input type="hidden" name={k} value={v}/>
  {/each}
{/snippet}

<div class="rituales">
  {#if vista === 'daily'}
    {#if puedeAnotar}
      <section>
        <div class="encabezado">
          <div>
            <h2>Daily · {fecha(hoy)}</h2>
            <p>Que cada integrante cuente su avance. El vocero resume lo que acuerdan para esta clase.</p>
          </div>
          <div class="reloj">
            <span role="timer" aria-label="Tiempo restante">{reloj}</span>
            <button type="button" class="secundario" onclick={enMarcha ? pausar : iniciar}>
              {enMarcha ? 'Pausar' : restante > 0 && restante < duracion ? 'Seguir' : 'Iniciar 3 min'}
            </button>
            {#if enMarcha || restante !== duracion}
              <button type="button" class="secundario" onclick={reiniciar}>Reiniciar</button>
            {/if}
          </div>
        </div>
        <div role="status">{#if restante === 0}Se cumplieron los tres minutos. Acuerden el próximo paso.{/if}</div>
        {#if anterior}
          <div class="recordatorio">
            <b>Acuerdo del {fecha(anterior.fecha)}</b>
            <p>{anterior.proximo}</p>
            {#if anterior.bloqueo}<p><strong>Para retomar</strong> · {anterior.bloqueo}</p>{/if}
          </div>
        {/if}
        <form method="POST" action="?/guardar" use:enhance={guardar}>
          {@render controles()}
          <input type="hidden" name="operacion" value="daily"/>
          <label>Vocero de hoy
            <select name="vocero" required>
              {#each alumnos as alumno}
                <option value={alumno.id} selected={alumno.id === vocero?.id}>{alumno.nombre}</option>
              {/each}
            </select>
          </label>
          {#if actual}
            <p>Ya hay una reunión de hoy. Si guardás, se actualizará este mismo registro.</p>
          {:else if anterior && turno}
            <p>Para rotar la palabra, hoy sugerimos a {turno.nombre}.</p>
          {/if}
          <div class="preguntas">
            <label>¿Qué logramos?
              <textarea rows="3" required maxlength="400" name="logro" value={actual?.logro ?? ''}
                placeholder="Medimos cuánta agua absorbe cada suelo."></textarea>
            </label>
            <label>¿Qué haremos en esta clase?
              <textarea rows="3" required maxlength="400" name="proximo" value={actual?.proximo ?? ''}
                placeholder="Comparar los resultados en un gráfico."></textarea>
            </label>
            <label>¿Qué nos frena? <span>(opcional)</span>
              <textarea rows="3" maxlength="400" name="bloqueo" value={actual?.bloqueo ?? ''}
                placeholder="Necesitamos revisar las unidades con la profe."></textarea>
            </label>
          </div>
          <button disabled={enviando}>{enviando ? 'Guardando…' : actual ? 'Actualizar daily' : 'Guardar daily'}</button>
        </form>
      </section>
    {/if}
    <section>
      <h2>Historial de reuniones · {reuniones.length}</h2>
      {#each reuniones as d (d.fecha)}
        <details open={!puedeAnotar && d === reuniones[0]}>
          <summary><time datetime={d.fecha}>{fecha(d.fecha)}</time> · {nombre(d.vocero)}
            {#if d.bloqueo}<span class="aviso">Con obstáculo</span>{/if}
          </summary>
          <dl>
            <dt>Avance</dt><dd>{d.logro}</dd>
            <dt>Próximo paso</dt><dd>{d.proximo}</dd>
            {#if d.bloqueo}<dt>Obstáculo</dt><dd>{d.bloqueo}</dd>{/if}
          </dl>
        </details>
      {:else}
        <p>Todavía no hay reuniones registradas para este sprint.</p>
      {/each}
    </section>
  {:else}
    <section>
      <h2>Revisión del sprint {sprint.numero}</h2>
      <p>Comparen lo que hicieron con el criterio que acordaron al empezar.</p>
      <div class="recordatorio">
        <b>¿Cuándo lo damos por terminado?</b>
        <p>{sprint.listo}</p>
      </div>
      <div class="balance">
        <div>
          <h3>Completadas · {hechas.length} de {comprometidas}</h3>
          {#each hechas as tarea}
            <article>
              <strong>{tarea.titulo}</strong>
              <p>{tarea.evidencia}</p>
            </article>
          {:else}
            <p>{comprometidas ? 'Todavía no hay tareas terminadas.' : 'El equipo no seleccionó tareas para este sprint.'}</p>
          {/each}
        </div>
        <div>
          <h3>Sin terminar · {faltan.length}</h3>
          {#each faltan as tarea}
            <article>
              <strong>{tarea.titulo}</strong>
              <p>{tarea.estado === 'curso' ? 'En curso' : 'Por hacer'}{tarea.responsable ? ' · ' + nombre(tarea.responsable) : ''}</p>
            </article>
          {:else}
            <p>No quedan tareas en curso ni por hacer.</p>
          {/each}
          {#if backlog.length}
            <details>
              <summary>Fuera del sprint · {backlog.length}</summary>
              <ul>{#each backlog as tarea}<li>{tarea.titulo}</li>{/each}</ul>
            </details>
          {/if}
        </div>
      </div>
    </section>
    {#if sprint.cierre}
      <section>
        <h2>Retrospectiva · {fecha(sprint.cierre.fecha)}</h2>
        <dl>
          <dt>Qué mostramos y qué aprendimos</dt><dd>{sprint.cierre.producto}</dd>
          <dt>Qué queremos mantener</dt><dd>{sprint.cierre.mantener}</dd>
          <dt>Qué vamos a cambiar</dt><dd>{sprint.cierre.mejorar}</dd>
        </dl>
      </section>
    {:else if editable}
      <section>
        <h2>Retrospectiva del equipo</h2>
        <p>Escuchen a cada integrante. Acuerden una mejora concreta para probar en la próxima clase.</p>
        <form method="POST" action="?/guardar" use:enhance={guardar}>
          {@render controles()}
          <input type="hidden" name="operacion" value="cerrar"/>
          <label>¿Qué mostramos y qué aprendimos?
            <textarea name="producto" required rows="2" maxlength="400"
              placeholder="Mostramos el gráfico y explicamos por qué cambió la absorción."></textarea>
          </label>
          <div class="balance">
            <label>¿Qué queremos mantener?
              <textarea name="mantener" required rows="3" maxlength="400"
                placeholder="Comparar las mediciones de a dos."></textarea>
            </label>
            <label>¿Qué vamos a cambiar?
              <textarea name="mejorar" required rows="3" maxlength="400"
                placeholder="Rotar quién mide y quién registra los datos."></textarea>
            </label>
          </div>
          <p>Al cerrar, se conservarán el tablero y las reuniones en modo lectura.
            {#if faltan.length || backlog.length}
              Si inician otro sprint, las tareas sin terminar y las que quedaron afuera pasarán a la lista de pendientes (backlog).
            {/if}
          </p>
          <label class="confirmar"><input type="checkbox" required bind:checked={confirmar}/> Revisamos el trabajo y queremos cerrar este sprint.</label>
          <button disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar y cerrar sprint'}</button>
        </form>
      </section>
    {/if}
  {/if}
</div>

<style>
  .rituales{display:grid;gap:1rem;min-width:0;color:#40213e;overflow-wrap:anywhere}
  section{display:grid;gap:.85rem;min-width:0;padding:clamp(.9rem,2vw,1.35rem);border-radius:1rem;border:1px solid #e8dce6;background:white}
  .encabezado,.reloj{display:flex;align-items:center;flex-wrap:wrap;gap:.65rem}
  .encabezado{justify-content:space-between}
  .encabezado>div:first-child{flex:1 1 17rem}
  h2,h3,dt{font-weight:700}
  h2{font-size:1.1rem}
  h3{margin-bottom:.5rem}
  p,dd,li{color:#554e56;font-size:.93rem;white-space:pre-wrap}
  form{display:grid;gap:.85rem;min-width:0}
  .preguntas,.balance{display:grid;gap:1rem;min-width:0}
  label{display:block;font-size:.95rem;font-weight:600;min-width:0}
  label span{font-weight:400;color:#665767}
  select,textarea{display:block;width:100%;font-weight:400;font-size:1rem;background:#fff;border:1px solid #cbb9c8;border-radius:.65rem;padding:.65rem;margin-top:.35rem;color:#312633}
  textarea{resize:vertical}
  select{max-width:25rem}
  button,summary,.confirmar{cursor:pointer;min-height:2.8rem;font-size:.94rem;font-weight:600}
  button{justify-self:start;border-radius:.65rem;background:#4b294a;color:white;padding:.6rem 1rem}
  button:disabled{opacity:.65;cursor:wait}
  .secundario{background:white;color:#40213e;border:1px solid #cebcca;padding:.5rem .8rem}
  button:hover:not(:disabled){background:#653c63;color:white}
  .reloj [role=timer]{font-size:1.6rem;font-weight:700;font-variant-numeric:tabular-nums}
  [role=status]:empty{display:none}
  .recordatorio{background:#fbf6fa;border-left:3px solid #805573;border-radius:.2rem .65rem .65rem .2rem;padding:.8rem 1rem;font-size:.92rem}
  .recordatorio p,.encabezado p{margin-top:.25rem}
  details,article{border-top:1px solid #ebdfea}
  summary,article{padding:.7rem 0}
  .aviso{display:inline-block;color:#82451e;background:#fef1df;border-radius:.5rem;padding:.2rem .45rem;font-size:.78rem}
  dt{font-size:.92rem}
  dd{margin-bottom:.6rem}
  ul{padding-left:1.15rem;list-style:disc}
  .confirmar{display:flex;align-items:center;gap:.6rem}
  .confirmar input{width:1.25rem;height:1.25rem;accent-color:#805573;flex-shrink:0}
  @media(min-width:680px){.balance{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(min-width:880px){.preguntas{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media(max-width:500px){form button{width:100%}}
</style>
