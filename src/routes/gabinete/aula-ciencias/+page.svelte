<script lang="ts">
  import { invalidateAll } from '$app/navigation';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  type Estudiante = PageProps['data']['estudiantes'][number];
  type Resultado = Estudiante['resultados'][number];
  let filtro = $state(0);
  let actualizando = $state(false);
  const elegido = $derived(data.estudiantes.find(e => e.id === filtro));
  const visibles = $derived(elegido ? [elegido] : data.estudiantes);
  async function actualizar(event: SubmitEvent) {
    event.preventDefault();
    actualizando = true;
    try {
      await invalidateAll();
      if (!elegido) filtro = 0;
    } finally {
      actualizando = false;
    }
  }
  const fecha = new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short', timeStyle: 'short', hour12: false, timeZone: 'America/Argentina/Cordoba'
  });
  const numero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
  const ofrecido = { si: 'Ofrecido', no: 'Sin ofrecer', pendiente: 'Oferta pendiente de confirmar' };
  const decision = { pendiente: 'Decisión pendiente', mantener: 'Mantener', ajustar: 'Ajustar', cerrar: 'Cerrar' };

  function iniciales(nombre: string) {
    return nombre.trim().split(/\s+/).slice(0, 2).map(p => p.charAt(0)).join('').toUpperCase();
  }

  function dia(revision: string | Date) {
    const iso = typeof revision === 'string' ? revision : revision.toISOString();
    return iso.slice(0, 10).split('-').reverse().join('/');
  }
</script>

<svelte:head><title>Seguimiento de Ciencias · Gabinete</title></svelte:head>

