<script lang="ts">
  import { untrack } from 'svelte';
  import type { Campo, Fila, Plan } from '$lib/aula/procedimental.js';

  type Estudiante = { id: number; nombre: string; ausente: boolean; tarde: boolean };
  let { alumnos, curso, fecha, inicial, existente, enviar, ocupado }: {
    alumnos: Estudiante[];
    curso: string;
    fecha: string;
    inicial: number[];
    existente: Plan | null;
    enviar: (plan: Plan) => void;
    ocupado: boolean;
  } = $props();

  type Valor = number | boolean;
  type Criterio = { campo: Campo; nombre: string; base: string; opciones: [Valor, string][] };
  const puntos: [number, string][] = [1, 2, 3, 4, 5].map(n => [n, String(n)]);
  const criterios: Criterio[] = [
    { campo: 'tarea', nombre: 'Tarea', base: 'Completa', opciones: [[false, 'No trajo'], [true, 'Completa']] },
    { campo: 'participacion', nombre: 'Participación', base: '5 de 5', opciones: puntos },
    { campo: 'trabajo', nombre: 'Trabajo áulico', base: '5 de 5', opciones: puntos },
    { campo: 'conducta', nombre: 'Conducta', base: '5 de 5', opciones: puntos },
    { campo: 'celular', nombre: 'Uso del celular', base: '0 advertencias', opciones: [[0, '0'], [1, '1'], [2, '2'], [3, '3']] },
    { campo: 'tarde', nombre: 'Llegada tarde', base: 'En horario', opciones: [[true, 'Tarde'], [false, 'En horario']] }
  ];

  // El padre cambia la clave del componente al elegir otra clase o al guardar.
  function iniciar() {
    const guardadas = new Map(existente?.filas.map(f => [f.id, f]));
    return alumnos.map(a => {
      const anterior = guardadas.get(a.id);
      return {
        id: a.id, incluir: !a.ausente && (anterior?.incluir ?? !existente),
        trabajo: anterior?.trabajo ?? 5, conducta: anterior?.conducta ?? 5, tarea: anterior?.tarea ?? true,
        participacion: anterior?.participacion ?? 5, celular: anterior?.celular ?? 0,
        tarde: a.tarde || (anterior?.tarde ?? false)
      };
    });
  }
  let filas = $state(untrack(iniciar));
  let activos = $state<Campo[]>(untrack(() => [...(existente?.activos ?? criterios.map(c => c.campo))]));
  let grupo = $state<number[]>(untrack(() => filas.filter(f => f.incluir && inicial.includes(f.id)).map(f => f.id)));
  let cambios = $state<Partial<Record<Campo, Valor>>>({});
  let filtro = $state('');
  let estado = $state('');
  let confirmado = $state(false);
  let revision: HTMLDialogElement;
  let edicion: HTMLDialogElement;
  const visibles = $derived(criterios.filter(c => activos.includes(c.campo)));
  const puntua = $derived(activos.some(c => c === 'tarea' || c === 'participacion'));
  const pendientes = $derived(visibles.filter(c => cambios[c.campo] !== undefined));
  const enGrupo = $derived(new Set(grupo));
  const incluidas = $derived(filas.filter(f => f.incluir));
  const tardeFija = $derived(alumnos.filter(a => a.tarde && enGrupo.has(a.id)).length);
  const ausentes = $derived(alumnos.filter(a => a.ausente).length);
  const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const lista = $derived.by(() => {
    const nombres = new Map<string, number>();
    for (const a of alumnos) nombres.set(a.nombre, (nombres.get(a.nombre) ?? 0) + 1);
    return alumnos.map((a, i) => ({
      ...a, nombre: (nombres.get(a.nombre) ?? 0) > 1 ? a.nombre + ' · ID ' + a.id : a.nombre, fila: filas[i]
    }));
  });
  const filtrados = $derived(lista.filter(a => normalizar(a.nombre).includes(normalizar(filtro))));
  const seleccionables = $derived(filtrados.filter(a => a.fila.incluir));
  const todos = $derived(seleccionables.length > 0 && seleccionables.every(a => enGrupo.has(a.id)));
  const seleccion = $derived(lista.filter(a => enGrupo.has(a.id)));
  const puedeRevisar = $derived(!ocupado && !grupo.length && !pendientes.length && !!activos.length && !!incluidas.length);
  const puedeAplicar = $derived(!ocupado && !!grupo.length && pendientes.some(c => c.campo !== 'tarde' || tardeFija < grupo.length));

  function excepcion(f: Fila, campo: Campo) {
    if (campo === 'tarea') return f.tarea === false;
    if (campo === 'tarde') return f.tarde === true;
    if (campo === 'celular') return !!f.celular;
    return f[campo] !== 5;
  }
  function mostrar(f: Fila, c: Campo) {
    if (c === 'tarea') return f.tarea ? 'Completa' : 'No trajo';
    if (c === 'tarde') return f.tarde ? 'Tarde' : 'En horario';
    if (c === 'celular') return f.celular + (f.celular === 1 ? ' aviso' : ' avisos');
    return f[c] + '/5';
  }
  const revisadas = $derived(incluidas.filter(f => visibles.some(c => excepcion(f, c.campo))).length);

  function activar(c: Campo) {
    if (activos.includes(c)) {
      activos = activos.filter(k => k !== c);
      delete cambios[c];
    } else {
      activos = [...activos, c];
    }
    estado = '';
  }

  function seleccionar(ids: number[], sumar: boolean) {
    const conjunto = new Set(grupo);
    for (const id of ids) {
      if (sumar) conjunto.add(id);
      else conjunto.delete(id);
    }
    grupo = [...conjunto];
    if (!grupo.length) cambios = {};
    estado = '';
  }

  function limpiar() {
    cambios = {};
    grupo = [];
    estado = '';
    edicion.close();
  }

  function aplicar(excluir = false) {
    if (ocupado || !grupo.length || (excluir ? pendientes.length : !puedeAplicar)) return;
    for (const a of seleccion) {
      if (excluir) a.fila.incluir = false;
      else for (const { campo } of pendientes) {
        if (campo !== 'tarde' || !a.tarde) Object.assign(a.fila, { [campo]: cambios[campo] });
      }
    }
    const cantidad = grupo.length;
    limpiar();
    estado = (excluir ? 'Sin evaluar' : 'Cambios aplicados') + ' · ' + cantidad + (cantidad === 1 ? ' estudiante.' : ' estudiantes.');
  }

  function guardar() {
    if (!confirmado || !puedeRevisar) return;
    const salida = filas.map(f => {
      const fila: Fila = { ...f };
      for (const { campo } of criterios) {
        if (!fila.incluir || !activos.includes(campo)) fila[campo] = null;
      }
      return fila;
    });
    revision.close();
    confirmado = false;
    enviar({ activos: visibles.map(c => c.campo), filas: salida });
  }
