<script lang="ts">
  import { enhance } from '$app/forms';
  import type { PageProps } from './$types';
  let { data, form }: PageProps = $props();
  const pagina = (p: number) => '?' + new URLSearchParams({ page: String(p), alumno: data.alumnoQ });
</script>

<svelte:head><title>Reincorporaciones — Legajo</title></svelte:head>

<div class="space-y-4">
  <div class="flex flex-wrap gap-2 items-center justify-between">
    <h2 class="text-lg font-bold text-gray-900">Reincorporaciones</h2>
    <a href="/preceptor/reincorporaciones/nueva" class="btn-primary text-sm">+ Nueva solicitud</a>
  </div>
  <p class="text-sm text-gray-600">Preceptoría registra la solicitud. Dirección revisa cada caso y confirma con la referencia de su decisión. Las faltas se conservan.</p>
  <form method="GET" class="flex gap-2">
    <input class="form-input flex-1 min-w-0" type="search" name="alumno" value={data.alumnoQ} maxlength="200" placeholder="Buscar por estudiante" aria-label="Buscar por estudiante" />
    <button type="submit" class="btn-primary text-sm">Buscar</button>
    {#if data.alumnoQ}<a href="/preceptor/reincorporaciones" class="self-center text-sm underline">Limpiar</a>{/if}
  </form>
  {#if form?.error}<p role="alert" class="text-sm text-red-700">{form.error}</p>{/if}
  {#if form?.ok}<p role="status" class="text-sm text-green-800">{form.ok}</p>{/if}
  {#each data.lista as r (r.id)}
    <article class="card space-y-2">
      <div class="flex flex-wrap gap-2 items-start justify-between">
        <div>
          <h3 class="font-semibold">{r.alumnoNombre}</h3>
          <p class="text-sm text-gray-600">{r.cursoNombre} · {r.fechaReincorporacion}</p>
        </div>
        {#if !r.cursoMoodleId}
          <span class="text-sm text-gray-600">Registro histórico</span>
        {:else if r.autorizadoPor && r.resolucion}
          <span class="rounded-lg px-2 py-1 text-xs text-green-900 bg-green-50">Confirmada por Dirección</span>
        {:else}
          <span class="rounded-lg px-2 py-1 text-xs text-amber-900 bg-amber-50">Pendiente de Dirección</span>
        {/if}
      </div>
      {#if r.linkedFaltaId}<p class="text-sm">Falta vinculada #{r.linkedFaltaId}</p>{/if}
      {#if r.observaciones}<p class="text-sm whitespace-pre-wrap">{r.observaciones}</p>{/if}
      {#if r.documentoUrl}<a href={r.documentoUrl} target="_blank" rel="noopener noreferrer" class="text-sm underline">Ver respaldo interno ↗</a>{/if}
      {#if r.resolucion}
        <p class="text-sm">Referencia de Dirección · {r.resolucion}</p>
      {:else if data.puedeAutorizar && r.cursoMoodleId && !r.autorizadoPor}
        <details>
          <summary class="text-sm font-semibold cursor-pointer">Registrar decisión de Dirección</summary>
          <form method="POST" action="?/autorizar" use:enhance class="mt-3 space-y-2">
            <input type="hidden" name="id" value={r.id} />
            <label class="form-label" for="res-{r.id}">Referencia del acta o resolución de Dirección</label>
            <input class="form-input" id="res-{r.id}" name="resolucion" maxlength="200" required placeholder="Número y fecha del documento" />
            <button type="submit" class="btn-primary text-sm">Confirmar reincorporación de {r.alumnoNombre}</button>
          </form>
        </details>
      {/if}
    </article>
  {:else}
    <p class="card text-center text-sm text-gray-600">No hay solicitudes para mostrar en esta página.</p>
  {/each}
  {#if data.page > 1 || data.hayMas}
    <nav class="flex gap-3 justify-center text-sm">
      {#if data.page > 1}<a class="underline" href={pagina(data.page - 1)}>← Anterior</a>{/if}
      <span>Página {data.page}</span>
      {#if data.hayMas}<a class="underline" href={pagina(data.page + 1)}>Siguiente →</a>{/if}
    </nav>
  {/if}
</div>
