<script lang="ts">
  // Grupos en grande: una agrupación guardada (con sus roles) o grupos al azar
  // armados en el momento. Solo nombres y roles: nada del análisis.
  import { goto, invalidate } from '$app/navigation';
  import { page } from '$app/state';

  interface Miembro { id: number; nombre: string; rol?: string | null }
  interface Equipo { numero: number; nombre: string | null; miembros: Miembro[] }
  interface Agrupacion { id: number; nombre: string; sesion: string; grupos: Equipo[] }
  interface Props {
    agrupaciones: Agrupacion[];
    azar: Miembro[][] | null;
    azarTamano: number | null;
  }
  let { agrupaciones, azar, azarTamano }: Props = $props();

  const elegida = $derived(agrupaciones.find(a => a.id === Number(page.url.searchParams.get('equipo'))));
  const actual = $derived<Equipo[] | null>(
    azar?.map((miembros, i) => ({ numero: i + 1, nombre: null, miembros })) ?? elegida?.grupos ?? null
  );
  const titulo = $derived(azar ? `Grupos al azar de ${azarTamano}` : elegida?.nombre ?? '');
  let actualizando = $state(false);

  function alAzar(n: number) {
    goto(`?tab=grupos&azar=${n}&semilla=${Math.floor(Math.random() * 1e9)}`, { noScroll: true, invalidateAll: true });
  }
  async function actualizar() {
    actualizando = true;
    try { await invalidate('app:pizarra'); } finally { actualizando = false; }
  }
  const COLORES = ['#40213e', '#805573', '#574479', '#83365c', '#57435b', '#5b315c'];
</script>

{#if !actual}
  <div class="max-w-5xl mx-auto space-y-5 py-2">
    <div class="space-y-2">
      <p class="text-2xl font-bold text-gray-900">Grupos al azar</p>
      <div class="flex flex-wrap gap-3">
        {#each [2, 3, 4, 5, 6] as n}
          <button onclick={() => alAzar(n)} class="px-6 py-4 rounded-2xl bg-indigo-600 text-white text-2xl font-bold">De {n}</button>
        {/each}
      </div>
    </div>
    <div class="space-y-2">
      <p class="text-2xl font-bold text-gray-900">Agrupaciones guardadas</p>
      {#each agrupaciones as a}
        <button onclick={() => goto('?tab=grupos&equipo=' + a.id, { noScroll: true })}
          class="w-full text-left px-5 py-4 rounded-2xl bg-white border-2 border-gray-200 active:bg-indigo-50">
          <span class="text-2xl font-semibold text-gray-900">{a.nombre}</span>
          <span class="block text-lg text-gray-600">{a.sesion === a.nombre ? '' : a.sesion + ' · '}{a.grupos.length} {a.grupos.length === 1 ? 'grupo' : 'grupos'}{a.grupos.some(g => g.nombre) ? ' · Scrum' : ''}</span>
        </button>
      {:else}
        <p class="text-xl text-gray-400">Todavía no hay agrupaciones guardadas de este curso (se arman en Agrupamientos).</p>
      {/each}
    </div>
  </div>
{:else}
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <p class="text-3xl font-bold text-gray-900">{titulo}</p>
      {#if azar && azarTamano}
        <button onclick={() => alAzar(azarTamano!)} class="px-5 py-3 rounded-xl bg-indigo-100 text-indigo-800 text-xl">🎲 Mezclar de nuevo</button>
      {:else}
        <button onclick={actualizar} disabled={actualizando} class="px-5 py-3 rounded-xl bg-indigo-100 text-indigo-800 text-xl">
          {actualizando ? 'Actualizando…' : 'Actualizar equipos'}
        </button>
      {/if}
      <button onclick={() => goto('?tab=grupos', { noScroll: true })}
        class="ml-auto px-5 py-3 rounded-xl bg-gray-100 text-gray-700 text-xl">← Otras opciones</button>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {#each actual as grupo}
        {@const color = COLORES[(grupo.numero - 1) % COLORES.length]}
        <div class="min-w-0 rounded-2xl bg-white border-4 p-4 space-y-3 [overflow-wrap:anywhere]" style:border-color={color}>
          {#if grupo.nombre}
            <div style:color>
              <p class="text-base font-semibold uppercase tracking-wider">Equipo {grupo.numero}</p>
              <h2 class="text-2xl font-extrabold">{grupo.nombre}</h2>
            </div>
          {:else}
            <h2 class="text-2xl font-extrabold" style:color>Grupo {grupo.numero}</h2>
          {/if}
          {#each grupo.miembros as m}
            <div>
              <p class="text-2xl text-gray-900 leading-tight">{m.nombre}</p>
              {#if m.rol}<p class="text-lg {m.rol === 'Integrante' ? 'text-gray-600' : 'text-indigo-700 font-semibold'}">{m.rol}</p>{/if}
            </div>
          {/each}
        </div>
      {/each}
    </div>
  </div>
{/if}
