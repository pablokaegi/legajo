<script lang="ts">
  import { enhance } from '$app/forms';
  import { page } from '$app/state';
  import { avisoSalida } from '$lib/salidas.js';
  import CompartirFamilia from '$lib/components/CompartirFamilia.svelte';
  import FichaSalida from '../FichaSalida.svelte';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
  const institucion = $derived(data.institucion);
  const salida = $derived(data.salida);
  const recibidas = $derived(data.autorizaciones.filter(a => a.recibido).length);
  const estados: Record<string, string> = {
    borrador: 'Borrador', aprobado: 'Aprobada', realizado: 'Realizada', cancelado: 'Cancelada'
  };
  let busqueda = $state('');
  let seleccion = $state<number[]>([]);
  const alumnos = $derived(data.disponibles.filter(a => a.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())));
  $effect(() => { void data.salida.id; seleccion = []; busqueda = ''; });
</script>

<svelte:head><title>{salida.titulo} — Legajo</title></svelte:head>

<!-- VISTA IMPRESIÓN -->
{#if data.imprimir}
  <div class="max-w-2xl mx-auto p-6 text-sm text-gray-900">
    <div class="flex items-center gap-4 border-b-2 border-gray-800 pb-4 mb-6">
      <img src={institucion.icono} alt="" class="h-16 w-16 object-contain"
        onerror={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
      <div class="flex-1">
        <p class="font-bold text-base">{institucion.nombre}</p>
        <p class="text-xs">{institucion.nivel}</p>
        {#if institucion.direccion}<p class="text-xs">{institucion.direccion}</p>{/if}
        {#if institucion.telefono}<p class="text-xs">Tel.: {institucion.telefono} | {institucion.email}</p>{/if}
      </div>
    </div>
    <h1 class="text-center text-base font-bold uppercase mb-1">AUTORIZACIÓN DE SALIDA DIDÁCTICA</h1>
    <p class="text-center text-xs text-gray-500 mb-6">Formulario de autorización – Complete y devuelva firmado</p>
    <div class="border border-gray-300 rounded p-4 mb-5 space-y-2">
      <p><strong>Actividad:</strong> {salida.titulo}</p>
      <p><strong>Destino:</strong> {salida.destino}</p>
      <p><strong>Fecha:</strong> {salida.fecha.split('-').reverse().join('/')}</p>
      <p><strong>Curso / Grupo:</strong> {salida.cursoNombre}</p>
      <p><strong>Docente responsable:</strong> {salida.responsableNombre}</p>
      {#if salida.cantidadAlumnos}<p><strong>Cantidad de alumnos:</strong> {salida.cantidadAlumnos}</p>{/if}
      {#if salida.costoEstimado}<p><strong>Costo estimado por alumno:</strong> {salida.costoEstimado}</p>{/if}
      {#if salida.descripcion}<p class="mt-2 text-xs text-gray-700 whitespace-pre-wrap">{salida.descripcion}</p>{/if}
    </div>
    <div class="border border-gray-300 rounded p-4 mb-5">
      <p class="font-semibold mb-4">Autorización del padre / madre / tutor</p>
      <p class="mb-6 text-xs">Yo, _________________________________ (nombre y apellido), DNI ___________________,
      en carácter de padre / madre / tutor del/la alumno/a
      _________________________________, autorizo su participación en la salida didáctica descripta arriba.</p>
      <div class="flex gap-8 mt-6">
        <div class="flex-1">
          <div class="border-b border-gray-400 mb-1 h-8"></div>
          <p class="text-xs text-center">Firma y aclaración</p>
        </div>
        <div class="w-36">
          <div class="border-b border-gray-400 mb-1 h-8"></div>
          <p class="text-xs text-center">Fecha</p>
        </div>
      </div>
    </div>
    <p class="text-xs text-gray-400 text-center">{institucion.nombre}{#if institucion.direccion} · {institucion.direccion}{/if}</p>
    <div class="no-print mt-6 text-center">
      <button onclick={() => window.print()} class="btn-primary text-sm">🖨 Imprimir</button>
      <a href="/institucional/salidas/{salida.id}" class="ml-3 text-sm text-indigo-600 hover:underline">← Volver</a>
    </div>
  </div>

{:else}
  <div class="space-y-4">
    <a href="/institucional/salidas" class="text-sm text-indigo-700">← Salidas y viajes</a>
    <div class="card space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-xl font-bold">{salida.titulo}</h2>
        <span class="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-800">{estados[salida.estado]}</span>
      </div>
      <p>{salida.cursoNombre} · {salida.destino} · {salida.fecha.split('-').reverse().join('/')}</p>
      <p class="text-sm">A cargo de {salida.responsableNombre}{#if salida.cantidadAlumnos} · {salida.cantidadAlumnos} estudiantes previstos{/if}</p>
      {#if salida.costoEstimado}<p class="text-sm">Costo estimado por estudiante · {salida.costoEstimado}</p>{/if}
      {#if salida.descripcion}<p class="text-sm whitespace-pre-line">{salida.descripcion}</p>{/if}
      {#if salida.notas}<p class="text-sm bg-amber-50 rounded-lg p-3 whitespace-pre-line print:hidden"><strong>Notas internas</strong><br/>{salida.notas}</p>{/if}
      <a href="?imprimir" class="btn-secondary inline-block text-sm print:hidden">Imprimir formulario para firmar</a>
    </div>

    {#if form?.error}<p class="text-red-700" role="alert">{form.error}</p>{/if}
    {#if !salida.cursoMoodleId}
      <p class="card text-sm">Archivo institucional anterior a la vinculación con Moodle. Para solicitar autorizaciones nuevas, creá otra salida seleccionando el curso.</p>
    {:else if salida.estado === 'borrador'}
      <details class="card">
        <summary class="cursor-pointer font-semibold">Editar borrador</summary>
        <FichaSalida hoy={data.hoy} {salida} />
      </details>
      <form action="?/estado" method="POST" use:enhance class="card space-y-3">
        <h3 class="font-semibold">Habilitar solicitudes a las familias</h3>
        <p class="text-sm">Revisá los datos antes de continuar. Una vez aprobada, la información del viaje queda fijada.</p>
        <label class="flex gap-2 items-start text-sm"><input type="checkbox" required name="confirmar" value="1" />Verifiqué la aprobación institucional de esta salida.</label>
        <button type="submit" name="estado" value="aprobado" class="btn-primary">Registrar aprobación</button>
      </form>
    {:else if salida.estado === 'aprobado' && !data.vigente}
      <p class="card text-sm">Ya pasó la fecha de la salida. Los enlaces de entrega vencieron.</p>
    {/if}

    {#if data.vigente && data.disponibles.length}
      <details class="card print:hidden" open={!data.autorizaciones.length}>
        <summary class="cursor-pointer font-semibold">Seleccionar estudiantes de {salida.cursoNombre}</summary>
        <form method="POST" action="?/agregarAlumnos" use:enhance class="mt-3 space-y-3">
          <input type="search" aria-label="Buscar estudiante" bind:value={busqueda} placeholder="Buscar estudiante" class="form-input" />
          <div class="flex gap-4 flex-wrap text-sm text-indigo-700">
            <button type="button" onclick={() => seleccion = [...new Set([...seleccion, ...alumnos.map(a => a.id)])]}>Seleccionar visibles</button>
            <button type="button" onclick={() => seleccion = []}>Limpiar selección</button>
          </div>
          <div class="max-h-64 overflow-y-auto divide-y divide-gray-100">
            {#each alumnos as a (a.id)}
              <label class="flex gap-3 items-center py-3 text-sm">
                <input type="checkbox" value={a.id} checked={seleccion.includes(a.id)}
                  onchange={e => seleccion = e.currentTarget.checked ? [...seleccion, a.id] : seleccion.filter(id => id !== a.id)} />
                {a.nombre}
              </label>
            {:else}<p class="text-sm text-gray-500">No hay coincidencias.</p>{/each}
          </div>
          {#each seleccion as id}<input type="hidden" name="alumno" value={id} />{/each}
          <button type="submit" class="btn-primary" disabled={!seleccion.length}>Agregar a la lista ({seleccion.length})</button>
          <p class="text-xs text-gray-600">Cada familia recibe un enlace distinto. Agregar estudiantes no envía mensajes.</p>
        </form>
      </details>
    {/if}

    {#if data.fueraDePadron}
      <p class="card text-amber-800">Hay registros fuera de la matrícula vigente. Se excluyeron de la lista y los conteos.</p>
    {/if}

    {#if data.autorizaciones.length}
      <section class="card space-y-3">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h3 class="font-semibold">Autorizaciones por estudiante</h3>
          <a href="/institucional/salidas/{salida.id}/archivo" class="text-sm text-indigo-700">Archivo interno →</a>
        </div>
        <p class="text-sm">{recibidas} de {data.autorizaciones.length} documentos recibidos · {data.autorizaciones.length - recibidas} pendientes</p>
        <p class="text-sm text-gray-600">Revisá la firma y la identidad del responsable según el circuito del colegio antes de dar por autorizada la participación.</p>
        {#if data.vigente}
          <p class="text-sm text-gray-600">El enlace admite una sola entrega hasta el final del día de la salida, hora de Córdoba. Si se compartió por error, renovalo para invalidar el anterior.</p>
        {/if}
        <div class="divide-y divide-gray-100">
          {#each data.autorizaciones as a (a.id)}
            <div class="py-3 space-y-3">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p class="font-semibold text-sm">{a.alumnoNombre}</p>
                  <p class="text-xs {a.recibido ? 'text-green-700' : 'text-amber-800'}">
                    {a.recibido ? 'Recibido para revisar' : 'Sin documento'}
                    {a.documentoSubidoAt ? ' · ' + new Date(a.documentoSubidoAt).toLocaleDateString('es-AR', {timeZone: 'America/Argentina/Cordoba'}) : ''}
                  </p>
                </div>
                {#if a.recibido}
                  <a class="text-sm text-indigo-700" href="/institucional/salidas/{salida.id}/archivo/{a.id}?descargar">Descargar documento</a>
                {:else if data.vigente}
                  <form action="?/preparar" method="POST" use:enhance class="flex gap-3 items-center print:hidden">
                    <input type="hidden" name="autorizacion" value={a.id} />
                    <button type="submit" class="btn-secondary text-sm">Preparar enlace</button>
                    <button type="submit" name="renovar" value="1" class="text-sm text-indigo-700">Renovar</button>
                  </form>
                {/if}
              </div>
              {#if !a.recibido && data.vigente && form?.enlace?.id === a.id}
                <CompartirFamilia texto={avisoSalida(page.url.origin, form.enlace.token)}
                  titulo="Solicitud de autorización firmada" destino={a.alumnoNombre} />
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/if}

    {#if salida.cursoMoodleId && ['borrador', 'aprobado'].includes(salida.estado)}
      <details class="card print:hidden">
        <summary class="cursor-pointer text-sm font-medium">Cerrar o cancelar salida</summary>
        <form action="?/estado" method="POST" use:enhance class="mt-3 space-y-3">
          <label class="flex gap-2 items-start text-sm"><input type="checkbox" required name="confirmar" value="1" />Confirmo el cierre definitivo y la baja de los enlaces de entrega.</label>
          <div class="flex flex-wrap gap-2">
            {#if salida.estado === 'aprobado'}<button name="estado" value="realizado" class="btn-primary">Marcar realizada</button>{/if}
            <button name="estado" value="cancelado" class="btn-secondary">Cancelar salida</button>
          </div>
        </form>
      </details>
    {/if}
  </div>
{/if}

<style>
  @media print { .no-print { display: none !important; } }
</style>
