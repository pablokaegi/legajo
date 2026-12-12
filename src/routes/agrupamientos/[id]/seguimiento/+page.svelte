<script lang="ts">
  import { enhance } from '$app/forms';
  import { afterNavigate, invalidateAll } from '$app/navigation';
  import type { SubmitFunction } from '@sveltejs/kit';
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
  let enlace = $state<{ alumno: number; url: string } | null>(null);
  let ocupado = $state(false);
  let copiado = $state(false);
  let aviso = $state('');
  let problema = $state('');
  let filtro = $state('');
  let elegido = $state(0);
  let listo = $state(false);

  const respuestas = [
    { id: 'funciono', texto: 'Funcionó' },
    { id: 'regular', texto: 'En parte' },
    { id: 'no_funciono', texto: 'No funcionó' }
  ];
  const etiqueta = (v: string | null) => respuestas.find(o => o.id === v)?.texto ?? 'Sin respuesta';
  const fecha = (s: string) => s.split('-').reverse().join('/');
  const nombreGrupo = (tipo: string) => tipo === 'bancos' ? 'Banco' : 'Grupo';
  const totales = $derived(data.filas.filter(f => f.respondio).length);
  const mostrar = $derived(data.filas.filter(a => a.nombre.toLowerCase().includes(filtro.trim().toLowerCase())));
  const estudiante = $derived(data.privado?.padron.find(a => a.id === elegido) ?? data.privado?.padron[0]);
  const detalle = $derived(estudiante ? data.privado?.detalle[estudiante.id] : null);
  const usado = $derived(enlace ? data.filas.find(f => f.id === enlace?.alumno && f.vigente) : null);
  const mensaje = $derived(enlace ? 'La escuela te invita a responder una encuesta breve sobre cómo trabajaste en clase. El enlace es personal y admite una respuesta. No lo reenvíes.\n' + enlace.url : '');

  afterNavigate(() => {
    listo = true;
    elegido = 0;
    filtro = '';
    aviso = problema = '';
    enlace = null;
  });

  // Conservar el enlace sólo en la memoria de esta vista. Evitar que la clave
  // llegue al historial de navegación o a los resultados de una carga posterior.
  const enviar: SubmitFunction = ({ cancel, action }) => {
    if (ocupado) return cancel();
    ocupado = true;
    enlace = null;
    copiado = false;
    aviso = problema = '';
    const actual = data.id;
    return async ({ result, update }) => {
      try {
        if (actual !== data.id) return;
        if (result.type === 'redirect') return await update();
        if (result.type !== 'success') {
          problema = result.type === 'failure' && typeof result.data?.error === 'string'
            ? result.data.error : 'No se pudo completar la operación.';
          return;
        }
        await invalidateAll();
        if (actual !== data.id) return;
        const r = result.data;
        if (action.search === '?/generar' && typeof r?.clave === 'string' && typeof r.alumno === 'number') {
          const url = new URL('/responder-agrupacion/encuesta', window.location.origin);
          url.hash = r.clave;
          enlace = { alumno: r.alumno, url: url.href };
        } else if (typeof r?.mensaje === 'string') aviso = r.mensaje;
      } finally {
        ocupado = false;
      }
    };
  };

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensaje);
      copiado = true;
    } catch {
      problema = 'Seleccioná el enlace para copiarlo manualmente.';
    }
  }
</script>

<svelte:head>
  <title>Seguimiento · {data.titulo} — Legajo</title>
  <meta name="robots" content="noindex,nofollow,noarchive" />
</svelte:head>