</script>

{#snippet editor()}
  <div class="edicion">
    <div class="bar">
      <h3>{grupo.length ? 'Editar grupo (' + grupo.length + ')' : 'Editar grupo'}</h3>
      {#if grupo.length}<button type="button" class="link" onclick={limpiar}>Limpiar selección</button>{/if}
    </div>
    {#if grupo.length}
      <p class="nombres">{seleccion.map(a => a.nombre).join(' · ')}</p>
    {:else}
      <p>Marcá a quienes tuvieron un desempeño distinto o recibieron un aviso.</p>
    {/if}
    <p class="ayuda">Tocá uno o más valores. El resto se conserva. Volvé a tocar un valor para quitarlo.</p>
    {#each visibles as c (c.campo)}
      <fieldset class="opciones" disabled={!grupo.length || ocupado || (c.campo === 'tarde' && tardeFija === grupo.length)}>
        <legend>{c.nombre}{c.campo === 'celular' ? ' · advertencias' : ''}</legend>
        <div class="series">
          {#each c.opciones as [valor, etiqueta]}
            <button type="button" aria-pressed={cambios[c.campo] === valor}
              onclick={() => {
                if (cambios[c.campo] === valor) delete cambios[c.campo];
                else cambios[c.campo] = valor;
              }}>{etiqueta}</button>
          {/each}
        </div>
      </fieldset>
    {/each}
    {#if activos.includes('tarde') && tardeFija}
      <p class="aviso">Preceptoría ya registró {tardeFija === 1 ? 'una tardanza' : tardeFija + ' tardanzas'} en este grupo. Se conservan esos registros.</p>
    {/if}
    {#if pendientes.length}
      <button type="button" class="link" onclick={() => cambios = {}}>Descartar cambios del grupo</button>
    {/if}
    <button type="button" class="primario" disabled={!puedeAplicar} onclick={() => aplicar()}>
      {grupo.length ? 'Aplicar a ' + grupo.length + (grupo.length === 1 ? ' estudiante' : ' estudiantes') : 'Aplicar al grupo'}
    </button>
    <button type="button" class="secundario" disabled={ocupado || !grupo.length || !!pendientes.length} onclick={() => aplicar(true)}>Dejar al grupo sin evaluar</button>
  </div>
{/snippet}

<section class="planilla" aria-label="Planilla de clase">
  <fieldset disabled={ocupado} class="secciones">
    <div class="tarjeta inicio">
      <div class="bar">
        <h2>Criterios de la clase</h2>
        <span class="ayuda">{activos.length} de {criterios.length} activos</span>
      </div>
      <p>Activá lo que observaste. Estos valores se proponen para toda la clase, salvo las excepciones que marques.</p>
      <div class="criterios">
        {#each criterios as c (c.campo)}
          {@const activo = activos.includes(c.campo)}
          <button type="button" role="switch" aria-checked={activo} aria-label={c.nombre}
            onclick={() => activar(c.campo)}>
            <span class="palanca"></span>
            <strong>{c.nombre}</strong>
            <span>{activo ? c.base : 'Sin evaluar'}</span>
          </button>
        {/each}
      </div>
      <p class="ayuda"><strong>Solo tarea y participación cuentan para la nota.</strong> Trabajo áulico, conducta, celular y tardanzas sirven para seguimiento. Se toman las ausencias públicas de Preceptoría y, en el primer bloque, las tardanzas públicas. Si falta alguien más, marcalo sin evaluar.</p>
      {#if existente}
        <p class="aviso">Estás editando una clase guardada. Revisá los valores anteriores. Los estudiantes nuevos quedan sin evaluar hasta que los incluyas.</p>
      {/if}
    </div>

    <div class="trabajo">
      <section class="tarjeta">
        <div class="cabecera">
          <div class="bar">
            <h2>Estudiantes ({lista.length})</h2>
            <span class="ayuda">{grupo.length} en el grupo</span>
          </div>
          <input type="search" aria-label="Buscar estudiante" placeholder="Buscar estudiante" bind:value={filtro} />
          <div class="bar">
            <label class="marcar">
              <input type="checkbox" checked={todos} disabled={!seleccionables.length}
                onchange={() => seleccionar(seleccionables.map(a => a.id), !todos)} />
              {filtro ? 'Marcar resultados' : 'Marcar a todos'}
            </label>
            {#if grupo.length}<button type="button" class="link compacto" onclick={limpiar}>Limpiar selección</button>{/if}
          </div>
        </div>
        <div class="nomina">
          {#each filtrados as a (a.id)}
            {@const f = a.fila}
            {@const diferencias = visibles.filter(c => excepcion(f, c.campo))}
            <div class="fila" class:elegida={enGrupo.has(a.id)}>
              <label class="marcar">
                <input type="checkbox" aria-label={a.nombre} checked={enGrupo.has(a.id)}
                  disabled={!f.incluir} onchange={() => seleccionar([a.id], !enGrupo.has(a.id))} />
                <span>
                  <strong>{a.nombre}</strong>
                  <span class="datos">
                    {#if a.ausente}Ausente · Preceptoría
                    {:else if !f.incluir || !activos.length}Sin evaluar
                    {:else if diferencias.length}
                      {#each diferencias as c}
                        <span class="detalle">{c.campo === 'tarde' ? '' : c.nombre + ' '}{mostrar(f, c.campo)}{c.campo === 'tarde' && a.tarde ? ' · Preceptoría' : ''}</span>
                      {/each}
                    {:else}
                      {puntua ? 'Óptimo' : 'Sin avisos'}
                    {/if}
                  </span>
                </span>
              </label>
              {#if !a.ausente}
                <button type="button" class="link" aria-label={(f.incluir ? 'Dejar sin evaluar a ' : 'Incluir a ') + a.nombre}
                  onclick={() => { seleccionar([a.id], false); f.incluir = !f.incluir; }}>
                  {f.incluir ? 'Sin evaluar' : 'Incluir'}
                </button>
              {/if}
            </div>
          {:else}
            <p class="vacio">{lista.length ? 'No hay coincidencias.' : 'El curso no tiene estudiantes activos.'}</p>
          {/each}
        </div>
      </section>
      <aside class="tarjeta ancho">{@render editor()}</aside>
    </div>

    <div class="pie">
      <div aria-live="polite" class="balance">
        <strong>{incluidas.length} incluidos · {filas.length - incluidas.length} sin evaluar</strong>
        {#if !activos.length}
          <p>Activá al menos un criterio.</p>
        {:else if grupo.length}
          <p>{pendientes.length ? 'Hay cambios pendientes.' : 'Aplicá valores o limpiá la selección para revisar.'}</p>
        {:else if estado}
          <p>{estado}</p>
        {/if}
      </div>
      {#if grupo.length}
        <button type="button" class="primario compacto" onclick={() => edicion.showModal()}>Editar grupo ({grupo.length})</button>
      {/if}
      <button type="button" class="primario" disabled={!puedeRevisar} onclick={() => { confirmado = false; revision.showModal(); }}>
        {ocupado ? 'Guardando…' : 'Revisar clase'}
      </button>
    </div>
  </fieldset>

  <dialog bind:this={edicion} aria-label="Editar grupo" class="grupo">
    <button type="button" class="link volver" onclick={() => edicion.close()}>← Volver a la lista</button>
    {@render editor()}
  </dialog>

  <dialog bind:this={revision} aria-labelledby="titulo-revision">
    <div class="resumen">
      <h2 id="titulo-revision">Revisar clase</h2>
      <p>{curso} · {fecha.split('-').reverse().join('/')}</p>
      <p>{incluidas.length - revisadas} con los valores propuestos · {revisadas} con cambios o avisos · {filas.length - incluidas.length} sin evaluar ({ausentes} por ausencia).</p>
      <div class="tabla">
        <table>
          <thead><tr>
            <th scope="col">Estudiante</th>
            {#each visibles as c}<th scope="col">{c.nombre}</th>{/each}
          </tr></thead>
          <tbody>
            {#each lista as a (a.id)}
              <tr>
                <th scope="row">{a.nombre}</th>
                {#if a.fila.incluir}
                  {#each visibles as c}
                    <td class:distinto={excepcion(a.fila, c.campo)}>{mostrar(a.fila, c.campo)}</td>
                  {/each}
                {:else}
                  <td colspan={visibles.length || 1}>{a.ausente ? 'Ausente' : 'Sin evaluar'}</td>
                {/if}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <label class="marcar confirmar">
        <input type="checkbox" bind:checked={confirmado} />
        <span>Confirmo las excepciones y {puntua ? 'el desempeño óptimo de los demás en los criterios evaluados' : 'los avisos del grupo'}. Revisé quiénes quedan sin evaluar.</span>
      </label>
      <div class="acciones">
        <button type="button" class="secundario" onclick={() => revision.close()}>Volver a editar</button>
        <button type="button" class="primario" disabled={!confirmado || !puedeRevisar} onclick={guardar}>{existente ? 'Actualizar clase' : 'Guardar clase'}</button>
      </div>
    </div>
  </dialog>
</section>
<style>
  .planilla{container-type:inline-size;--uva:#4b2d50;--borde:#e4d7e3;--suave:#fbf6fa;color:#362538;font-size:.92rem;line-height:1.4}
  .planilla :is(button,label,input[type="checkbox"]){cursor:pointer;touch-action:manipulation}
  button{font-weight:600;min-height:44px;border-radius:.75rem;padding:.5rem .7rem}
  button:disabled,fieldset:disabled button, input:disabled{opacity:.48;cursor:default}
  .link{color:#713f74;font-size:.83rem;text-decoration:underline;text-underline-offset:3px}
  button:not(:disabled):hover{box-shadow:inset 0 0 0 2px #ac82a4}
  .primario{background:var(--uva);color:#fff}
  .secundario{border:1px solid #c4a9c0;color:var(--uva);background:white}
  input[type=checkbox]{width:1.3rem;height:1.3rem;flex:none;accent-color:var(--uva)}
  input[type=search]{font-size:1rem;border:1px solid #c4a9c0;border-radius:.65rem;min-height:44px;padding:.5rem .8rem;width:100%}
  .secciones,.trabajo,.edicion,.resumen{display:grid;gap:1rem;min-width:0}
  .trabajo{grid-template-columns:minmax(0,1fr) minmax(18rem,32%);align-items:start}
  .tarjeta,.pie{background:white;border:1px solid var(--borde);border-radius:1rem;min-width:0}
  .inicio{display:grid;gap:.65rem;padding:1rem}
  .bar,.pie,.marcar,.fila,.series,.acciones{display:flex;align-items:center;gap:.6rem}
  .bar,.pie,.fila{justify-content:space-between}
  .bar{flex-wrap:wrap}
  .ayuda,.datos,.balance p{font-size:.82rem;color:#665369}
  h2,h3{font-weight:700;font-size:1.06rem;color:var(--uva)}
  .criterios{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.5rem}
  .criterios button{display:grid;gap:.25rem;text-align:left;font-weight:400;color:#68596b;border:1px solid var(--borde);font-size:.84rem}
  .criterios strong{font-size:.9rem}
  .criterios button[aria-checked=true]{background:var(--suave);color:var(--uva);border-color:#c6a5c4}
  .palanca{display:block;border-radius:1rem;background:#756b77;padding:3px;width:2.4rem}
  .palanca::after{content:"";display:block;width:1rem;height:1rem;border-radius:50%;background:white}
  [aria-checked=true] .palanca{background:#703973}
  [aria-checked=true] .palanca::after{margin-left:auto}
  .aviso,.detalle{background:#fff3de;color:#784018;border-radius:.45rem}
  .aviso{padding:.7rem;font-size:.85rem}
  .cabecera{padding:.85rem 1rem .4rem;display:grid;gap:.45rem}
  .marcar{flex:1;min-height:44px;min-width:0;overflow-wrap:anywhere}
  .fila{padding:.25rem .75rem .25rem 1rem;border-top:1px solid #f1e6f1;scroll-margin-block:6rem}
  .fila .marcar{padding:.35rem 0}
  .fila .link{min-width:6.2rem;padding:.4rem}
  .elegida{background:#f7ebf5;box-shadow:inset 4px 0 var(--uva)}
  .datos{display:flex;align-items:center;gap:.25rem;flex-wrap:wrap;margin-top:.2rem}
  .detalle{padding:.12rem .35rem;font-size:.8rem}
  .vacio{padding:1rem}
  aside{position:sticky;top:5rem;max-height:calc(100dvh - 12rem);overflow:auto}
  .edicion{padding:1rem;gap:.65rem}
  .nombres{max-height:5rem;overflow:auto;color:var(--uva);font-size:.85rem;font-weight:600;overflow-wrap:anywhere}
  .opciones{min-width:0}
  .opciones legend{font-weight:600;font-size:.86rem;margin-bottom:.3rem}
  .series{gap:.28rem}
  .series button{flex:1;border:1px solid #cfb8d0;border-radius:.6rem;color:var(--uva);padding:.3rem .1rem}
  .series button[aria-pressed=true]{background:var(--uva);color:white;font-weight:700;border-color:var(--uva)}
  .pie{padding:.75rem 1rem;position:sticky;bottom:.4rem;box-shadow:0 2px 16px #381a3b18;z-index:2}
  .pie button{padding-inline:1.3rem}
  dialog{color:inherit;margin:auto;background:white;padding:0;width:min(60rem,94vw);max-height:92dvh;border-radius:1rem}
  dialog::backdrop{background:#2410259c}
  .grupo{width:min(24rem,94vw)}
  .volver{margin-left:.35rem}
  .resumen{padding:1rem;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:.7rem}
  .tabla{overflow:auto;max-height:44dvh;border:1px solid var(--borde);border-radius:.75rem}
  table{width:100%;font-size:.85rem;text-align:center;white-space:nowrap;font-variant-numeric:tabular-nums}
  th,td{padding:.65rem;border-bottom:1px solid var(--borde)}
  th{font-weight:600}
  thead th{position:sticky;top:0;background:var(--uva);color:white;z-index:1}
  th:first-child{position:sticky;left:0;text-align:left;white-space:normal;min-width:7rem}
  thead th:first-child{z-index:2}
  tbody th{background:var(--suave)}
  .distinto{background:#fff3de;color:#703a14;font-weight:600}
  .confirmar{background:var(--suave);border-radius:.7rem;padding:.8rem}
  .acciones button{flex:1}
  .compacto{display:none}
  @container (max-width: 56rem){.criterios{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @container (max-width: 43rem){
    .trabajo{grid-template-columns:minmax(0,1fr)}
    .ancho{display:none}
    .compacto{display:block}
    .pie{flex-wrap:wrap;padding:.7rem;gap:.4rem}
    .balance{width:100%;font-size:.85rem}
    .pie button{padding-inline:.5rem;flex:1}
    .fila{padding-inline:.65rem}
    .edicion{padding:.75rem}
  }
  @container (max-width: 25rem){.criterios{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
