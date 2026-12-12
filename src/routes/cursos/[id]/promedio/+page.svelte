<script lang="ts">
  import { enhance } from '$app/forms';
  import { afterNavigate, beforeNavigate } from '$app/navigation';
  import { estadoPromedio, type Criterio, type Registro } from '$lib/aula/procedimental.js';
  import { referenciaAnual } from '$lib/aula/nucleos.js';
  import ReglasCordoba from '$lib/components/ReglasCordoba.svelte';
  import { hoyDeClase } from '$lib/informes/fecha.js';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
  let borrador = $state<Criterio | null>(null);
  let guardando = $state(false);
  let abierto = $state<number | undefined>(undefined);
  let anioConsulta = $state<number | undefined>(undefined);
  const otroAnio = $derived(anioConsulta !== undefined && anioConsulta !== data.anio);

  const curso = $derived('/cursos/' + data.curso.id);
  const planilla = $derived(curso + '/evaluaciones?anio=' + data.anio + '&docente=' + data.docente);
  const editable = $derived(data.editable && data.docente > 0);
  const criterio: Criterio = $derived(borrador ?? data.criterio);
  const periodoValido = $derived(criterio.desde >= data.anio + '-01-01' &&
    criterio.hasta <= data.anio + '-12-31' && criterio.hasta >= criterio.desde);
  const cambios = $derived(editable && (
    criterio.peso !== data.criterio.peso || criterio.puntuales !== data.criterio.puntuales ||
    criterio.desde !== data.criterio.desde || criterio.hasta !== data.criterio.hasta ||
    criterio.items.length !== data.criterio.items.length ||
    criterio.items.some(id => !data.criterio.items.includes(id))
  ));

  const catalogo = $derived(data.sumativas.items);
  const nombres = $derived(new Map(catalogo.map(i => [i.id, i.nombre])));
  const ausentes = $derived(data.criterio.items.filter(id => !nombres.has(id)));
  const elegidos = $derived(new Set(criterio.items));
  const sinLectura = $derived(new Set(data.sumativas.sinLectura));
  const alumnos = $derived.by(() => {
    const repetidos = new Map<string, number>();
    for (const a of data.alumnos) repetidos.set(a.nombre, (repetidos.get(a.nombre) ?? 0) + 1);
    return data.alumnos.map(a => ({
      ...a, nombre: (repetidos.get(a.nombre) ?? 0) > 1 ? a.nombre + ' · ID ' + a.id : a.nombre
    }));
  });
  const filas = $derived(alumnos.filter(a => !data.alumno || a.id === data.alumno).map(a => {
    const notas = data.sumativas.porAlumno[a.id] ?? {};
    const vigentes = data.columnas.map(c => c.filas[a.id]?.vigente ?? null);
    const requiereMoodle = criterio.items.length > 0 || data.columnas.some(c=>c.tipo==='moodle');
    return { ...a, notas, sinLectura: requiereMoodle && sinLectura.has(a.id),
      anual: referenciaAnual(data.columnas,a.id), ...estadoPromedio(a.registros, notas, criterio, vigentes) };
  }));
  const cantidad = $derived(criterio.items.length + data.columnas.length);
  const completos = $derived(filas.filter(a => a.final !== null).length);
  const errorLectura = $derived(filas.some(a => a.sinLectura));
  const formato = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const nota = (n: number | null | undefined) => n == null ? '—' : formato.format(n);
  const fecha = (s: string) => s.split('-').reverse().join('/');
  const escala = (valor: number | null) => valor === null ? '—' : valor + '/5';

  function editar(actualizacion: Partial<Criterio>) {
    if (editable && !guardando) borrador = { ...criterio, ...actualizacion };
  }
  function alternar(id: number) {
    editar({ items: elegidos.has(id) ? criterio.items.filter(i => i !== id) : [...criterio.items, id] });
  }

  beforeNavigate(({ cancel, willUnload }) => {
    if (cambios && !guardando && (willUnload || !window.confirm('Si salís se perderán los cambios del promedio. ¿Querés salir?'))) cancel();
  });
  afterNavigate(() => {
    borrador = null;
    abierto = undefined;
    anioConsulta = undefined;
  });
</script>

<svelte:head>
  <title>Promedio · {data.curso.nombre} — Legajo</title>
</svelte:head>

