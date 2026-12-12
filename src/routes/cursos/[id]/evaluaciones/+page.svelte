<script lang="ts">
  import { tick } from 'svelte';
  import { enhance } from '$app/forms';
  import { beforeNavigate, afterNavigate } from '$app/navigation';
  import { navigating } from '$app/state';
  import type { SubmitFunction } from '@sveltejs/kit';
  import { estadoNucleo, validarCambio, vacia, notaDeOrigen, type Columna, type Notas } from '$lib/aula/nucleos.js';
  import ReglasCordoba from '$lib/components/ReglasCordoba.svelte';
  import { inicioDiciembre } from '$lib/aula/nucleos.js';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
  type Campo = Exclude<keyof Notas, 'ausente'>;
  type Edicion = Partial<Record<Campo, string> & { ausente: boolean }>;
  const tipos = { oral: 'Lección oral', evaluacion: 'Evaluación', moodle: 'Moodle' };
  const campos: { id: Campo; titulo: string; corto: string }[] = [
    { id: 'inicial', titulo: 'Nota inicial', corto: 'Inicial' },
    { id: 'r1', titulo: 'Recuperatorio 1', corto: 'Rec. 1' },
    { id: 'r2', titulo: 'Recuperatorio 2', corto: 'Rec. 2' },
    { id: 'coloquio', titulo: 'Coloquio de diciembre', corto: 'Dic.' },
    { id: 'febrero', titulo: 'Coloquio de febrero', corto: 'Feb.' }
  ];
  const dia = (s: string) => s.split('-').reverse().join('/');
  const pendiente = (n: number | null) => n !== null && n >= 1 && n < 7;
  const curso = $derived('/cursos/' + data.curso.id);
  const ruta = $derived(curso + '/evaluaciones');
  const consulta = $derived('?anio=' + data.anio + '&docente=' + data.docente);
  const enlace = (id: number) => ruta + consulta + '&columna=' + id + '#notas';
  const editable = $derived(data.editable && data.docente > 0);
  const columna = $derived(data.columnas.find(c => c.id === data.seleccion));
  const nueva = $derived(editable && data.seleccion === 0);
  const limite = $derived(data.hoy.startsWith(data.anio + '-') ? data.hoy : data.anio + '-12-31');
  const diciembreAbierto = $derived(data.hoy >= inicioDiciembre(data.anio));
  const febreroAbierto = $derived(data.hoy >= (data.anio + 1) + '-02-01');
  let tipo = $derived<Columna['tipo']>(columna?.tipo ?? 'evaluacion');
  let etapa = $derived(columna?.etapa ?? 1);
  let fecha = $derived(columna?.fecha ?? limite);
  let nucleo = $derived(columna?.nucleo ?? '');
  let itemId = $derived<number | null>(columna?.itemId ?? null);
  const moodle = $derived(tipo === 'moodle');
  const importar = $derived(nueva && moodle);
  let anioConsulta = $state<number>();
  let docenteConsulta = $state<number>();
  const cambiaAnio = $derived(anioConsulta !== undefined && anioConsulta !== data.anio);
  const otraConsulta = $derived(cambiaAnio || (docenteConsulta !== undefined && docenteConsulta !== data.docente));
  let cambios = $state<Record<number, Edicion>>({});
  let confirmaColoquio = $state(false);
  let ocupado = $state(false);
  let redirigiendo = false;
  let fallo = $derived(form?.mensaje ?? '');
  let aviso = $state<HTMLDivElement>();
  let busqueda = $state('');
  const normalizar = (s: string) => s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const claveNucleo = (s: string) => normalizar(s).replace(/\s+/g, ' ');
  const repetido = $derived(nueva && data.columnas.some(c => claveNucleo(c.nucleo) === claveNucleo(nucleo)));
  const grupos = $derived.by(() => {
    const mapa = new Map<string, Columna[]>();
    for (const c of data.columnas) {
      const clave = c.nucleo.trim().toLocaleLowerCase('es');
      if (!mapa.has(clave)) mapa.set(clave, []);
      mapa.get(clave)!.push(c);
    }
    return Array.from(mapa.values());
  });
  const alumnos = $derived.by(() => {
    const nombres = new Map<string, number>();
    for (const a of data.alumnos) nombres.set(a.nombre, (nombres.get(a.nombre) ?? 0) + 1);
    return data.alumnos.map(a => ({
      ...a, nombre: (nombres.get(a.nombre) ?? 0) > 1 ? a.nombre + ' · ID ' + a.id : a.nombre
    }));
  });
  const visibles = $derived(alumnos.filter(a => normalizar(a.nombre).includes(normalizar(busqueda))));

  function preparar(a: { id: number; nombre: string }) {
    const previa = columna?.filas[a.id];
    const bloqueada = !!previa?.bloqueada;
    const edicion = cambios[a.id];
    const texto = (k: Campo) => edicion?.[k] ?? String(previa?.[k] ?? '');
    function valor(k: Campo) {
      const dato = texto(k).trim();
      if (!dato) return null;
      return /^(?:[1-9]|10)$/.test(dato) ? Number(dato) : NaN;
    }
    const notas: Notas = {
      inicial: valor('inicial'), r1: valor('r1'), r2: valor('r2'),
      coloquio: valor('coloquio'), febrero: valor('febrero'),
      ausente: edicion?.ausente ?? previa?.ausente ?? false
    };
    const origen = previa?.origen ?? null;
    const valorar = !bloqueada && moodle && origen !== null && notaDeOrigen(origen) === null;
    const modificada = campos.some(({ id }) => notas[id] !== (previa?.[id] ?? null)) ||
      notas.ausente !== (previa?.ausente ?? false);
    const cambiaColoquio = notas.coloquio !== (previa?.coloquio ?? null) || notas.febrero !== (previa?.febrero ?? null);
    const sinInicial = notas.inicial === null && (!moodle || origen === null);
    const cerrado = previa?.coloquio != null || previa?.febrero != null;
    const puede: Record<Campo, boolean> = {
      inicial: !notas.ausente && (!moodle || valorar),
      r1: pendiente(notas.inicial),
      r2: pendiente(notas.r1) && ((!cerrado && notas.coloquio === null && notas.febrero === null) || previa?.r2 != null),
      coloquio: diciembreAbierto && pendiente(notas.r2 ?? notas.r1) && (previa?.febrero == null || previa?.coloquio != null),
      febrero: febreroAbierto && pendiente(notas.coloquio ?? notas.r2 ?? notas.r1)
    };
    function habilitado(k: Campo) {
      if (bloqueada) return false;
      if (k === 'inicial') return puede.inicial;
      if (k === 'coloquio' && !diciembreAbierto || k === 'febrero' && !febreroAbierto) return false;
      return puede[k] || texto(k) !== '';
    }
    // La confirmación se pide para toda la columna, después de validar las filas.
    const error = campos.some(({ id }) => Number.isNaN(notas[id])) ? 'Usá números enteros del 1 al 10.'
      : validarCambio(previa ?? vacia, notas, true);
    const resultado = error || bloqueada ? null : !modificada && previa ? previa : estadoNucleo(notas);
    return { ...a, notas, origen, previa, bloqueada, valorar, texto, modificada, cambiaColoquio, sinInicial, habilitado, error, resultado };
  }

  const filas = $derived(alumnos.map(preparar));
  const errores = $derived(!importar && filas.some(f => f.error));
  const conNota = $derived(filas.filter(f => f.resultado?.vigente != null).length);
  const confirmar = $derived(!importar && filas.some(f => f.cambiaColoquio));
  const modificadas = $derived(filas.filter(f => f.modificada).length);
  const sucia = $derived(editable && (modificadas > 0 ||
    (nueva && (nucleo !== '' || tipo !== 'evaluacion' || itemId !== null || etapa !== 1 || fecha !== limite))));
  const puedeGuardar = $derived(editable && !otraConsulta && alumnos.length > 0 && !repetido && !ocupado && !errores && !navigating.to && (nueva || !!columna) &&
    (!confirmar || confirmaColoquio) && nucleo.trim().length >= 2 && nucleo.trim().length <= 90 &&
    (!importar || !!itemId) && !!fecha && fecha <= limite && fecha >= data.anio + '-01-01');
  const sincronizar = $derived(data.sincroniza && !moodle && conNota > 0);
  const datos = $derived({
    id: columna?.id ?? 0, revision: columna?.revision ?? 0,
    docente: data.docente, anio: data.anio, tipo, etapa, fecha, nucleo: nucleo.trim(),
    itemId: moodle ? itemId : null, enviar: false, confirmaColoquio: confirmar && confirmaColoquio,
    filas: filas.map(f => ({ id: f.id, ...f.notas, origen: moodle ? f.origen : null }))
  });

  function editar(id: number, cambio: Edicion) {
    cambios[id] = { ...cambios[id], ...cambio };
    if ('febrero' in cambio || 'coloquio' in cambio) confirmaColoquio = false;
  }

  function cambiarTipo(siguiente: Columna['tipo']) {
    if (siguiente === tipo) return;
    if ((modificadas || nucleo || etapa !== 1 || fecha !== limite || itemId !== null) &&
      !window.confirm('Al cambiar de tipo se reinicia la columna y se descartan los datos sin guardar. ¿Querés continuar?')) return;
    cambios = {};
    confirmaColoquio = false;
    etapa = 1;
    fecha = limite;
    nucleo = '';
    itemId = null;
    tipo = siguiente;
  }

  function avanzar(event: KeyboardEvent & { currentTarget: HTMLInputElement }, campo: Campo) {
    if (!['Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const input = event.currentTarget;
    if (!input.form) return;
    const lista = Array.from(input.form.querySelectorAll<HTMLInputElement>('input[data-campo="' + campo + '"]:enabled'));
    const indice = lista.indexOf(input) + (event.key === 'ArrowUp' || event.shiftKey ? -1 : 1);
    if (lista[indice]) {
      lista[indice].focus();
      lista[indice].select();
    } else input.blur();
  }

  beforeNavigate(({ cancel, willUnload }) => {
    if (redirigiendo) return;
    if (ocupado || (sucia && (willUnload || !window.confirm('Si salís perdés los cambios sin guardar. ¿Querés continuar?')))) cancel();
  });
  afterNavigate(() => {
    cambios = {};
    confirmaColoquio = false;
    busqueda = '';
    anioConsulta = undefined;
    docenteConsulta = undefined;
    tipo = columna?.tipo ?? 'evaluacion';
    nucleo = columna?.nucleo ?? '';
    etapa = columna?.etapa ?? 1;
    fecha = columna?.fecha ?? limite;
    itemId = columna?.itemId ?? null;
  });

  const guardar: SubmitFunction = ({ formData, cancel, submitter }) => {
    const enviar = submitter?.getAttribute('value') === 'sincronizar';
    if (!puedeGuardar || (enviar && !sincronizar)) return cancel();
    formData.set('datos', JSON.stringify({ ...datos, enviar }));
    ocupado = true;
    fallo = '';
    return async ({ result, update }) => {
      try {
        if (result.type === 'error') {
          fallo = 'No pudimos confirmar el guardado. Revisá la conexión y la columna antes de volver a intentarlo.';
        } else {
          redirigiendo = result.type === 'redirect';
          await update({ reset: false });
        }
      } catch {
        fallo = 'No pudimos actualizar la planilla. Comprobá si se guardó la columna antes de volver a enviarla.';
      } finally {
        ocupado = false;
        redirigiendo = false;
      }
      await tick();
      if (fallo) aviso?.focus();
    };
  };
</script>

<svelte:head>
  <title>Notas sumativas · {data.curso.nombre} — Legajo</title>
</svelte:head>

<div class="planilla">
  <header>
    <div class="linea">
      <a href={curso}>← Volver al curso</a>
      {#if data.docente}
        <a href={curso + '/promedio' + consulta}>Notas y promedio →</a>
      {/if}
    </div>
    <p class="materia">{data.curso.nombre}</p>
    <div class="linea">
      <h1>Notas sumativas</h1>
      {#if !editable}<span class="marca">Solo lectura</span>{/if}
    </div>
  </header>

  <form method="GET" action={ruta} class="filtros">
    <label>Docente
      <select name="docente" disabled={!data.docentes.length || cambiaAnio || ocupado}
        onchange={e => docenteConsulta = Number(e.currentTarget.value)}>
        {#if !data.docente}<option disabled selected>Sin registros</option>{/if}
        {#each data.docentes as d}
          <option value={d.id} selected={d.id === data.docente}>{d.nombre}</option>
        {/each}
      </select>
    </label>
    <label>Ciclo lectivo
      <input type="number" min="2000" max={data.hoy.slice(0, 4)} name="anio" value={data.anio} required
        oninput={e => anioConsulta = e.currentTarget.valueAsNumber} disabled={ocupado} />
    </label>
    <button disabled={ocupado}>Consultar</button>
    {#if otraConsulta}<p class="ayuda">Consultá para cambiar la planilla o restablecé los filtros antes de guardar. Al cambiar de año se actualiza la lista de docentes.</p>{/if}
  </form>

  {#if data.docente}
    <section class="panel">
      <div class="linea">
        <div>
          <h2>Por núcleo de aprendizaje</h2>
          <p class="ayuda">{alumnos.length} estudiantes · {data.columnas.length} columnas</p>
        </div>
        {#if editable}
          {#if nueva}
            <button type="button" onclick={() => document.getElementById('notas')?.scrollIntoView()}>Nueva columna ↓</button>
          {:else}
            <a class="boton" href={enlace(0)}>+ Nueva columna</a>
          {/if}
        {/if}
      </div>
      {#if data.columnas.length}
        <p class="ayuda">Elegí el encabezado de una columna para {editable ? 'cargar o revisar' : 'consultar'} las notas y recuperatorios de ese núcleo.</p>
        <input class="buscar" type="search" placeholder="Buscar estudiante en el resumen" aria-label="Buscar estudiante en el resumen" bind:value={busqueda} />
        <div class="tabla matriz">
          <table aria-label="Notas vigentes por núcleo de aprendizaje">
            <thead>
              <tr>
                <th scope="col" class="fijo" rowspan="2">Estudiante</th>
                {#each grupos as grupo}
                  <th scope="colgroup" colspan={grupo.length}>{grupo[0].nucleo}</th>
                {/each}
              </tr>
              <tr>
                {#each grupos as grupo}
                  {#each grupo as c (c.id)}
                    <th scope="col" class:activa={data.seleccion === c.id}>
                      {#if data.seleccion === c.id}
                        <button type="button" onclick={() => document.getElementById('notas')?.scrollIntoView()}>
                          {tipos[c.tipo]} ↓<small>{dia(c.fecha)} · Etapa {c.etapa}</small>
                        </button>
                      {:else}
                        <a href={enlace(c.id)}>{tipos[c.tipo]}<small>{dia(c.fecha)} · Etapa {c.etapa}</small></a>
                      {/if}
                    </th>
                  {/each}
                {/each}
              </tr>
            </thead>
            <tbody>
              {#each visibles as a (a.id)}
                <tr>
                  <th scope="row" class="fijo">{a.nombre}</th>
                  {#each grupos as grupo}
                    {#each grupo as c (c.id)}
                      {@const fila = c.filas[a.id]}
                      <td class:activa={data.seleccion === c.id}>
                        <b class:baja={!fila?.bloqueada && pendiente(fila?.vigente)}>{fila?.bloqueada ? '—' : fila?.vigente ?? '—'}</b>
                        <small>{fila?.bloqueada ? 'Revisar origen en Moodle' : fila?.estado || 'Sin nota'}</small>
                      </td>
                    {/each}
                  {/each}
                </tr>
              {:else}
                <tr><td colspan={data.columnas.length + 1}>{busqueda ? 'No hay coincidencias.' : 'No hay estudiantes en la matrícula.'}</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else}
        <p class="ayuda">Todavía no hay notas sumativas para este docente y ciclo.
          {#if editable}Creá una columna por cada evaluación, lección oral o actividad de Moodle que quieras seguir.{/if}
        </p>
      {/if}
    </section>
  {:else}
    <p class="panel">Todavía no hay docentes con evaluaciones en este curso y ciclo.</p>
  {/if}

  <ReglasCordoba />

  {#if nueva || columna}
    <form method="POST" use:enhance={guardar} id="notas" class="panel" aria-busy={ocupado}>
      <p class="ayuda">{data.docentes.find(d => d.id === data.docente)?.nombre} · Ciclo {data.anio}</p>
      {#if fallo}
        <div class="error aviso" role="alert" tabindex="-1" bind:this={aviso}>{fallo}</div>
      {:else if data.guardado && !sucia}
        <div class="info aviso" role="status">{data.guardado}</div>
      {/if}
      <div class="linea">
        <h2>{nueva ? 'Nueva columna' : nucleo}</h2>
        {#if sucia}<span class="marca pendiente">Cambios sin guardar</span>{/if}
      </div>
      {#if nueva}
        <fieldset class="alta" disabled={ocupado}>
          <label>Tipo
            <select value={tipo} onchange={e => {
              cambiarTipo(e.currentTarget.value as Columna['tipo']);
              e.currentTarget.value = tipo;
            }}>
              <option value="evaluacion">Evaluación</option>
              <option value="oral">Lección oral</option>
              <option value="moodle">Moodle</option>
            </select>
          </label>
          <label>Etapa
            <select bind:value={etapa}>
              <option value={1}>1.ª etapa</option>
              <option value={2}>2.ª etapa</option>
            </select>
          </label>
          <label>Fecha
            <input type="date" min={data.anio + '-01-01'} max={limite} required bind:value={fecha} />
          </label>
          <label class="nucleo">Núcleo de aprendizaje
            <input type="text" bind:value={nucleo} minlength="2" maxlength="90" required
              placeholder="Ej. Comparar caudales y justificar las unidades" aria-invalid={repetido}
              onkeydown={e => { if (e.key === 'Enter') e.preventDefault(); }} />
            {#if repetido}
              <span class="error" role="alert">Ya hay una columna para este núcleo. Abrila en el resumen o precisá otro aprendizaje.</span>
            {:else}
              <span class="ayuda">Una columna por núcleo. Indicá el aprendizaje que se recuperaría si queda pendiente.</span>
            {/if}
          </label>
          {#if importar}
            <label class="actividad">Actividad de Moodle
              <select required bind:value={itemId}>
                <option value={null} disabled>Elegí una actividad sin vincular</option>
                {#each data.catalogo as i (i.id)}
                  <option value={i.id}>{i.nombre} · #{i.id}</option>
                {/each}
              </select>
            </label>
            <p class="ayuda actividad">{data.catalogo.length
              ? 'Guardá la columna para traer las notas iniciales. Después podrás cargar las recuperaciones en Legajo.'
              : 'No hay actividades disponibles para vincular. Revisá las actividades ya vinculadas y la conexión con Moodle.'}</p>
          {/if}
        </fieldset>
      {:else}
        <p class="subtitulo">{tipos[tipo]} · {dia(fecha)} · Etapa {etapa}{moodle ? ' · Actividad #' + itemId : ''}</p>
      {/if}

      {#if !importar}
        {#if moodle}
          <p class="aviso info">La nota inicial viene de Moodle. Si el valor es 0 o tiene decimales, el docente define su valoración entera. Las recuperaciones se guardan en Legajo y conservan la nota original en Moodle.</p>
          {#if filas.some(f => f.bloqueada)}
            <p class="aviso pendiente">Las filas marcadas «Revisar origen en Moodle» conservan su historial. Podés guardar las demás mientras se revisan las diferencias.</p>
          {/if}
        {/if}
        <p class="ayuda">Guía numérica para secundaria común. Notas enteras del 1 al 10. Por debajo de 7 se habilita la recuperación del núcleo. Las correcciones deben conservar las notas posteriores.</p>
        <p class="ayuda">La planilla admite coloquios a partir del {dia(inicioDiciembre(data.anio))} y de febrero de {data.anio + 1}, respectivamente. Verificá las fechas de tu institución antes de cargarlos.</p>
        <div class="linea">
          <strong>{conNota} de {alumnos.length} con nota vigente</strong>
          {#if editable}<p class="ayuda">Enter avanza al siguiente estudiante.</p>{/if}
        </div>
        <div class="tabla detalle">
          <table aria-label={'Notas y recuperaciones de ' + (nucleo || 'la nueva columna')}>
            <thead><tr>
              <th scope="col" class="fijo">Estudiante</th>
              <th scope="col">Ausente</th>
              {#each campos as c}
                <th scope="col"><abbr title={c.titulo}>{c.corto}</abbr></th>
              {/each}
              <th scope="col">Vigente</th>
            </tr></thead>
            <tbody>
              {#each filas as f (f.id)}
                <tr class:cambiada={f.modificada} class:invalida={!!f.error}>
                  <th scope="row" class="fijo">
                    {f.nombre}
                    {#if moodle}
                      <small>Moodle · {f.origen == null ? 'Sin nota' : String(f.origen).replace('.', ',')}</small>
                      {#if f.valorar}<small>Valoración docente</small>{/if}
                    {/if}
                    {#if f.error}<small class="error">{f.error}</small>{/if}
                  </th>
                  <td class="ausencia">
                    {#if f.bloqueada}
                      —
                    {:else if editable}
                      <label>
                        <input type="checkbox" checked={f.notas.ausente} disabled={ocupado || (!f.sinInicial && !f.notas.ausente)}
                          aria-label={'Ausente en la instancia inicial · ' + f.nombre}
                          onchange={e => editar(f.id, { ausente: e.currentTarget.checked })} />
                        <span class="movil">Ausente</span>
                      </label>
                    {:else}
                      <span class="movil">Ausente </span>{f.notas.ausente ? 'Sí' : 'No'}
                    {/if}
                  </td>
                  {#each campos as c}
                    <td>
                      <span class="movil">{c.corto}</span>
                      {#if editable && f.habilitado(c.id)}
                        <input type="text" inputmode="numeric" enterkeyhint="next" autocomplete="off" pattern="[1-9]|10"
                          data-campo={c.id} aria-label={c.titulo + ' · ' + f.nombre} aria-invalid={!!f.error}
                          disabled={ocupado} value={f.texto(c.id)}
                          oninput={e => editar(f.id, { [c.id]: e.currentTarget.value })}
                          onkeydown={e => avanzar(e, c.id)} />
                      {:else}
                        <span class="lectura">{f.notas[c.id] ?? '—'}</span>
                      {/if}
                    </td>
                  {/each}
                  <td class="resultado">
                    <span class="movil">Vigente </span>
                    <b class:baja={pendiente(f.resultado?.vigente ?? null)}>{f.resultado?.vigente ?? '—'}</b>
                    <small>{f.bloqueada ? 'Revisar origen en Moodle' : f.resultado?.estado ?? 'Revisar'}</small>
                    {#if f.modificada}<small>Sin guardar</small>
                    {:else if f.previa?.sync}<small>{f.previa.sync}</small>{/if}
                  </td>
                </tr>
              {:else}
                <tr><td colspan="8">No hay estudiantes en la matrícula.</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}

      {#if editable}
        <input name="datos" type="hidden" value={JSON.stringify(datos)} />
        {#if confirmar}
          <label class="confirmacion">
            <input type="checkbox" bind:checked={confirmaColoquio} required disabled={ocupado} />
            <span>Confirmo que concluyeron las instancias de recuperación y que corresponde el coloquio por este núcleo pendiente para cada estudiante con cambios en diciembre o febrero.</span>
          </label>
        {/if}
        {#if sincronizar}
          <p class="ayuda">Al sincronizar, Legajo envía la nota vigente de este núcleo a una columna propia en Moodle.</p>
        {/if}
        <div class="acciones">
          {#if otraConsulta}<p role="status" class="error">Revisá la consulta de docente y ciclo antes de guardar.</p>{/if}
          {#if errores}<p role="alert" class="error">Revisá las filas marcadas antes de guardar.</p>{/if}
          <button type="submit" class:secundario={sincronizar} disabled={!puedeGuardar}>
            {ocupado ? 'Guardando…' : importar ? 'Guardar e importar de Moodle' : 'Guardar en Legajo'}
          </button>
          {#if sincronizar}
            <button type="submit" value="sincronizar" disabled={!puedeGuardar}>Guardar y sincronizar</button>
          {/if}
        </div>
      {/if}
    </form>
  {/if}
</div>
<style>
  .planilla{container-type:inline-size;--uva:#4b2d50;--borde:#e3d6e2;--suave:#fbf6fa;color:#39253c;line-height:1.4}
  .planilla,.panel{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem}
  .panel{background:white;border:1px solid var(--borde);border-radius:1rem;padding:1rem;gap:.8rem}
  .linea,.acciones,.confirmacion{display:flex;align-items:center;gap:.65rem}
  .linea{justify-content:space-between;flex-wrap:wrap}
  .materia,.subtitulo{color:#714873;font-size:.96rem;font-weight:600;margin-top:.4rem}
  h1,h2,.materia,label,.aviso{overflow-wrap:anywhere}
  h1{font-size:clamp(1.5rem,4vw,2rem);line-height:1.2;letter-spacing:-.025em;font-weight:750}
  h2{font-weight:700;color:var(--uva);font-size:1.14rem}
  button,a,.confirmacion,.ausencia label,select,input[type=checkbox]{cursor:pointer;touch-action:manipulation}
  button,a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;font-weight:600;color:var(--uva);font-size:.9rem}
  a:hover{text-decoration:underline;text-underline-offset:3px}
  button,.boton{padding:.55rem 1rem;border-radius:.75rem;background:var(--uva);color:white}
  button:not(:disabled):hover,.boton:hover{box-shadow:inset 0 0 0 2px #ad81a8}
  button:disabled,input:disabled{opacity:.5;cursor:default}
  .secundario{background:white;color:var(--uva);border:1px solid #c4a9c0}
  .alta,.filtros{display:grid;align-items:end;gap:.75rem;min-width:0}
  .filtros{grid-template-columns:minmax(0,1fr) 8rem auto}
  .filtros p,.actividad,.nucleo{grid-column:1/-1}
  .alta{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr)}
  label{display:grid;gap:.3rem;min-width:0;font-size:.86rem;font-weight:600}
  input:not([type=checkbox]),select{width:100%;min-width:0;min-height:44px;background:white;border:1px solid #c4a9c0;border-radius:.65rem;padding:.45rem .6rem;font-size:1rem;font-weight:400;color:#39253c}
  input[type=checkbox]{width:1.3rem;height:1.3rem;flex:none;accent-color:#713f74}
  .buscar{max-width:23rem}
  .ayuda{color:#68536b;font-size:.87rem}
  .marca{padding:.3rem .65rem;border-radius:1rem;color:var(--uva);background:#f5e9f3;font-weight:600;font-size:.82rem}
  .pendiente,.confirmacion{background:#fff3de;color:#784018}
  .aviso,.confirmacion{padding:.8rem 1rem;border-radius:.8rem;font-size:.9rem}
  .aviso,#notas{scroll-margin-top:5rem}
  .aviso.error,.invalida{background:#fff1f2}
  .error{color:#99203a;font-weight:600}
  .info{color:#654867;background:var(--suave)}
  .tabla{overflow:auto;border:1px solid var(--borde);border-radius:.8rem;max-height:60dvh}
  table{width:100%;text-align:center;font-variant-numeric:tabular-nums;font-size:.9rem;border-collapse:separate;border-spacing:0}
  th,td{padding:.55rem .35rem;border-bottom:1px solid var(--borde);overflow-wrap:anywhere}
  th{font-weight:600}
  thead{position:sticky;top:0;z-index:2}
  thead th{color:white;background:var(--uva);font-size:.84rem}
  thead th+th,.matriz thead tr+tr th,.matriz td{border-left:1px solid var(--borde)}
  thead abbr{text-decoration:none}
  .fijo{position:sticky;left:0;z-index:1;text-align:left;padding-inline:.8rem;min-width:9rem;max-width:13rem}
  tbody .fijo{background:var(--suave)}
  tbody tr:last-child>*{border-bottom:none}
  tbody tr:focus-within td,tbody tr:hover td{background:#faf2f9}
  .matriz thead tr+tr th{background:#f4edf4;padding:0}
  .matriz :is(button,a){border-radius:0;background:transparent;color:var(--uva);width:100%;padding:.55rem .4rem;flex-direction:column;min-width:9.6rem;font-size:.86rem}
  .matriz .activa{background:#f8eff7}
  .matriz .activa button{color:white;background:#764873}
  .matriz td{min-width:9.6rem;max-width:13rem}
  small{display:block;font-size:.77rem;font-weight:400}
  td small{color:#665269}
  td b{font-size:1.06rem;color:var(--uva)}
  .baja{color:#98411e}
  .ausencia label{min-height:44px;justify-content:center;place-items:center}
  .detalle td input[type=text]{display:block;margin:auto;min-width:2.8rem;width:3.55rem;padding:.35rem .15rem;text-align:center;scroll-margin-block:5rem}
  .detalle .resultado{min-width:7rem;max-width:11rem}
  .detalle tr.cambiada th{box-shadow:inset .25rem 0 #875780}
  .detalle tr.invalida th{box-shadow:inset .25rem 0 #a73346;background:#fff1f2}
  .lectura{display:inline-block;color:#69516a}
  .acciones{justify-content:flex-end;flex-wrap:wrap;position:sticky;bottom:.4rem;padding:.75rem;background:white;z-index:3;border:1px solid var(--borde);border-radius:.8rem;box-shadow:0 2px 14px #44234112}
  .acciones p{margin-right:auto;font-size:.87rem}
  .movil{display:none}
  @container (max-width:49rem){
    .detalle{overflow:visible;max-height:none;border:none}
    .detalle table,.detalle tbody{display:block}
    .detalle thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
    .detalle tr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;gap:.4rem;border:1px solid var(--borde);border-radius:.8rem;padding:.55rem}
    .detalle tr+tr{margin-top:.65rem}
    .detalle th,.detalle td{border:0;padding:0}
    .detalle .fijo{position:static;grid-column:1/4;background:transparent;min-width:0;max-width:none;padding-inline:.4rem}
    .ausencia{grid-column:4/6}
    .ausencia label,.detalle td.resultado{display:flex;align-items:center;justify-content:flex-end;gap:.35rem}
    .detalle td.resultado{grid-column:1/-1;max-width:none;min-width:0;justify-content:flex-start;flex-wrap:wrap;padding:.25rem .4rem}
    .detalle td input[type=text]{min-width:0;width:100%;max-width:4.7rem;scroll-margin-block:10rem}
    .movil{display:block;font-size:.8rem;color:#674e67;margin-bottom:.15rem}
    .lectura{line-height:44px;font-size:1rem}
    .acciones button{flex:1;min-width:min(12rem,100%)}
  }
  @container (max-width:35rem){
    .panel{padding:.75rem}
    .alta,.filtros{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.6rem}
    .alta label:first-child,.filtros label:first-child{grid-column:1/-1}
    .linea a{font-size:.83rem}
    .matriz .fijo{min-width:6.8rem;max-width:7.8rem;padding:.55rem .35rem;font-size:.82rem}
    .detalle tr{gap:.25rem;padding:.4rem}
    .movil{font-size:.75rem}
    .acciones{padding:.5rem;gap:.45rem}
    .acciones button{font-size:.86rem;flex:1;min-width:0;padding-inline:.4rem}
    .acciones p{flex-basis:100%}
  }
</style>
