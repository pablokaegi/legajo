<script lang="ts">
  import { NIVELES, RUTAS, elegirRuta, type Nivel, type Ruta } from '$lib/gabinete/rutas.js';
  import { FUENTES } from '$lib/gabinete/evidencia.js';

  let { inicio = 'asistencia', nivel, aplicar }: {
    inicio?: string; nivel?: Nivel; aplicar?: (ruta: Ruta) => void;
  } = $props();
  let eleccion = $state<string | null>(null);
  const ruta = $derived(elegirRuta(eleccion ?? inicio, nivel));
  const opciones = $derived(RUTAS.filter(r => r.nivel === ruta.nivel));
  let fuentesAbiertas = $state(false);
</script>

<div class="hoja">
  <div class="selector print:hidden">
    {#if !nivel}
      <div class="niveles" role="group" aria-label="Intensidad del apoyo">
        {#each [1,2,3] as n}
          <button type="button" aria-pressed={ruta.nivel === n} onclick={() => {
            if (ruta.nivel !== n) eleccion = elegirRuta(null,n as Nivel).id;
          }}>
            <span>Nivel {n}</span> {NIVELES[n as Nivel]}
          </button>
        {/each}
      </div>
    {:else}
      <p class="text-sm font-semibold">Nivel {nivel} · {NIVELES[nivel]}</p>
    {/if}
    <label for="motivo-guia">¿Qué observó el equipo?</label>
    <select class="form-input" id="motivo-guia" value={nivel && !eleccion ? '' : ruta.id} onchange={e => eleccion = e.currentTarget.value}>
      {#if nivel}<option value="" disabled>Elegí una situación observada</option>{/if}
      {#each opciones as r (r.id)}
        <option value={r.id}>{r.motivo}</option>
      {/each}
    </select>
    <p class="aclaracion">El nivel orienta la consulta. Confirmá la situación con el estudiante antes de elegir un apoyo. Los pasos y las metas son propuestas locales.</p>
  </div>

  {#if !nivel || eleccion}
  <article aria-labelledby="nombre-ruta">
    <header aria-live="polite">
      <p class="ceja">Nivel {ruta.nivel} · Apoyo {NIVELES[ruta.nivel].toLowerCase()}</p>
      <h3 id="nombre-ruta">{ruta.estrategia}</h3>
      <p>{ruta.responsable}</p>
    </header>

    <div class="pasos">
      <section><h4><span>1</span> Confirmar la barrera</h4><p>{ruta.comprobar}</p></section>
      <section><h4><span>2</span> Probar en la escuela</h4>
        <ol>{#each ruta.acciones as accion}<li>{accion}</li>{/each}</ol>
      </section>
      <section><h4><span>3</span> Medir el cambio</h4>
        <p>{ruta.indicador}</p>
        <p class="ejemplo"><b>Ejemplo de meta local</b> {ruta.ejemplo}</p>
      </section>
      <section><h4><span>4</span> Revisar con el estudiante</h4><p>{ruta.revisar}</p></section>
    </div>
    <aside><b>Cuándo tener especial cuidado</b>{ruta.cautela}</aside>
    <section class="evidencia">
      <h4>Qué respalda la investigación</h4>
      <p>{ruta.respaldo}</p>
      <details bind:open={fuentesAbiertas}>
        <summary>Consultar fuentes ({ruta.fuentes.length})</summary>
        {#each ruta.fuentes as id (id)}
          {@const f = FUENTES[id]}
          <a class="fuente" href={f.url} target="_blank" rel="noreferrer noopener" referrerpolicy="no-referrer">
            <small>{f.tipo}</small>
            <strong>{f.cita} ↗</strong>
            <span>{f.titulo}</span>
          </a>
        {/each}
      </details>
      <p class="solo-impresion">{ruta.fuentes.map(id => FUENTES[id].cita).join(' · ')}</p>
    </section>
    {#if aplicar}
      <div class="pie print:hidden">
        <button type="button" class="btn-primary" onclick={() => aplicar?.(ruta)}>Preparar borrador en Acuerdos</button>
        <p class="aclaracion">Revisá la propuesta y completá la meta antes de guardar. No cambia el nivel ni envía mensajes.</p>
      </div>
    {/if}
  </article>
  {/if}
</div>

<style>
  .hoja { color:#372939; font-size:.93rem; line-height:1.55; overflow-wrap:anywhere }
  .selector { padding:1rem; background:#f5eff6; border:1px solid #e8daea; border-radius:1rem 1rem 0 0 }
  .niveles { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.4rem; margin-bottom:1rem }
  .niveles button { background:white; border:1px solid #d7c2d7; color:#553456; border-radius:.65rem; padding:.6rem .1rem; font-size:.88rem; font-weight:650; line-height:1.35; cursor:pointer }
  .niveles span { display:block; font-size:.74rem; font-weight:450 }
  .niveles button[aria-pressed="true"] { background:#56315b; color:white; border-color:#56315b }
  label { display:block; font-weight:650; margin:.55rem 0 .3rem }
  select { background:white }
  button:focus-visible, a:focus-visible, summary:focus-visible { outline:3px solid #955390; outline-offset:3px }
  .aclaracion { color:#675569; font-size:.81rem; margin-top:.45rem }
  article { background:white; border:1px solid #e8daea; border-top:0; border-radius:0 0 1rem 1rem; padding:1.15rem }
  header { padding-bottom:1rem }
  h3 { font:normal 1.65rem/1.14 Georgia,serif; margin:.3rem 0 .45rem; color:#371f39 }
  header p { font-size:.88rem; color:#655169 }
  .ceja { text-transform:uppercase; font-size:.7rem; color:#734675; font-weight:700; letter-spacing:.09em }
  .pasos { display:grid; gap:1rem }
  section { border-top:1px solid #ece5ec; padding-top:.9rem }
  h4 { font-size:1rem; font-weight:680; color:#49274b; display:flex; align-items:center; gap:.55rem; line-height:1.25; margin-bottom:.5rem }
  h4 span { display:inline-grid; place-items:center; min-width:1.65rem; height:1.65rem; border-radius:50%; color:#683268; background:#f2e5f1; font-size:.83rem }
  ol { list-style:lower-alpha; margin-left:1.35rem }
  li+li { margin-top:.45rem }
  .ejemplo { margin-top:.65rem; padding:.8rem; border-radius:.6rem; background:#f6f0f7 }
  b { display:block; font-size:.83rem; margin-bottom:.15rem }
  aside { margin:1rem 0; padding:.75rem .9rem; border-left:3px solid #c99652; background:#fff9ed; color:#6b431b; font-size:.89rem }
  .evidencia { font-size:.88rem }
  summary { padding:.7rem 0; cursor:pointer; color:#67396b; font-weight:650 }
  .fuente { display:grid; gap:.15rem; padding:.75rem 0; border-top:1px solid #e9dcea }
  .fuente strong { color:#653669; text-decoration:underline; text-underline-offset:.2em }
  .fuente small { font-size:.76rem; color:#675569 }
  .pie { margin-top:.6rem }
  .solo-impresion { display:none }
  @media (max-width:410px) { .niveles button { font-size:.74rem } .selector,article { padding:.7rem } }
  @media print {
    .selector, details { display:none }
    .solo-impresion { display:block; font-size:8pt; margin-top:.4rem }
    article { padding:0; border:0 }
    .hoja, .evidencia { font-size:10pt }
    .pasos { gap:.38rem }
    section, aside { break-inside:avoid; padding-top:.4rem }
  }
</style>
