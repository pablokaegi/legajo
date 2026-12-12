<script lang="ts">
  import { page } from '$app/state';
  import KioskoVotacion from '$lib/components/KioskoVotacion.svelte';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
  const panel = $derived('/agrupamientos/' + data.sesionId);
  let copia = $state('');
  let manual = $state('');
  let enEncuesta = $state(false);

  async function copiar(enlace: string) {
    copia = '';
    manual = '';
    try {
      await navigator.clipboard.writeText(page.url.origin + enlace);
      copia = enlace;
    } catch {
      manual = enlace;
    }
  }
</script>

<svelte:head><title>Votación — {data.kiosko.titulo}</title></svelte:head>

<div class="mx-auto max-w-xl space-y-4">
  {#if !enEncuesta}
    <div class="flex flex-wrap justify-between gap-2 text-sm text-indigo-700">
      <a href={panel} class="py-2 hover:underline">← Volver al panel</a>
      {#if data.distribucion}
        <a href="{panel}/votar" class="py-2 hover:underline">Abrir kiosco supervisado</a>
      {:else if data.conToken}
        <a href="?enlaces=1#enlaces" data-sveltekit-preload-data="off" class="py-2 font-semibold hover:underline">Repartir enlaces</a>
      {/if}
    </div>
  {/if}

  {#if data.distribucion}
    <section id="enlaces" class="card space-y-4">
      <div>
        <p class="text-xs font-medium text-indigo-700">{data.kiosko.cursoNombre} · {data.kiosko.titulo}</p>
        <h1 class="mt-1 text-xl font-bold text-gray-900">Enlaces individuales</h1>
        <p class="mt-2 text-sm text-gray-700">Entregá cada enlace en privado al estudiante indicado. Quien tenga su enlace podrá votar en su nombre una sola vez. No compartas esta lista ni la proyectes en clase.</p>
      </div>
      {#each data.enlaces as alumno}
        <div class="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <span class="text-sm font-semibold text-gray-900">{alumno.nombre}</span>
          {#if alumno.enlace}
            <button type="button" class="btn-secondary text-sm"
              aria-label="Copiar enlace de {alumno.nombre}" onclick={() => copiar(alumno.enlace)}>
              {copia === alumno.enlace ? '✓ Copiado' : 'Copiar enlace'}
            </button>
            {#if manual === alumno.enlace}
              <input readonly aria-label="Enlace individual de {alumno.nombre}" class="form-input w-full"
                onfocus={e => e.currentTarget.select()} value={page.url.origin + alumno.enlace} />
            {/if}
          {:else}
            <span class="text-xs text-amber-800">Falta configurar la firma de los enlaces.</span>
          {/if}
        </div>
      {:else}
        <p class="text-sm text-gray-600">No hay estudiantes pendientes con matrícula activa.</p>
      {/each}
    </section>
  {:else}
    {#if !enEncuesta && !data.kiosko.cerrada}
      <p class="text-sm text-gray-600">Kiosco supervisado. Seleccioná al estudiante y acompañá la votación porque tu cuenta docente sigue abierta. Para votar desde celulares, activá los enlaces individuales en el panel.</p>
    {/if}
    {#key data.sesionId}
      <KioskoVotacion {...data.kiosko} action="?/votar" {form} bind:enEncuesta />
    {/key}
  {/if}
</div>
