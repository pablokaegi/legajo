<script lang="ts">
  import { enhance } from '$app/forms';
  import { afterNavigate, replaceState } from '$app/navigation';
  import { tokenValido } from '$lib/salidas.js';
  import type { PageProps } from './$types';
  let { data, form }: PageProps = $props();
  let clave = $state('');
  let listo = $state(false);
  let ocupado = $state(false);
  type DatosViaje = { titulo: string; destino: string; fecha: string };
  function datosViaje(valor: unknown): valor is DatosViaje {
    return !!valor && typeof valor === 'object' && 'titulo' in valor && typeof valor.titulo === 'string' &&
      'destino' in valor && typeof valor.destino === 'string' && 'fecha' in valor && typeof valor.fecha === 'string';
  }
  let salida = $state<DatosViaje | null>(null);
  let aviso = $state('');
  let recibido = $state(false);
  // replaceState actualiza la raíz de SvelteKit. En la primera visita onMount
  // puede ejecutarse mientras esa raíz todavía se está construyendo.
  afterNavigate(() => {
    const valor = window.location.hash.slice(1);
    if (valor || !listo) {
      clave = data.habilitado && tokenValido(valor) ? valor : '';
      salida = null;
      aviso = '';
      recibido = false;
    }
    listo = true;
    if (valor) replaceState(window.location.pathname, {});
  });
</script>

<svelte:head>
  <title>Autorización de salida · {data.institucion.nombre}</title>
  <meta name="robots" content="noindex,nofollow,noarchive" />
  <meta name="referrer" content="same-origin" />
</svelte:head>

<div class="min-h-screen bg-gray-50 px-4 py-8">
  <main class="max-w-lg mx-auto bg-white border rounded-xl overflow-hidden shadow-sm">
    <header class="bg-indigo-800 text-white px-5 py-4">
      <p class="text-sm">{data.institucion.nombre} · {data.institucion.nivel}</p>
      <h1 class="text-xl font-semibold">Autorización de salida</h1>
    </header>
    <div class="p-5 space-y-4 text-sm">
      <p class="rounded-lg bg-amber-50 p-3 text-amber-900">Esta es una demostración. Usá datos ficticios y evitá adjuntar documentos, firmas o fotos reales.</p>
      {#if recibido || form?.ok}
        <p role="status" class="font-semibold text-green-800">Documento recibido para revisión por la escuela.</p>
        <p>La entrega está cerrada. Consultá a preceptoría para confirmar la participación.</p>
      {:else if !listo}
        <p>Abrí el enlace personal que te envió el colegio con JavaScript habilitado.</p>
      {:else if !clave}
        <p>Abrí el enlace completo en el mensaje de la escuela. Si es anterior a la actualización, pedí a preceptoría un enlace nuevo.</p>
      {:else}
        {#if aviso || form?.error}<p role="alert" class="text-red-700">{aviso || form?.error}</p>{/if}
        {#if !salida}
          <p>Este enlace es personal. Si no sos el adulto responsable o recibiste el mensaje por error, cerrá esta página y avisá al colegio.</p>
          <form method="POST" action="?/consultar" use:enhance={({ formData }) => {
            formData.set('clave', clave);
            ocupado = true;
            aviso = '';
            return async ({ result }) => {
              ocupado = false;
              if (result.type === 'success' && datosViaje(result.data?.salida)) salida = result.data!.salida;
              else aviso = result.type === 'failure' && typeof result.data?.error === 'string' ? result.data.error : 'No se pudo consultar la salida.';
            };
          }}>
            <button class="btn-primary w-full" disabled={ocupado}>{ocupado ? 'Consultando…' : 'Consultar la salida'}</button>
          </form>
        {:else}
          <div class="rounded-lg bg-gray-50 p-3 space-y-1">
            <h2 class="font-semibold text-base">{salida.titulo}</h2>
            <p>{salida.destino} · {salida.fecha.split('-').reverse().join('/')}</p>
          </div>
          <p>Adjuntá una copia de la autorización en papel que te entregó la escuela. Revisá el archivo y la fecha. El enlace se cierra al enviar el documento o al finalizar el día de la salida.</p>
          <form method="POST" action="?/subir" enctype="multipart/form-data" class="space-y-4" use:enhance={({ formData }) => {
            formData.set('clave', clave);
            ocupado = true;
            aviso = '';
            return async ({ result }) => {
              ocupado = false;
              if (result.type === 'success' && result.data?.ok) { recibido = true; clave = ''; salida = null; }
              else aviso = result.type === 'failure' && typeof result.data?.error === 'string' ? result.data.error : 'No se pudo confirmar la recepción. Consultá a la escuela.';
            };
          }}>
            <label class="block font-medium">Documento firmado · PDF, JPG, PNG o WebP de hasta 10 MB
              <input type="file" name="archivo" accept=".pdf,.jpg,.jpeg,.png,.webp" required class="form-input mt-2" />
            </label>
            <label class="flex items-start gap-2"><input type="checkbox" required name="confirmar" value="1" />
              {#if data.institucion.alere}
                Simulo la entrega como responsable del estudiante. Verifiqué que el archivo de prueba corresponde a esta salida y no contiene datos ni firmas reales.
              {:else}
                Soy responsable del estudiante y verifiqué que la autorización corresponde a esta salida.
              {/if}
            </label>
            <button class="btn-primary w-full" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Presentar documento'}</button>
          </form>
        {/if}
      {/if}
    </div>
  </main>
</div>
