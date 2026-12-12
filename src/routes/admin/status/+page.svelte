<script lang="ts">
  import { onMount } from 'svelte';

  let { data } = $props();

  type StatusData = {
    ok: boolean;
    sitename?: string;
    siteurl?: string;
    moodleVersion?: string;
    connectedAs?: { userid: number; username: string; fullname: string };
    funcionesHabilitadas?: string[];
    legajoFunctions?: Record<string, boolean>;
    lectura?: { activos: number | null; oral: boolean; mensaje: string } | null;
    error?: string;
  };

  let status = $state<StatusData | null>(null);
  let loading = $state(true);

  async function comprobar() {
    loading = true;
    try {
      const res = await fetch('/api/moodle/status', { cache: 'no-store' });
      status = res.ok ? await res.json() : { ok: false, error: res.status === 403 || res.status === 401
        ? 'Ingresá con una cuenta de administración para consultar Moodle.'
        : 'No se pudo consultar Moodle. Verificá la disponibilidad del campus y los permisos del servicio de lectura.' };
    } catch {
      status = { ok: false, error: 'No se pudo conectar con el servidor' };
    } finally {
      loading = false;
    }
  }
  onMount(comprobar);

</script>

<svelte:head>
  <title>Estado Moodle — Legajo</title>
</svelte:head>

<div class="space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-2">
    <h2 class="text-xl font-bold text-gray-900">Estado de Moodle</h2>
    <button class="btn-secondary w-auto text-sm" disabled={loading} onclick={comprobar}>Verificar conexión</button>
  </div>

  {#if loading}
    <div class="card text-center py-10">
      <p class="text-gray-500 animate-pulse">Verificando conexión...</p>
    </div>
  {:else if !status}
    <div class="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3">
      No se pudo obtener el estado
    </div>
  {:else}
    <!-- Estado general -->
    <div class="card">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-semibold text-gray-800">Conexión</h2>
        {#if status.ok}
          <span class="badge-ok">● Activo</span>
        {:else}
          <span class="badge-error">● Error</span>
        {/if}
      </div>

      {#if status.ok}
        <dl class="space-y-1.5 text-sm">
          <div class="flex justify-between">
            <dt class="text-gray-500">Sitio</dt>
            <dd class="font-medium text-gray-800">{status.sitename}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-gray-500">Versión</dt>
            <dd class="font-medium text-gray-800">{status.moodleVersion}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-gray-500">Conectado como</dt>
            <dd class="font-medium text-gray-800">{status.connectedAs?.fullname}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-gray-500">URL</dt>
            <dd class="text-indigo-600 truncate max-w-48">
              <a href={status.siteurl} target="_blank" rel="noopener">{status.siteurl}</a>
            </dd>
          </div>
        </dl>
      {:else}
        <p class="text-red-600 text-sm">{status.error}</p>
      {/if}
    </div>

    {#if status.lectura}
      <section class="card" aria-label="Lectura de Ciencias">
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-semibold text-gray-800">Matrícula y notas de Ciencias</h2>
          {#if status.lectura.oral}
            <span class="badge-ok">Verificado</span>
          {:else}
            <span class="badge-error">Revisar</span>
          {/if}
        </div>
        {#if status.lectura.activos !== null}
          <p class="text-sm mt-2">Estudiantes con matrícula activa en Moodle <strong>{status.lectura.activos}</strong></p>
        {/if}
        <p class="text-sm text-gray-600 mt-1">{status.lectura.mensaje}</p>
      </section>
    {/if}

    <!-- Funciones requeridas por Legajo -->
    {#if status.legajoFunctions}
      <div class="card">
        <h2 class="font-semibold text-gray-800 mb-3">Funciones requeridas</h2>
        <div class="space-y-2">
          {#each Object.entries(status.legajoFunctions) as [fn, habilitada]}
            <div class="flex items-center justify-between text-sm">
              <code class="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-700 flex-1 mr-2 truncate">{fn}</code>
              {#if habilitada}
                <span class="badge-ok flex-shrink-0">✓</span>
              {:else}
                <span class="badge-error flex-shrink-0">✗ Falta</span>
              {/if}
            </div>
          {/each}
        </div>
        {#if Object.values(status.legajoFunctions).includes(false)}
          <p class="text-xs text-yellow-700 bg-yellow-50 rounded px-2 py-1.5 mt-3">
            En Moodle, revisá Administración del sitio → Servicios web → Servicios externos → Legajo Alere · lectura → Funciones.
          </p>
        {/if}
      </div>
    {/if}

    <!-- Todas las funciones habilitadas -->
    {#if status.funcionesHabilitadas && status.funcionesHabilitadas.length > 0}
      <div class="card">
        <h2 class="font-semibold text-gray-800 mb-3">
          Todas las funciones habilitadas
          <span class="text-sm font-normal text-gray-400">({status.funcionesHabilitadas.length})</span>
        </h2>
        <div class="max-h-48 overflow-y-auto space-y-1">
          {#each status.funcionesHabilitadas as fn}
            <code class="block text-xs bg-gray-50 px-2 py-0.5 rounded text-gray-600">{fn}</code>
          {/each}
        </div>
      </div>
    {/if}
  {/if}

  <!-- Log de actividad Moodle -->
  {#if data.logs && data.logs.length > 0}
    <div class="card">
      <h2 class="font-semibold text-gray-800 mb-3">
        Log de actividad
        <span class="text-sm font-normal text-gray-400">({data.logs.length} registros)</span>
      </h2>
      <div class="space-y-1.5 max-h-80 overflow-y-auto">
        {#each data.logs as log}
          <div class="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
            <span class={log.status === 'ok' ? 'text-green-500 flex-shrink-0' : 'text-red-500 flex-shrink-0'}>●</span>
            <div class="flex-1 min-w-0">
              <span class="font-medium text-gray-700">{log.tipo}</span>
              <span class="mx-1">—</span>
              <span>{log.status === 'ok' ? 'Correcto' : 'Revisar conexión'}</span>
            </div>
            <span class="text-gray-600 whitespace-nowrap flex-shrink-0">
              {new Date(log.createdAt).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Cordoba', hour12: false })}
            </span>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</div>
