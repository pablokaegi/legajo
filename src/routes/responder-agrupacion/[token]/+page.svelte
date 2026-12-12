<script lang="ts">
  import { enhance } from '$app/forms';
  import { afterNavigate, replaceState } from '$app/navigation';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let clave = $state('');
  let listo = $state(false);
  let recibido = $state(false);
  let ocupado = $state(false);
  let aviso = $state('');
  const opciones = [
    { id: 'funciono', texto: 'Sí, me ayudó' },
    { id: 'regular', texto: 'En parte' },
    { id: 'no_funciono', texto: 'No me ayudó' }
  ];
  afterNavigate(() => {
    const valor = window.location.hash.slice(1);
    if (valor || !listo) {
      clave = data.habilitado && /^[a-f0-9]{64}$/.test(valor) ? valor : '';
      recibido = false;
      aviso = '';
    }
    listo = true;
    if (valor) replaceState(window.location.pathname, {});
  });
</script>

<svelte:head>
  <title>Encuesta de cierre · {data.institucion.nombre}</title>
  <meta name="robots" content="noindex,nofollow,noarchive" />
  <meta name="referrer" content="same-origin" />
</svelte:head>

<main class="min-h-screen px-4 py-8 bg-stone-50" data-marca={data.institucion.alere ? 'alere' : undefined}>
  <section class="max-w-lg mx-auto rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm">
    <header class="bg-indigo-800 text-white p-5">
      <p class="text-sm">{data.institucion.nombre}</p>
      <h1 class="text-xl font-semibold">Encuesta de cierre</h1>
    </header>
    <div class="p-5 space-y-4">
      {#if recibido}
        <p role="status" class="font-semibold text-green-800">Recibimos tu respuesta. Gracias por participar.</p>
        <p>Esta encuesta ya está cerrada para vos.</p>
      {:else if !listo}
        <p>Abrí el enlace personal con JavaScript habilitado.</p>
      {:else if !clave}
        <p>{aviso || 'Abrí el enlace completo que te envió la escuela. Si sigue sin funcionar, pedí uno nuevo.'}</p>
      {:else}
        <p class="text-sm">Este enlace es personal. Si lo recibiste por error, no lo uses ni lo reenvíes.</p>
        <p class="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          Tu respuesta queda asociada a tu nombre. Solo pueden verla el gabinete y administración.
          {#if data.institucion.alere}En esta demo usá únicamente datos inventados.{/if}
        </p>
        {#key clave}
          <form method="POST" class="space-y-4" use:enhance={({ formData, cancel }) => {
            if (ocupado || !clave) return cancel();
            formData.set('clave', clave);
            const actual = clave;
            ocupado = true;
            aviso = '';
            return async ({ result }) => {
              ocupado = false;
              if (actual !== clave) return;
              if (result.type === 'success' && result.data?.ok) {
                recibido = true;
                clave = '';
              } else {
                aviso = result.type === 'failure' && typeof result.data?.error === 'string'
                  ? result.data.error : 'No se pudo confirmar el envío. Volvé a intentar.';
                if (result.type === 'failure' && result.status === 404) clave = '';
              }
            };
          }}>
            <fieldset class="space-y-2" disabled={ocupado}>
              <legend class="font-semibold mb-2">¿Te ayudó a trabajar en clase el lugar o grupo que te tocó?</legend>
              {#each opciones as o}
                <label class="flex gap-3 items-center border border-indigo-200 rounded-xl p-3 cursor-pointer has-checked:bg-indigo-50">
                  <input type="radio" class="size-5 accent-indigo-700" name="respuesta" value={o.id} required />
                  {o.texto}
                </label>
              {/each}
            </fieldset>
            <label class="block text-sm font-medium">¿Qué mantendrías o cambiarías? (Opcional)
              <textarea name="comentario" class="form-input mt-2" rows="4" maxlength="500"
                placeholder="Contá tu experiencia sin nombrar a otras personas." disabled={ocupado}></textarea>
            </label>
            {#if aviso}<p class="text-red-800" role="alert">{aviso}</p>{/if}
            <p class="text-sm text-gray-600">Revisá tu respuesta. Solo podés enviarla una vez.</p>
            <button class="btn-primary" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar respuesta'}</button>
          </form>
        {/key}
      {/if}
    </div>
  </section>
</main>