<div class="seguimiento">
  <header>
    <a href="/agrupamientos/{data.id}">← Volver a la agrupación</a>
    <h1>Seguimiento de {data.tipo === 'bancos' ? 'bancos' : 'grupos'}</h1>
    <p>{data.cursoNombre} · {data.titulo}</p>
    <p class="secundario">{fecha(data.fecha)}{data.hasta ? ' al ' + fecha(data.hasta) : ''}</p>
  </header>

  {#if data.privado}
    <section class="panel reservado">
      <div class="fila">
        <h2>Seguimiento individual</h2>
        <span class="marca">Gabinete y administración</span>
      </div>
      {#if estudiante && detalle}
        <label>Estudiante
          <select value={estudiante.id} onchange={e => elegido = Number(e.currentTarget.value)}>
            {#each data.privado.padron as a (a.id)}
              <option value={a.id}>{a.nombre}</option>
            {/each}
          </select>
        </label>
        {#if data.privado.criterio === 'afinidad'}
          {@const nominacion = data.privado.modoVoto === 'nominacion'}
          <p class="secundario">{nominacion ? 'El número indica el orden de elección.' : 'Puntajes de 1 a 5. Cada estudiante recibió una muestra de compañeros.'} La falta de un dato no indica rechazo.</p>
          <div class="columnas">
            {#each [{ titulo: 'Emitidas', filas: detalle.emitidas }, { titulo: 'Recibidas', filas: detalle.recibidas }] as bloque}
              <div>
                <h3>{bloque.titulo}</h3>
                <ul>
                  {#each bloque.filas as v}
                    <li class="fila"><span>{v.nombre}</span><b>{nominacion ? 'N.º ' + v.orden : v.puntaje + '/5'}</b></li>
                  {:else}
                    <li class="secundario">Sin datos</li>
                  {/each}
                </ul>
              </div>
            {/each}
          </div>
          <div class="separacion">
            <h3>Pedidos de no compartir</h3>
            <p>De {estudiante.nombre} · {detalle.pideSepararse ?? 'Sin pedidos'}</p>
            <p>Recibidos · {detalle.pidieronSepararse.join(', ') || 'Sin pedidos'}</p>
          </div>
        {/if}
        <div>
          <h3>Respuesta de cierre</h3>
          <p>{etiqueta(detalle.respuesta)}</p>
          {#if detalle.comentario}<p class="texto">{detalle.comentario}</p>{/if}
        </div>
        <details>
          <summary>Historial de agrupaciones del curso ({detalle.historial.length})</summary>
          <ul>
            {#each detalle.historial as h}
              <li><b>{fecha(h.fecha)} · {h.titulo}</b>
                <p>{nombreGrupo(h.tipo)} con {h.companeros.join(', ') || 'ningún otro integrante de la matrícula actual'}</p>
              </li>
            {:else}
              <li>Sin agrupaciones anteriores confirmadas.</li>
            {/each}
          </ul>
        </details>
      {:else}
        <p>No hay estudiantes activos de esta agrupación.</p>
      {/if}
    </section>
  {/if}

  {#if aviso}<p role="status" class="exito">{aviso}</p>{/if}
  {#if problema}<p role="alert" class="problema">{problema}</p>{/if}

  <section class="panel">
    <div class="fila">
      <h2>Encuesta de cierre</h2>
      {#if data.grupoId}<span class="marca">{totales} de {data.filas.length} respuestas</span>{/if}
    </div>
    {#if !data.grupoId}
      <p>Primero hay que confirmar la distribución de estudiantes.</p>
    {:else}
      {#if data.fin}
        <p class="secundario">Generá un enlace por estudiante. Enviáselo por privado. Vence a los siete días o al responder. Si generás otro, el anterior deja de funcionar.</p>
      {:else}
        <p class="secundario">Podrás crear enlaces y registrar la valoración del equipo cuando termine el período.</p>
      {/if}
      {#if data.filas.length}
        <label>Buscar estudiante
          <input type="search" bind:value={filtro} placeholder="Nombre o apellido" />
        </label>
      {/if}
      {#each mostrar as a (a.id)}
        <div class="alumno">
          <div class="fila">
            <div>
              <b>{a.nombre}</b>
              <p class="secundario">{nombreGrupo(data.tipo)} {a.grupo}
                {#if data.fin} · {a.respondio ? 'Respondió' : a.vigente ? 'Enlace vigente' : 'Sin enlace'}{/if}
              </p>
            </div>
            {#if data.fin && !a.respondio}
              <div class="acciones">
                {#if a.vigente}
                  <form method="POST" action="?/revocar" use:enhance={enviar}>
                    <input type="hidden" name="alumno" value={a.id} />
                    <input type="hidden" name="grupoId" value={data.grupoId} />
                    <button class="alterno" disabled={ocupado || !listo} aria-label="Desactivar enlace de {a.nombre}">Desactivar</button>
                  </form>
                {/if}
                {#if enlace?.alumno !== a.id}
                  <form method="POST" action="?/generar" use:enhance={enviar}>
                    <input type="hidden" name="alumno" value={a.id} />
                    <input type="hidden" name="grupoId" value={data.grupoId} />
                    {#if a.vigente}<input type="hidden" name="renovar" value="si" />{/if}
                    <button disabled={ocupado || !listo} aria-label="{a.vigente ? 'Reemplazar' : 'Generar'} enlace de {a.nombre}">
                      {a.vigente ? 'Reemplazar enlace' : 'Generar enlace'}
                    </button>
                  </form>
                {/if}
              </div>
            {/if}
          </div>
          {#if enlace && usado?.id === a.id}
            <section class="enlace">
              <h3>Enlace personal de {a.nombre}</h3>
              <p>Elegí solo su chat. El mensaje no contiene nombres, puntajes ni datos del grupo. Cualquiera que tenga el enlace puede responder una vez.</p>
              <input aria-label="Enlace individual" readonly value={enlace.url} onfocus={e => e.currentTarget.select()} />
              <div class="acciones">
                <button class="wa" onclick={() => window.open('https://wa.me/?text=' + encodeURIComponent(mensaje), '_blank', 'noopener,noreferrer')}>Abrir WhatsApp</button>
                <button class="alterno" onclick={copiar}>{copiado ? 'Copiado' : 'Copiar mensaje'}</button>
                <button class="alterno" onclick={() => enlace = null}>Ocultar</button>
              </div>
              <p>Este enlace solo se muestra ahora. Una vez oculto tendrás que generar otro si lo necesitás.</p>
            </section>
          {/if}
        </div>
      {:else}
        <p>{filtro ? 'Sin coincidencias.' : 'No hay estudiantes activos de esta agrupación.'}</p>
      {/each}
    {/if}
  </section>

  {#if data.fin && data.grupoId && data.filas.length}
    <section class="panel">
      <h2>Valoración del equipo</h2>
      {#if data.evaluado && !data.privado}
        <p>El equipo ya registró una valoración. Su contenido está reservado al gabinete y administración.</p>
      {:else}
        <form method="POST" action="?/evaluar" class="valoracion" use:enhance={enviar}>
          <input type="hidden" name="grupoId" value={data.grupoId} />
          <label>¿Cómo funcionó la distribución para el curso?
            <select name="evaluacion" required>
              <option value="" disabled selected={!data.privado?.adulto?.evaluacion}>Elegí una opción</option>
              {#each respuestas as o}
                <option value={o.id} selected={data.privado?.adulto?.evaluacion === o.id}>{o.texto}</option>
              {/each}
            </select>
          </label>
          <label>Comentario para gabinete y administración (opcional)
            <textarea name="nota" rows="3" maxlength="1000" value={data.privado?.adulto?.nota ?? ''}></textarea>
          </label>
          <button disabled={ocupado}>{data.evaluado ? 'Actualizar valoración' : 'Guardar valoración'}</button>
        </form>
      {/if}
    </section>
  {/if}
</div>

<style>
  .seguimiento{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;--borde:#e7dbe6;--uva:#4b2d50;color:#362538;font-size:.93rem;line-height:1.5;overflow-wrap:anywhere;container-type:inline-size}
  h1,h2,h3{font-weight:700;color:var(--uva)}
  h1{font-size:1.45rem}
  h2{font-size:1.12rem}
  h3{font-size:.97rem}
  a,summary{color:var(--uva);font-weight:600;cursor:pointer;padding-block:.65rem;min-height:44px}
  a{display:inline-block;text-decoration:underline;text-underline-offset:3px}
  .panel,.enlace,.valoracion{display:grid;gap:.8rem;grid-template-columns:minmax(0,1fr)}
  .panel{background:white;border:1px solid var(--borde);border-radius:1rem;padding:1rem}
  .reservado{border-top:4px solid var(--uva)}
  .secundario{font-size:.85rem;color:#6b596c}
  .fila,.acciones{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
  .fila{justify-content:space-between}
  .marca{border-radius:1rem;padding:.3rem .65rem;font-size:.8rem;color:var(--uva);background:#f6edf5;font-weight:600}
  .columnas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
  li,.alumno{border-top:1px solid var(--borde);padding:.62rem 0}
  .alumno{padding-bottom:0}
  .texto{white-space:pre-wrap;margin-top:.4rem}
  .enlace,.separacion,.texto,.problema,.exito{padding:.8rem;border-radius:.7rem;background:#fbf6fa;font-size:.88rem}
  .problema{background:#fff2e4;color:#84370d}
  .enlace,.exito{background:#eef9f2;color:#184c38}
  .enlace{margin-top:.75rem}
  label{display:grid;gap:.4rem;font-weight:600;font-size:.88rem}
  input,select,textarea{width:100%;min-width:0;border:1px solid #c7aec3;border-radius:.67rem;background:white;color:#362538;padding:.55rem .7rem;min-height:44px;font-size:1rem;font-weight:400}
  button{background:var(--uva);font-size:.88rem;color:white;border-radius:.7rem;padding:.6rem .9rem;min-height:44px;cursor:pointer;font-weight:600;touch-action:manipulation}
  button.wa{background:#18583d}
  button.alterno{color:var(--uva);background:white;border:1px solid #c7aec3}
  button:disabled{opacity:.5;cursor:default}
  button:not(:disabled):hover{box-shadow:inset 0 0 0 2px #ab87a9}
  @container(max-width:32rem){
    .columnas{grid-template-columns:1fr}
    .acciones{flex:1 0 100%}
    .acciones>*{flex:1}
    .acciones form button{width:100%}
    button{padding:.55rem}
  }
</style>