{#snippet tendencia(r: Resultado, comunes: boolean)}
  {#if r.actual && r.anterior}
    <span class="cambio" class:sube={r.cambio === 'Subió'} class:baja={r.cambio === 'Bajó'}>
      {numero.format(r.anterior.valor)} → {numero.format(r.actual.valor)}
      <small>{r.cambio}</small>
      {#if !comunes}<small>Intentos {r.anterior.intento} y {r.actual.intento}</small>{/if}
    </span>
  {:else}
    <span class="inicio">{r.cambio}</span>
  {/if}
{/snippet}

{#snippet criterio(nombre: string, puntos: number | null)}
  <div class="criterio">
    <span>{nombre}</span>
    {#if puntos !== null}
      <b>{puntos}/2</b>
    {:else}
      <span aria-label="Sin puntaje">—</span>
    {/if}
  </div>
{/snippet}

<div class="seguimiento">
  <header class="barra">
    <div>
      <h2>Seguimiento por objetivo</h2>
      <p>{data.titulo} · Práctica formativa con datos simulados</p>
    </div>
    <div class="controles">
      {#if data.estudiantes.length > 1}
        <select aria-label="Filtrar por estudiante" bind:value={filtro}>
          <option value={0}>Todo el curso ({data.estudiantes.length})</option>
          {#each data.estudiantes as e (e.id)}
            <option value={e.id}>{e.nombre}</option>
          {/each}
        </select>
      {/if}
      <form method="GET" onsubmit={actualizar}>
        <button type="submit" aria-label="Actualizar resultados" disabled={actualizando}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/></svg>
          {actualizando ? 'Consultando…' : 'Actualizar'}
        </button>
      </form>
    </div>
  </header>
  {#if !data.estudiantes.length}
    <p class="card">El padrón del curso no tiene estudiantes activos.</p>
  {:else}
    {#if data.errorOrales || data.errorFichas}
      <p role="status" class="aviso">
        {data.errorOrales ? 'Falta consultar las rúbricas del oral.' : ''}
        {data.errorFichas ? 'Falta consultar las fichas de apoyo.' : ''}
        Actualizá para volver a intentar.
      </p>
    {/if}
    <div class="grilla" class:individual={!!elegido} aria-busy={actualizando}>
      {#each visibles as e (e.id)}
        {@const ultimo = e.intentos[0]}
        {@const puntos = e.oral.puntos}
        {@const comunes = !!e.logros?.anterior}
        <article aria-labelledby={'alumno-' + e.id}>
          <header class="persona">
            <span class="avatar" aria-hidden="true">{iniciales(e.nombre)}</span>
            <div>
              <h3 id={'alumno-' + e.id}>{e.nombre}</h3>
              <p>
                {#if e.errorLectura}
                  Moodle pendiente de lectura
                {:else if ultimo}
                  Intento {ultimo.numero} · {ultimo.estado}
                  {#if ultimo.fecha} · {fecha.format(ultimo.fecha * 1000)}{/if}
                {:else}
                  Sin intento en Moodle
                {/if}
              </p>
            </div>
            <div class="nota">
              <span>Oral</span>
              {#if puntos}
                <b>{numero.format(puntos.nota)}<span>/10</span></b>
              {:else}
                <small>{data.errorOrales ? 'Sin lectura' : e.oral.estado}</small>
              {/if}
            </div>
          </header>
          {#if e.errorLectura}
            <p role="status" class="aviso">Actualizá para volver a consultar los intentos. Se conserva la evidencia del oral.</p>
          {/if}
          <div class="contexto linea">
            <span>Unidades en el oral <b>{puntos ? puntos.unidades + '/2' : '—'}</b></span>
            {#if e.logros}
              <span>Objetivos logrados en Moodle
                <b>{#if e.logros.anterior}{e.logros.anterior.cantidad}/{e.resultados.length} → {/if}{e.logros.actual.cantidad}/{e.resultados.length}</b>
              </span>
            {/if}
          </div>
          <table>
            <caption class="sr-only">Oral de Ciencias y último resultado disponible por objetivo de {e.nombre}</caption>
            <thead>
              <tr>
                <th scope="col">Objetivo</th>
                <th scope="col">Oral</th>
                <th scope="col">Moodle<span class="movil"> y evolución</span></th>
                <th scope="col" class="amplio">Evolución</th>
              </tr>
            </thead>
            <tbody>
              {#each e.resultados as r, i (r.nombre)}
                <tr>
                  <th scope="row">{r.nombre}</th>
                  {#if r.criterio === 'caudales'}
                    {#if e.resultados[i - 1]?.criterio !== r.criterio}
                      <td class="rubrica compartida" rowspan="2">
                        {@render criterio('Cálculo y comparación', r.nivel)}
                        <small>Criterio compartido</small>
                      </td>
                    {/if}
                  {:else}
                    <td class="rubrica">{@render criterio('Justificación', r.nivel)}</td>
                  {/if}
                  <td>
                    {#if r.actual}
                      <span class="marca" class:logrado={r.actual.valor === 1}>
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          {#if r.actual.valor === 1}<path d="m2 8 4 4 8-8"/>{:else}<path d="M3 8h10"/>{/if}
                        </svg>
                        {numero.format(r.actual.valor)}/1
                      </span>
                      <span class="sr-only">{r.actual.valor === 1 ? 'Logrado' : r.actual.valor === 0 ? 'Sin puntaje' : 'Parcial'}</span>
                      {#if r.actual.intento !== ultimo?.numero}<small>Intento {r.actual.intento}</small>{/if}
                    {:else}
                      <small>{e.errorLectura ? 'Sin lectura' : !ultimo ? 'Sin intento' : ultimo.puntajes ? 'Pendiente' : 'Sin puntaje disponible'}</small>
                    {/if}
                    <div class="movil">{@render tendencia(r, comunes)}</div>
                  </td>
                  <td class="amplio">{@render tendencia(r, comunes)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
          {#if e.logros?.anterior}
            <p class="referencia">Evolución por objetivo · Intentos {e.logros.anterior.intento} y {e.logros.actual.intento} de Moodle</p>
          {/if}
          <div class="apoyos">
            <div class="linea">
              <h4>Apoyo en el oral</h4>
              <strong>{data.errorOrales ? 'Sin lectura' : e.oral.apoyo ?? 'Sin registrar'}</strong>
            </div>
            {#if e.ficha}
              <p><b>Acuerdo</b> · {e.ficha.ajuste}</p>
              <p>{ofrecido[e.ficha.ofrecido]} · {decision[e.ficha.decision]} · Revisión {dia(e.ficha.revision)}</p>
            {:else}
              <p>{data.errorFichas ? 'Ficha pendiente de lectura.' : 'Sin acuerdo guardado en la ficha.'}</p>
            {/if}
          </div>
          {#if e.propuesta || e.preguntaApoyo}
            <div class="accion">
              <h4>Próxima observación</h4>
              {#if e.propuesta}<p>{e.propuesta}</p>{/if}
              {#if e.preguntaApoyo}<p>{e.preguntaApoyo}</p>{/if}
            </div>
          {/if}
          <div class="pie">
            {#if e.intentos.length}
              <details>
                <summary>Historial de Moodle ({e.intentos.length})<span class="sr-only"> de {e.nombre}</span></summary>
                {#each e.intentos as intento (intento.id)}
                  <section>
                    <h4>Intento {intento.numero} · {intento.estado}</h4>
                    {#if intento.fecha}
                      <p>Fin · {fecha.format(intento.fecha * 1000)}
                        {#if intento.duracionSegundos}
                          · {Math.floor(intento.duracionSegundos / 60)} min {intento.duracionSegundos % 60} s con pausas
                        {/if}
                      </p>
                    {/if}
                    {#if intento.puntajes}
                      <dl>
                        {#each e.resultados as r, i (r.nombre)}
                          {@const valor = intento.puntajes[i]}
                          <div class="linea">
                            <dt>{r.nombre}</dt>
                            <dd>{valor == null ? 'Pendiente de corrección' : numero.format(valor) + '/1'}</dd>
                          </div>
                        {/each}
                      </dl>
                    {/if}
                  </section>
                {/each}
              </details>
            {/if}
            <a href={'/gabinete/por-materia?alumno=' + e.id}
              aria-label={'Ver trayectoria de ' + e.nombre}>Trayectoria</a>
            <a href={'/laboratorio/apoyos/fichas?alumnoId=' + e.id}
              aria-label={'Abrir ficha de apoyos de ' + e.nombre}>Ficha de apoyos
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
            </a>
          </div>
        </article>
      {/each}
    </div>
    <aside>
      <div>
        <h3>Cómo leer la evolución</h3>
        <p>«Inicial» indica un solo resultado. Se comparan los dos últimos puntajes disponibles de cada objetivo en Moodle.
          {#if data.limiteIntentos === 1 && visibles.some(e => !e.errorLectura && e.intentos.length < 2)}El cuestionario admite un intento por defecto. Para comparar hacen falta dos.{/if}
        </p>
      </div>
      <div>
        <h3>Cómo revisar el apoyo</h3>
        <p>El apoyo queda fuera de la nota. Moodle no informa aquí si se usó. Un cambio de puntaje por sí solo no demuestra su efecto. Contrastá tareas comparables y la experiencia del estudiante en la ficha.</p>
      </div>
    </aside>
    <details class="guia">
      <summary>Cómo se vinculan la rúbrica y el cuestionario</summary>
      <p>En el oral, un solo criterio reúne cálculo y comparación. Un punto indica un logro parcial sin distinguir cuál de los dos se resolvió. Las unidades se evalúan aparte. Justificar con datos en el oral aporta otra evidencia sobre la comparación justa que se pide reconocer en Moodle.</p>
      <p>La nota del oral se calcula con los tres criterios sobre dos puntos cada uno. El cuestionario mantiene sus puntajes formativos sobre uno. Editar la rúbrica o la ficha conserva una sola evaluación. El tiempo entre apertura y entrega puede incluir pausas.</p>
    </details>
  {/if}
</div>

<style>
  .seguimiento {
    --tinta: #3d2340;
    --ciruela: #674169;
    --suave: #f8f3f8;
    --borde: #e7e1e9;
    --texto: #5e5968;
    color: var(--tinta);
    font-size: .875rem;
    line-height: 1.45;
  }
  .barra, .persona, .controles, .linea, .criterio, .pie, button, a {
    display: flex;
    align-items: center;
    gap: .65rem;
  }
  .barra, .linea, .criterio, .pie { justify-content: space-between }
  .barra { flex-wrap: wrap; margin: 1.2rem 0 1rem }
  h2, .persona h3, .nota b { font-weight: 700; letter-spacing: -.025em }
  h2 { font-size: 1.45rem }
  .persona h3, .nota b { font-size: 1.1rem }
  h4, aside h3 { font-weight: 650 }
  p, .inicio, small, .nota span { color: var(--texto) }
  small { display: block; font-size: .76rem; font-weight: 400 }
  svg { width: 1.22rem; height: 1.22rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round }
  select, button { padding: 0 .9rem; min-height: 2.75rem; border-radius: .65rem; font-weight: 600; cursor: pointer }
  select { min-width: 0; border: 1px solid #ccc0d0; background: white; max-width: 18rem; text-overflow: ellipsis }
  button { background: var(--ciruela); color: white; gap: .35rem }
  button:hover { background: var(--tinta) }
  .grilla { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0,1fr)); align-items: start }
  .individual { grid-template-columns: minmax(0,1fr) }
  article {
    border: 1px solid #ded5e0;
    border-radius: 1rem;
    background: white;
    box-shadow: 0 3px 10px #35103706;
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .persona { padding: 1rem 1.2rem; gap: .8rem }
  .persona p, .nota span, .apoyos p { font-size: .815rem }
  .avatar {
    display: grid; place-content: center; flex: none; width: 2.65rem; height: 2.65rem;
    border-radius: 50%; color: #5c3362; background: #f1e2ef; font-weight: 700;
  }
  .nota { text-align: right; margin-left: auto; max-width: 32%; line-height: 1.2 }
  .nota b { display: block; white-space: nowrap; font-variant-numeric: tabular-nums }
  .nota b span { font-weight: 450; margin-left: 2px }
  .contexto { padding: 0 1.2rem .8rem; font-size: .81rem; color: var(--texto); flex-wrap: wrap; row-gap: .25rem }
  .contexto b { white-space: nowrap; margin-left: .18rem; color: var(--tinta) }
  .referencia { font-size: .78rem; margin: .55rem 1.2rem 0 }
  table { width: 100%; table-layout: fixed; font-variant-numeric: tabular-nums; line-height: 1.35 }
  th, td { padding: .55rem .4rem; text-align: center; border-block: 1px solid var(--borde) }
  th { font-weight: 580 }
  th:first-child { text-align: left; width: 32%; padding-left: 1.2rem }
  thead th { color: var(--ciruela); background: var(--suave); font-size: .8rem; font-weight: 650 }
  thead th:nth-child(2) { width: 30% }
  tbody tr { height: 3.25rem }
  tbody th { color: #393543 }
  .rubrica { background: #fcfafc; border-inline: 1px solid var(--borde); padding: .5rem .65rem }
  .criterio { text-align: left; gap: .35rem; font-size: .8rem; color: var(--texto) }
  .compartida { background: #f9f5fb }
  .compartida small { margin-top: .28rem; font-size: .73rem; color: var(--ciruela) }
  .criterio b { font-size: .875rem; white-space: nowrap; color: var(--tinta) }
  .marca {
    display: inline-flex; align-items: center; gap: .32rem; font-weight: 680;
    color: #89460f; background: #fff1dc; padding: .26rem .55rem; border-radius: .5rem;
  }
  .marca svg { width: .85rem; height: .85rem; stroke-width: 2.3 }
  .logrado { color: #12634f; background: #e4f5ef }
  .inicio { font-size: .815rem }
  .cambio { font-weight: 640 }
  .sube { color: #12634f }
  .baja { color: #89460f }
  .movil { display: none }
  .apoyos { padding: .85rem 1.2rem }
  .apoyos p, .accion p, aside p { margin-top: .18rem }
  .apoyos strong { color: var(--ciruela); font-weight: 600; text-align: right }
  .accion { margin: 0 1.15rem; padding: .7rem .9rem; border-radius: .6rem; background: var(--suave) }
  .accion p { color: #44374a }
  .pie { margin: .3rem 1.15rem; align-items: start; gap: .4rem; flex-wrap: wrap }
  a, summary { min-height: 2.75rem; font-weight: 610; color: var(--ciruela); cursor: pointer }
  a { gap: .22rem; margin-left: auto }
  summary { padding: .72rem 0 }
  a:hover, summary:hover { text-decoration: underline; text-underline-offset: 3px }
  details[open] { width: 100% }
  section { padding-block: .7rem; border-top: 1px solid var(--borde) }
  dl { margin-top: .4rem; color: var(--texto) }
  dd { font-weight: 600; text-align: right }
  aside { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin: 1.15rem .25rem .65rem }
  .guia { border-top: 1px solid var(--borde); padding-inline: .25rem }
  .guia p { margin-bottom: .5rem; max-width: 90ch }
  .aviso { padding: .75rem 1rem; background: #fff1dc; color: #793d10; margin-bottom: .8rem }
  @media(max-width: 1080px) {
    .grilla { grid-template-columns: minmax(0,1fr) }
  }
  @media(max-width: 700px) {
    .controles { width: 100% }
    select { flex: 1; max-width: none; padding: 0 .55rem }
    .persona { gap: .55rem; padding: .85rem }
    .persona h3 { font-size: 1rem }
    .avatar { width: 2.1rem; height: 2.1rem; font-size: .76rem }
    .apoyos { padding: .75rem .85rem }
    .contexto { padding-inline: .85rem }
    .referencia { margin-inline: .85rem }
    .accion, .pie { margin-inline: .8rem }
    aside { grid-template-columns: 1fr; gap: .9rem }
    th:first-child { padding-left: .75rem }
  }
  @media(max-width: 545px) {
    .amplio { display: none }
    .movil { display: inline }
    div.movil { display: block; margin-top: .25rem }
    th:first-child { width: 37% }
    th, td, .rubrica { padding: .46rem .27rem; font-size: .8rem }
    .criterio { flex-direction: column; text-align: center; font-size: .75rem; gap: .1rem }
    .persona p, .inicio { font-size: .75rem }
    .pie { font-size: .8rem }
    .pie a { gap: .1rem }
    h2 { font-size: 1.3rem }
  }
  @media(max-width: 375px) {
    .avatar { display: none }
    .pie { gap: 0 }
  }
</style>
