<script lang="ts">
  import type { PageProps } from './$types';
  import PestanasGrupos from '$lib/components/PestanasGrupos.svelte';
  let {data}:PageProps=$props();
  let busqueda=$state('');
  let filtro=$derived(data.tipo);
  const nombres:Record<string,string>={bancos:'Bancos',trabajo:'Trabajo',legado:'Histórico'};
  const criterio:Record<string,string>={afinidad:'Votación',azar:'Sorteo',desempeno:'Desempeño'};
  const fecha=(d:string)=>d.split('-').reverse().join('/');
  let filas=$derived(data.lista.filter(s=>(!filtro||filtro===s.tipo)&&
    (s.titulo+' '+s.cursoNombre).toLowerCase().includes(busqueda.trim().toLowerCase())));
  function estado(s:PageProps['data']['lista'][number]){
    if (s.finalizado && !s.grupoId) return 'Cancelada';
    if (s.hasta && s.hasta<data.hoy && !s.grupoId) return 'Plazo vencido';
    if (s.estado==='abierta') return 'Votación abierta';
    if (!s.grupoId) return 'Cerrada';
    if (s.finalizado || (s.hasta && s.hasta<data.hoy)) return 'Finalizada';
    return s.fecha>data.hoy?'Programada':'Vigente';
  }
</script>

<svelte:head><title>Agrupamientos · Legajo</title></svelte:head>
<div class="space-y-4">
  <h1 class="text-2xl font-bold text-gray-900">Agrupamientos</h1>
  {#if data.trabajo}<PestanasGrupos scrum={false}/>{/if}
  {#if data.bancos || data.trabajo}
    <div class="grid gap-3 {data.bancos && data.trabajo?'sm:grid-cols-2':''}">
      {#if data.bancos}
        <a href="/agrupamientos/nueva?tipo=bancos" class="rounded-2xl bg-indigo-800 p-5 text-white hover:bg-indigo-900">
          <span class="text-xs font-bold uppercase tracking-wider text-indigo-200">Por curso · Preceptoría y docentes</span>
          <span class="mt-2 block text-lg font-bold">Distribuir bancos →</span>
          <span class="mt-1 block text-sm text-indigo-100">Parejas por votación y plano con fecha de inicio y fin.</span>
        </a>
      {/if}
      {#if data.trabajo}
        <a href="/agrupamientos/nueva?tipo=trabajo" class="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 hover:bg-indigo-100">
          <span class="text-xs font-bold uppercase tracking-wider text-indigo-700">Por materia · Docentes</span>
          <span class="mt-2 block text-lg font-bold text-indigo-950">Armar equipos de trabajo →</span>
          <span class="mt-1 block text-sm text-indigo-900">Elegí el tamaño y agrupá por votación, azar o desempeño.</span>
        </a>
      {/if}
    </div>
  {/if}
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap gap-1">
      {#each [['','Todo'],...Object.entries(nombres)] as [k,label]}
        <button class="rounded-lg px-3 py-2 text-sm font-medium {filtro===k?'bg-indigo-700 text-white':'border bg-white text-gray-700'}" aria-pressed={filtro===k} onclick={()=>filtro=k}>{label}</button>
      {/each}
    </div>
    <input class="form-input text-sm" aria-label="Buscar agrupamientos" placeholder="Buscar por título o curso" bind:value={busqueda}/>
  </div>
  {#each filas as s}
    {@const status=estado(s)}
    <a href="/agrupamientos/{s.id}" class="card block hover:border-indigo-400">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-bold text-indigo-700">{nombres[s.tipo]} · {s.cursoNombre}</span>
        <span class="rounded-full px-2.5 py-1 text-xs font-semibold {status==='Vigente'?'bg-emerald-100 text-emerald-900':status==='Votación abierta'?'bg-indigo-100 text-indigo-800':'bg-gray-100 text-gray-700'}">{status}</span>
      </div>
      <h2 class="mt-1 font-semibold text-gray-900">{s.titulo}</h2>
      <div class="mt-2 flex flex-wrap justify-between gap-2 text-sm">
        <span class="text-gray-600">{fecha(s.fecha)}{s.hasta?' al '+fecha(s.hasta):''} · {s.criterio==='afinidad'?s.cantidadVotos+' votos':criterio[s.criterio]}</span>
        <span class="font-semibold text-indigo-700">{s.grupoId?(s.tipo==='bancos'?'Ver plano':'Ver equipos'):'Abrir'} →</span>
      </div>
    </a>
  {:else}
    <p class="card text-center text-sm text-gray-600">No hay agrupamientos para mostrar con este filtro.</p>
  {/each}
</div>
