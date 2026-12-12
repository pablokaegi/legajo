<script lang="ts">
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
  const fecha = new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Argentina/Cordoba', hour12: false
  });
</script>

<svelte:head><title>Actividad reciente · Configuración</title></svelte:head>

<section class="card space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <h2 class="text-lg font-semibold text-gray-900">Actividad reciente</h2>
    <a class="text-sm font-medium text-indigo-700 underline" href="/admin/status">Ver actividad de Moodle</a>
  </div>
  <p class="text-sm text-gray-600">Últimas 60 acciones registradas en Legajo, en horario de Córdoba. El detalle de cada intervención queda en su módulo.</p>
  {#if data.eventos.length}
    <ol class="divide-y divide-gray-100">
      {#each data.eventos as evento}
        <li class="flex flex-wrap items-center justify-between gap-2 py-3">
          <div>
            <p class="text-sm font-semibold text-indigo-800">{evento.titulo}</p>
            <p class="text-sm text-gray-600">{evento.autor}</p>
          </div>
          <time class="text-xs text-gray-600" datetime={new Date(evento.fecha).toISOString()}>{fecha.format(new Date(evento.fecha))}</time>
        </li>
      {/each}
    </ol>
  {:else}
    <p class="text-sm text-gray-600">Todavía no hay acciones registradas.</p>
  {/if}
</section>
