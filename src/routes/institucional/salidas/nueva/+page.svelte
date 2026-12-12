<script lang="ts">
  import FichaSalida from '../FichaSalida.svelte';
  import type { PageProps } from './$types';
  let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Nueva salida · Legajo</title></svelte:head>
<div class="space-y-4">
  <a href="/institucional/salidas" class="text-indigo-700 text-sm">← Salidas y viajes</a>
  <h2 class="font-bold text-lg">Nueva salida educativa</h2>
  {#if form?.error}<p class="text-red-700" role="alert">{form.error}</p>{/if}
  {#if data.cursos.length}
    <FichaSalida hoy={data.hoy} cursos={data.cursos} />
  {:else}
    <p class="card">No hay cursos de Moodle disponibles para tu cuenta. Consultá a administración.</p>
  {/if}
</div>
