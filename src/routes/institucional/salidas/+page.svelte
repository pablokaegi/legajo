<script lang="ts">
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
  let busqueda = $state('');
  const estados = [['', 'Todas'], ['borrador', 'Borrador'], ['aprobado', 'Aprobada'], ['realizado', 'Realizada'], ['cancelado', 'Cancelada']];
  const lista = $derived(data.lista.filter(s => [s.titulo, s.destino, s.cursoNombre, s.responsableNombre]
    .some(v => v.toLowerCase().includes(busqueda.trim().toLowerCase()))));
</script>

<svelte:head><title>Salidas y viajes · Legajo</title></svelte:head>

<div class="space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <a href="/preceptor" class="text-sm text-indigo-700 hover:underline">← Preceptoría</a>
      <h2 class="text-xl font-bold">Salidas y viajes</h2>
    </div>
    <a href="/institucional/salidas/nueva" class="btn-primary">Nueva salida</a>
  </div>
  <p class="text-sm text-gray-600">Elegí el curso de Moodle. Una vez aprobada la salida, prepará una solicitud por estudiante y revisá qué familias presentaron el documento.</p>
  <nav aria-label="Estado de la salida" class="flex flex-wrap gap-2">
    {#each estados as [valor, nombre]}
      <a href="?estado={valor}" aria-current={data.estado === valor ? 'page' : undefined}
        class="rounded-full px-3 py-2 text-sm {data.estado === valor ? 'bg-indigo-700 text-white' : 'bg-white border'}">{nombre}</a>
    {/each}
  </nav>
  {#if data.lista.length}
    <input type="search" aria-label="Buscar en esta página" bind:value={busqueda} placeholder="Buscar por salida, curso o docente en esta página" class="form-input" />
  {/if}
  {#each lista as s}
    <a href="/institucional/salidas/{s.id}" class="card block space-y-1">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong>{s.titulo}</strong>
        <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800">{estados.find(([valor]) => valor === s.estado)?.[1] ?? s.estado}</span>
      </div>
      <p class="text-sm">{s.cursoNombre} · {s.destino} · {s.fecha.split('-').reverse().join('/')}</p>
      <p class="text-xs text-gray-600">{s.responsableNombre}</p>
    </a>
  {:else}
    <p class="card text-sm text-gray-600">{data.lista.length ? 'Sin resultados en esta página.' : 'Todavía no hay salidas con este filtro.'}</p>
  {/each}
  <div class="flex justify-between gap-2 text-sm text-indigo-700">
    {#if data.page > 1}<a href="?estado={data.estado}&page={data.page - 1}">← Anterior</a>{/if}
    {#if data.siguiente}<a href="?estado={data.estado}&page={data.page + 1}">Siguiente →</a>{/if}
  </div>
</div>
