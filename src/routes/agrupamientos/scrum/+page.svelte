<script lang="ts">
  import type { PageProps } from './$types';
  import PestanasGrupos from '$lib/components/PestanasGrupos.svelte';
  let {data}:PageProps=$props();
  const nueva=$derived('/agrupamientos/nueva?tipo=trabajo&scrum=1'+(data.curso?'&curso='+data.curso:''));
  const fecha=(d:string)=>d.split('-').reverse().join('/');
</script>
<svelte:head><title>Scrum en el aula · Alere</title></svelte:head>
<div class="mx-auto max-w-5xl space-y-5">
  {#if data.curso}<a class="text-sm font-semibold text-[#693860]" href="/cursos/{data.curso}">← Volver a la materia</a>{/if}
  <PestanasGrupos scrum/>
  <header class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-[#40213e]">Scrum en el aula</h1>
      <p class="mt-1 text-sm text-gray-600">Elegí un trabajo para organizar el próximo desafío de cada equipo.</p>
    </div>
    {#if data.materias.length}<a class="rounded-xl bg-[#55294e] px-5 py-3 font-semibold text-white" href={nueva}>+ Armar equipos</a>{/if}
  </header>
  <ol class="grid gap-3 rounded-2xl bg-[#f4edf4] p-4 text-sm text-[#53284f] sm:grid-cols-3">
    <li><strong>1 · Planificar el sprint</strong><p>Definan una meta corta, un plazo y cómo sabrán que terminaron.</p></li>
    <li><strong>2 · Hacer una daily</strong><p>En tres minutos cuenten qué lograron, qué sigue y qué ayuda necesitan.</p></li>
    <li><strong>3 · Mostrar y mejorar</strong><p>Presenten las evidencias y acuerden un cambio para la próxima ronda.</p></li>
  </ol>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-lg font-bold">Trabajos de la clase</h2>
    <form method="GET" class="flex max-w-full gap-2">
      <select class="form-input min-w-0 text-sm" name="curso" aria-label="Materia">
        <option value="" selected={!data.curso}>Todas las materias</option>
        {#each data.materias as m}<option value={m.id} selected={data.curso===m.id}>{m.nombre}</option>{/each}
      </select>
      <button class="btn-secondary">Filtrar</button>
    </form>
  </div>
  <div class="grid gap-3 md:grid-cols-2">
    {#each data.trabajos as t}
      <a class="card block min-w-0 space-y-3 hover:border-[#805573]" href="/agrupamientos/{t.id}/scrum">
        <div class="flex flex-wrap justify-between gap-2 text-xs font-semibold">
          <span class="text-[#71416b]">{t.materia}</span>
          <span class={t.estado==='Vigente'?'text-emerald-800':'text-gray-600'}>{t.estado}</span>
        </div>
        <h3 class="break-words text-lg font-bold text-[#40213e]">{t.titulo}</h3>
        <p class="text-sm text-gray-600">{fecha(t.inicio)}{t.fin?' al '+fecha(t.fin):''}</p>
        <p class="text-sm font-semibold text-[#703766]">{t.comenzaron?'Abrir proyecto · '+t.comenzaron+(t.comenzaron===1?' equipo':' equipos')+' con sprint':t.estado==='Vigente'?'Planificar primer sprint':'Ver equipos'} →</p>
      </a>
    {:else}
      <p class="card col-span-full text-sm">Todavía no hay equipos formados. Podés armar un trabajo por votación, sorteo o desempeño. Cuando se cierre la votación, el trabajo aparecerá acá.</p>
    {/each}
  </div>
</div>