{#snippet evidencia(r: Registro)}
  <li class="registro">
    <div><strong>{fecha(r.fecha)}</strong> · {r.claseId === null ? 'Registro puntual' : r.bloque ? 'Bloque ' + r.bloque : 'Clase'}</div>
    <p>Tarea <b>{r.tareaCompleta === null ? '—' : r.tareaCompleta ? 'Completa' : 'No trajo'}</b>
      · Participación <b>{escala(r.participacion)}</b></p>
    <p class="ayuda">Trabajo áulico {escala(r.trabajoAulico)} · Conducta {escala(r.actitud)}
      · Llegada tarde {r.llegadaTarde === null ? '—' : r.llegadaTarde ? 'Sí' : 'No'}
      · Celular {r.celular === null ? '—' : r.celular + (r.celular === 1 ? ' advertencia' : ' advertencias')}</p>
  </li>
{/snippet}

<div class="promedio">
  <header>
    <div class="fila">
      <a href={curso}>← Volver al curso</a>
      <a href={planilla}>Orales y evaluaciones →</a>
      {#if data.editable}<a href={curso + '/clase'}>Abrir planilla →</a>{/if}
    </div>
    <h1>Promedio orientativo</h1>
    <p>{data.curso.nombre}</p>
  </header>

  <ReglasCordoba />

  <form method="GET" class="filtros">
    <label>Docente
      <select name="docente" required disabled={!data.docentes.length || otroAnio}>
        {#if !data.docente}<option value="" selected disabled>Elegí docente</option>{/if}
        {#each data.docentes as d (d.id)}
          <option value={d.id} selected={data.docente === d.id}>{d.nombre}</option>
        {/each}
      </select>
    </label>
    <label>Año
      <input type="number" name="anio" min="2000" max={hoyDeClase().slice(0, 4)} value={data.anio}
        oninput={e => anioConsulta = e.currentTarget.valueAsNumber} required />
    </label>
    <label>Estudiante
      <select name="alumno">
        <option value="" selected={!data.alumno}>Todo el curso</option>
        {#each alumnos as a (a.id)}
          <option value={a.id} selected={data.alumno === a.id}>{a.nombre}</option>
        {/each}
      </select>
    </label>
    <button disabled={guardando}>Consultar</button>
    {#if otroAnio}<p class="ayuda">Al cambiar de año se vuelve a consultar la lista de docentes.</p>{/if}
  </form>

  {#if !data.docente}
    <p class="panel">{data.docentes.length ? 'Elegí un docente para consultar sus promedios.' : 'Todavía no hay docentes con registros para este curso y año.'}</p>
  {:else}
    <form method="POST" class="panel configuracion" use:enhance={({ cancel }) => {
      if (!editable || (!cambios && data.revision > 0) || guardando || !periodoValido) return cancel();
      guardando = true;
      return async ({ update }) => {
        try { await update({ reset: false }); }
        finally { guardando = false; }
      };
    }}>
      <div class="fila">
        <h2>Seguimiento del curso</h2>
        {#if !editable}<span class="etiqueta">Solo lectura</span>
        {:else if cambios}<span class="etiqueta pendiente">Cambios sin guardar</span>
        {:else if data.revision === 0}<span class="etiqueta">Pesos iniciales</span>{/if}
      </div>
      <div class="pesos">
        <div>Procedimental <b>{criterio.peso} %</b></div>
        <div>Sumativa <b>{100 - criterio.peso} %</b></div>
      </div>
      <div class="barra" style:--peso={criterio.peso + '%'}>
        {#if editable}
          <input type="range" min="0" max="100" step="1" value={criterio.peso} disabled={guardando}
            aria-label="Peso de la nota procedimental" aria-valuetext="{criterio.peso} % procedimental, {100 - criterio.peso} % sumativa"
            oninput={e => editar({ peso: e.currentTarget.valueAsNumber })} />
        {/if}
      </div>
      <div class="bloques">
        <section>
          <h3>Procedimental</h3>
          <p class="ayuda">Cada tarea completa suma 5 puntos y cada participación aporta de 1 a 5. El total se convierte a una nota sobre 10.</p>
          {#if editable}
            <div class="fechas">
              <label>Desde
                <input type="date" min="{data.anio}-01-01" max="{data.anio}-12-31" value={criterio.desde} disabled={guardando}
                  required oninput={e => editar({ desde: e.currentTarget.value })} />
              </label>
              <label>Hasta
                <input type="date" min="{data.anio}-01-01" max="{data.anio}-12-31" value={criterio.hasta} disabled={guardando}
                  required oninput={e => editar({ hasta: e.currentTarget.value })} />
              </label>
            </div>
            <label class="opcion">
              <input type="checkbox" checked={criterio.puntuales} disabled={guardando}
                onchange={e => editar({ puntuales: e.currentTarget.checked })} />
              Incluir registros puntuales
            </label>
            {#if !periodoValido}<p class="alerta" role="alert">Elegí un período válido dentro de {data.anio}.</p>{/if}
          {:else}
            <p>{fecha(criterio.desde)} al {fecha(criterio.hasta)}</p>
            <p>{criterio.puntuales ? 'Clases y registros puntuales' : 'Solo planillas de clase'}</p>
          {/if}
          <p class="ayuda">Las fechas solo filtran la parte procedimental. Trabajo áulico, conducta, tardanzas y advertencias se muestran sin modificar la nota.</p>
        </section>

        <section>
          <h3>Sumativa · Legajo y Moodle</h3>
          <a href={planilla}>{data.columnas.length} núcleos del ciclo · {editable ? 'Cargar notas' : 'Consultar notas'}</a>
          <p class="ayuda">Cada núcleo aporta su última nota una sola vez. Las actividades adicionales de Moodle que marques también aportan una nota sobre 10 al promedio orientativo.</p>
          {#if data.columnas.length}
            <ul class="catalogo">
              {#each data.columnas as c (c.id)}
                <li><a href={planilla + '&columna=' + c.id + '#notas'}>{c.nucleo}</a> · {c.tipo === 'oral' ? 'Oral' : c.tipo === 'moodle' ? 'Moodle' : 'Evaluación'}</li>
              {/each}
            </ul>
          {/if}
          <h3>Otras actividades de Moodle</h3>
          {#if ausentes.length}
            <p class="alerta">Hay evaluaciones guardadas fuera del catálogo actual. {editable ? 'Se conservan hasta que las destildes.' : 'No se puede calcular la sumativa mientras falten.'}</p>
          {/if}
          {#if editable}
            <div class="catalogo">
              {#each ausentes as id (id)}
                <label class="opcion perdida">
                  <input type="checkbox" checked={elegidos.has(id)} disabled={guardando} onchange={() => alternar(id)} />
                  Actividad #{id} · No disponible
                </label>
              {/each}
              {#each catalogo as item (item.id)}
                <label class="opcion">
                  <input type="checkbox" checked={elegidos.has(item.id)} disabled={guardando} onchange={() => alternar(item.id)} />
                  {item.nombre}
                </label>
              {/each}
            </div>
            {#if !catalogo.length}
              <p>{errorLectura ? 'No se pudo completar la lectura del catálogo.' : 'No hay actividades con notas numéricas disponibles.'}</p>
            {/if}
          {:else if criterio.items.length}
            <ul class="catalogo">
              {#each criterio.items as id (id)}<li>{nombres.get(id) ?? 'Actividad #' + id + ' · No disponible'}</li>{/each}
            </ul>
          {/if}
          {#if cantidad}
            <p class="ayuda">{cantidad} {cantidad === 1 ? 'nota por estudiante' : 'notas por estudiante'}. Si falta una, la sumativa queda pendiente.</p>
          {:else}
            <p class="ayuda">Agregá una columna en Legajo o elegí una evaluación de Moodle.</p>
          {/if}
        </section>
      </div>

      {#if editable}
        <input type="hidden" name="criterio" value={JSON.stringify(criterio)} />
        <input type="hidden" name="docente" value={data.docente} />
        <input type="hidden" name="revision" value={data.revision} />
        <input type="hidden" name="anio" value={data.anio} />
        {#if form?.mensaje}<p class="alerta" role="alert">{form.mensaje}</p>{/if}
        {#if data.guardado && !cambios}<p class="guardado" role="status">Criterios guardados para todo el curso.</p>{/if}
        <div class="fila acciones">
          <p class="ayuda">{cambios ? 'Vista previa para todo el curso.' : 'La configuración se guarda en Legajo.'} Las notas de Moodle se mantienen.</p>
          {#if cambios}<button type="button" class="simple" onclick={() => borrador = null} disabled={guardando}>Deshacer</button>{/if}
          <button type="submit" disabled={guardando || (!cambios && data.revision > 0) || !periodoValido}>{guardando ? 'Guardando…' : 'Guardar criterios'}</button>
        </div>
      {/if}
    </form>

    {#if periodoValido}
      <section class="panel resultados">
        <div class="arriba">
          <div class="fila">
            <h2>Notas por estudiante</h2>
            {#if cambios}<span class="etiqueta pendiente">Vista previa</span>{/if}
          </div>
          {#if data.alumno}
            <a href="?docente={data.docente}&anio={data.anio}">Ver todo el curso</a>
          {/if}
          {#if filas.length}
            <p class="ayuda">{completos} de {filas.length} con promedio orientativo. Tocá un nombre para ver notas y recuperatorios. Un núcleo pendiente requiere seguimiento, aunque el promedio supere 7.</p>
          {/if}
          {#if errorLectura}
            <p class="alerta" role="status">No se pudieron leer todas las notas de Moodle. Las filas con error muestran «Sin lectura». Volvé a consultar para reintentar.</p>
          {/if}
        </div>
        {#if !filas.length}
          <p class="vacio">No hay estudiantes para esta consulta.</p>
        {:else}
          <table>
            <thead>
              <tr>
                <th scope="col">Estudiante</th>
                <th scope="col"><span class="larga">Procedimental</span><abbr title="Procedimental">Proc.</abbr><small>{criterio.peso} %</small></th>
                <th scope="col"><span class="larga">Sumativa</span><abbr title="Sumativa">Sum.</abbr><small>{100 - criterio.peso} %</small></th>
                <th scope="col">Prom.<small>orientativo</small></th>
              </tr>
            </thead>
            <tbody>
              {#each filas as a (a.id)}
                {@const ver = (abierto ?? data.alumno) === a.id}
                <tr class:expandida={ver}>
                  <th scope="row">
                    <button class="nombre" type="button" aria-expanded={ver} onclick={() => abierto = ver ? 0 : a.id}>
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      {a.nombre}
                    </button>
                    {#if a.anual.pendientes.length}<small class="perdida">Por recuperar · {a.anual.pendientes.length}</small>{/if}
                    {#if a.anual.sinNota.length}<small>Sin nota · {a.anual.sinNota.length}</small>{/if}
                  </th>
                  <td>
                    {nota(a.procedimiento)}
                    {#if a.posibles}<small>{a.obtenidos}/{a.posibles} pts</small>{/if}
                  </td>
                  <td>
                    {#if a.sinLectura}
                      <small class="perdida">Sin lectura</small>
                    {:else}
                      {nota(a.sumativa)}
                      {#if cantidad}<small>{a.notasValidas}/{cantidad} notas</small>{/if}
                    {/if}
                  </td>
                  <td class="final">
                    {#if a.final === null}<small>Pendiente</small>{:else}<b>{nota(a.final)}</b>{/if}
                  </td>
                </tr>
                {#if ver}
                  <tr>
                    <td colspan="4" class="detalle">
                      {#if a.final !== null}
                        <p>Promedio orientativo <b>{nota(a.final)}</b> · {criterio.peso}% de la procedimental y {100 - criterio.peso}% de la sumativa. Se calcula sin redondeos intermedios.</p>
                      {:else}
                        <p><b>Promedio pendiente.</b>
                          {#if criterio.peso > 0 && a.procedimiento === null}Faltan registros de tarea o participación.{/if}
                          {#if criterio.peso < 100 && a.sumativa === null}
                            {#if !cantidad}Falta registrar una evaluación.
                            {:else if a.sinLectura}No se pudo leer Moodle.
                            {:else}Faltan calificaciones de Moodle.{/if}
                          {/if}
                        </p>
                      {/if}

                      {#if data.columnas.length}
                        <section>
                          <h3>Seguimiento anual por núcleo</h3>
                          {#each data.columnas as c (c.id)}
                            {@const f = c.filas[a.id]}
                            <p><a href={planilla + '&columna=' + c.id + '#notas'}>{c.nucleo} · Etapa {c.etapa}</a> · <b>{f.estado}</b> · Vigente {nota(f.vigente)}</p>
                            <p class="ayuda">Inicial {nota(f.inicial)} · R1 {nota(f.r1)} · R2 {nota(f.r2)} · Dic. {nota(f.coloquio)} · Feb. {nota(f.febrero)}</p>
                          {/each}
                          {#if a.anual.pendientes.length}<p class="alerta">Aprendizajes pendientes en {a.anual.pendientes.join(', ')}.</p>{/if}
                          {#if a.anual.sinNota.length}<p>Falta valoración en {a.anual.sinNota.join(', ')}.</p>{/if}
                          {#if !a.anual.ambas}<p>Faltan registros de una etapa para calcular la referencia anual.</p>
                          {:else if a.anual.valor !== null}
                            <p>Referencia anual de los núcleos registrados <b>{nota(a.anual.valor)}</b>. Verificá que estén todas las valoraciones de ambas etapas. La acreditación requiere revisión institucional.</p>
                          {/if}
                        </section>
                      {/if}
                      <div class="bloques">
                        <section>
                          <h3>Evidencias de clase</h3>
                          {#if a.posibles}
                            <p>Tareas completas <b>{a.hechas}/{a.tareas}</b> · Participación <b>{a.puntos}/{a.participaciones * 5} pts</b></p>
                            <p>Total <b>{a.obtenidos}/{a.posibles} pts</b> · {nota(a.procedimiento)} sobre 10</p>
                          {/if}
                          {#if a.excluidas}<p class="ayuda">Registros omitidos por ausencia en {data.anio} · {a.excluidas}</p>{/if}
                          {#if a.tomadas.length}
                            <ul>{#each a.tomadas as r}{@render evidencia(r)}{/each}</ul>
                          {:else}
                            <p class="ayuda">Sin registros para el período y los criterios elegidos.</p>
                          {/if}
                        </section>

                        <section>
                          <h3>Otras actividades de Moodle</h3>
                          {#if a.sinLectura}
                            <p class="alerta">Sin lectura de Moodle para este estudiante.</p>
                          {:else}
                            {#if criterio.items.length}
                              <ul>
                                {#each criterio.items as id (id)}
                                  <li class="actividad">
                                    <span>{nombres.get(id) ?? 'Actividad #' + id}</span>
                                    <b>{!nombres.has(id) ? 'No disponible' : a.notas[id] == null ? 'Sin nota' : nota(a.notas[id])}</b>
                                  </li>
                                {/each}
                              </ul>
                            {:else}
                              <p class="ayuda">Sin evaluaciones elegidas.</p>
                            {/if}
                            {#if catalogo.some(i => !elegidos.has(i.id))}
                              <details>
                                <summary>Actividades fuera del cálculo</summary>
                                <ul>
                                  {#each catalogo.filter(i => !elegidos.has(i.id)) as item (item.id)}
                                    <li class="actividad">
                                      <span>{item.nombre}</span>
                                      <b>{a.notas[item.id] == null ? 'Sin nota' : nota(a.notas[item.id])}</b>
                                    </li>
                                  {/each}
                                </ul>
                              </details>
                            {/if}
                          {/if}
                        </section>
                      </div>
                    </td>
                  </tr>
                {/if}
              {/each}
            </tbody>
          </table>
        {/if}
      </section>
    {:else}
      <p class="panel">Corregí las fechas para ver las notas.</p>
    {/if}
  {/if}
</div>

<style>
  .promedio{container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;--uva:#4b2d50;--suave:#fbf6fa;--borde:#e4d7e3;color:#362538;font-size:.92rem;line-height:1.45;overflow-wrap:anywhere}
  h1,h2,h3{font-weight:700;color:var(--uva)}
  h1{font-size:1.55rem;letter-spacing:-.03em}
  h2{font-size:1.15rem}
  h3{font-size:1rem}
  .fila,.actividad{display:flex;align-items:center;justify-content:space-between;gap:.55rem;flex-wrap:wrap}
  .panel{background:white;border:1px solid var(--borde);border-radius:1rem;min-width:0}
  .panel:not(.resultados),.arriba,.vacio{padding:1rem}
  .ayuda,small{font-size:.83rem;color:#665369}
  .alerta,.pendiente,.perdida{color:#7b4115}
  .alerta,.guardado{border-radius:.6rem;padding:.65rem .8rem;font-size:.86rem}
  .alerta,.etiqueta.pendiente{background:#fff3de}
  .guardado{color:#185d40;background:#e6f8ed}
  .etiqueta{background:#f3e9f2;border-radius:1rem;font-size:.8rem;font-weight:600;padding:.22rem .7rem}
  .promedio :is(button,a,summary,label.opcion,input[type=checkbox],input[type=range]){cursor:pointer;touch-action:manipulation}
  button,a,summary{min-height:44px;font-weight:600}
  a,summary,button.simple{color:#713f74;font-size:.88rem;padding:.65rem 0;text-decoration:underline;text-underline-offset:3px}
  a{display:inline-flex;align-items:center}
  button{color:white;background:var(--uva);padding:.6rem 1rem;border-radius:.75rem}
  button.simple{background:none;padding-inline:.25rem}
  button:not(:disabled):hover{box-shadow:inset 0 0 0 2px #ac82a4}
  button:disabled{opacity:.55;cursor:default}
  .filtros{display:grid;grid-template-columns:1fr 6.5rem 1fr auto;gap:.65rem;align-items:end}
  .filtros p{grid-column:1/-1}
  label{display:grid;gap:.3rem;font-size:.84rem;min-width:0;font-weight:600}
  input:not([type=checkbox],[type=range]),select{min-height:44px;width:100%;min-width:0;max-width:100%;background:white;border:1px solid #c4a9c0;border-radius:.65rem;padding:.5rem;font-size:1rem;font-weight:400;color:#362538}
  .configuracion,.arriba,.bloques section{display:grid;grid-template-columns:minmax(0,1fr);gap:.6rem;align-content:start}
  .pesos,.bloques{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.4rem}
  .pesos{font-weight:600;color:var(--uva);gap:.5rem;font-size:.9rem}
  .pesos div:last-child{text-align:right}
  .pesos b{font-size:1.25rem;white-space:nowrap}
  .barra{display:grid;align-items:center;position:relative;min-height:.6rem;margin-bottom:.45rem}
  .barra::before{content:"";height:.6rem;border-radius:1rem;background:linear-gradient(to right,#673568 var(--peso),#e1c8df var(--peso));position:absolute;width:100%}
  input[type=range]{position:relative;appearance:none;height:44px;width:100%;margin:-.55rem 0;background:transparent;accent-color:var(--uva)}
  input[type=range]::-webkit-slider-thumb{appearance:none;width:1.65rem;height:1.65rem;border:3px solid white;border-radius:50%;background:var(--uva);box-shadow:0 0 0 1px #8d648d}
  input[type=range]::-moz-range-thumb{width:1.4rem;height:1.4rem;border:3px solid white;border-radius:50%;background:var(--uva);box-shadow:0 0 0 1px #8d648d}
  .fechas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(10rem,100%),1fr));gap:.55rem}
  .opcion{display:flex;align-items:center;gap:.6rem;min-height:44px;font-weight:500;font-size:.9rem}
  input[type=checkbox]{accent-color:var(--uva);width:1.25rem;height:1.25rem;flex:none}
  .catalogo{max-height:15rem;overflow:auto}
  .catalogo :is(li,label){padding:.5rem .4rem;border-bottom:1px solid var(--borde)}
  .catalogo label:has(:checked){background:var(--suave)}
  .acciones{border-top:1px solid var(--borde);padding-top:.85rem;margin-top:.5rem}
  .acciones p{flex:1;min-width:13rem}
  table{table-layout:fixed;width:100%;font-variant-numeric:tabular-nums;text-align:center}
  th,td{border-top:1px solid var(--borde)}
  th:first-child{text-align:left;width:40%}
  thead th{background:var(--uva);color:white;font-size:.85rem;font-weight:600;padding:.7rem .15rem}
  thead th:first-child{padding-left:1rem}
  small{display:block;font-size:.75rem}
  thead small{color:#f4deef;font-weight:400}
  abbr{display:none}
  .nombre{width:100%;text-align:left;display:flex;align-items:center;gap:.45rem;min-height:3.7rem;background:none;color:var(--uva);padding:.7rem .85rem}
  .nombre svg{flex:none}
  .expandida svg{transform:rotate(90deg)}
  .expandida,.final{background:#f4eaf3}
  .final b{font-size:1.06rem;color:var(--uva)}
  .detalle{text-align:left;background:var(--suave);padding:1rem;font-size:.88rem}
  .detalle>.bloques{margin-top:1rem}
  .actividad,.registro{padding:.6rem 0;border-top:1px solid var(--borde)}
  .actividad span{flex:1}
  @container (max-width:43rem){
    .filtros{grid-template-columns:minmax(0,1fr) 7rem}
    .filtros button{padding-inline:.35rem}
    .bloques{grid-template-columns:minmax(0,1fr);gap:1rem}
    .bloques section+section{padding-top:.9rem;border-top:1px solid var(--borde)}
    .acciones p{flex-basis:100%}
    .acciones button[type=submit]{flex:1}
    th:first-child{width:35%}
    .nombre{padding:.5rem;gap:.1rem}
    .larga{display:none}
    abbr{display:inline;text-decoration:none}
  }
  @container (max-width:29rem){
    .panel:not(.resultados),.arriba,.detalle{padding:.8rem}
    .pesos b{display:block}
    .nombre{font-size:.82rem;padding-left:.3rem}
    .nombre svg{width:13px}
    table,thead th{font-size:.82rem}
    small{font-size:.7rem}
    .final b{font-size:.93rem}
  }
</style>
