<script lang="ts">
  import { invalidate } from '$app/navigation';
  import { onMount } from 'svelte';
  import type { PageProps } from './$types';
  import PestanasGrupos from '$lib/components/PestanasGrupos.svelte';
  let {data,form}:PageProps=$props();
  const s=$derived(data.sesion);
  const bancos=$derived(s.tipo==='bancos');
  const anterior=$derived(s.tipo==='legado');
  const terminado=$derived(s.finalizado||!!(s.hasta && s.hasta<data.hoy));
  const activa=$derived(!!s.grupoId&&!terminado&&s.fecha<=data.hoy);
  const faltan=$derived(data.total-data.emitidos);
  const url=$derived('/agrupamientos/'+s.id);
  const fecha=(d:string)=>d.split('-').reverse().join('/');
  const metodo={afinidad:'Por votación',azar:'Al azar',desempeno:'Por desempeño'};
  onMount(()=>{
    let ocupado=false;
    const refrescar=async()=>{
      if (!data.habilitada || document.hidden || ocupado) return;
      ocupado=true;
      try {await invalidate('app:agrupamiento');} finally {ocupado=false;}
    };
    const timer=setInterval(refrescar,15000);
    document.addEventListener('visibilitychange',refrescar);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refrescar);};
  });
</script>
<svelte:head><title>{s.titulo} · Agrupamientos</title></svelte:head>
<div class="space-y-4">
  <a href="/agrupamientos" class="text-sm font-semibold text-indigo-700 print:hidden">← Agrupamientos</a>
  <header class="space-y-1">
    <p class="text-xs font-bold uppercase tracking-wide text-indigo-700">{bancos?'Bancos del curso':anterior?'Votación anterior':'Trabajo en grupo'} · {s.cursoNombre}</p>
    <h1 class="text-2xl font-bold text-gray-900">{s.titulo}</h1>
    <p class="text-sm text-gray-600">{fecha(s.fecha)}{s.hasta?' al '+fecha(s.hasta):''}
      {#if !anterior} · {metodo[s.criterio]} · {bancos?'En parejas':'Hasta '+s.tamano+' integrantes'}{/if}</p>
  </header>
  {#if s.tipo==='trabajo' && s.grupoId && data.gestion}
    <PestanasGrupos scrum={false} id={s.id}/>
  {/if}
  {#if form?.error}<p role="alert" class="rounded-lg bg-rose-50 p-3 text-rose-800">{form.error}</p>{/if}
  {#if form?.ok}<p role="status" class="text-emerald-800">{form.ok}</p>{/if}
  {#if data.altas>0}<p class="card text-sm">Hay {data.altas} incorporaciones posteriores al inicio. Para incluirlas, armá una nueva distribución. Los lugares de quienes ya no cursan quedan libres.</p>{/if}

  {#if s.grupoId}
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950 print:hidden" role="status">
      <div>
        <strong>{terminado?'Período finalizado':activa?'Distribución vigente':'Distribución programada'}</strong>
        <p>{s.criterio==='afinidad'?'Votación cerrada. ':''}{bancos?'El plano quedó guardado.':'Los equipos quedaron guardados.'}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        {#if activa}<a href="/pizarra/{s.cursoId}?tab={bancos?'plano':'grupos&equipo='+s.grupoId}" class="btn-primary">Abrir pizarra</a>{/if}
        <button class="btn-secondary" onclick={()=>window.print()}>Imprimir</button>
      </div>
    </div>
  {:else if s.finalizado}
    <p class="card">Votación cancelada. Los votos recibidos se conservan para gabinete.</p>
  {:else if s.criterio==='afinidad'}
    <section class="card space-y-3 print:hidden">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-bold text-gray-900">{data.habilitada?'Votación abierta':terminado?'Plazo vencido':'Votación cerrada'}</h2>
        <strong aria-live="polite" class="text-indigo-800">{data.emitidos} de {data.total} votos</strong>
      </div>
      <progress class="h-2 w-full" value={data.emitidos} max={data.total||1}></progress>
      {#if data.habilitada && !anterior}
        <p class="text-sm text-gray-600">Con el último voto aparecerán acá {bancos?'los bancos asignados':'los equipos'}. Esta pantalla se actualiza sola.</p>
      {/if}
      {#if data.gestion && data.habilitada}
        <div class="flex flex-wrap gap-2">
          <a class="btn-primary" href="{url}/votar">Votar en esta tablet</a>
          {#if data.conEnlaces}
            <a class="btn-secondary" href="{url}/votar?enlaces=1#enlaces">Repartir enlaces individuales</a>
          {:else}
            <form method="POST" action="?/pases"><button class="btn-secondary" name="habilitar" value="si">Habilitar enlaces individuales</button></form>
          {/if}
        </div>
        <p class="text-xs text-gray-600">Supervisá la tablet docente. Si usan su celular, entregá a cada estudiante solo su enlace.</p>
        {#if data.conEnlaces}
          <form method="POST" action="?/pases"><button class="text-xs text-indigo-700 underline" name="habilitar" value="no">Desactivar los enlaces de esta votación</button></form>
        {/if}
      {/if}
      {#if data.gestion && data.emitidos>0}
        {#if anterior && !data.division}
          <p class="text-sm">Para activar el plano, administración debe vincular esta materia a su curso.</p>
          {#if data.admin}<a class="btn-secondary" href="/agrupamientos/nueva?tipo=bancos">Vincular curso</a>{/if}
        {:else}
          <form method="POST" action="?/cerrar" class="space-y-3">
            {#if anterior}
              <label class="block text-sm">Activar en {data.division} desde hoy hasta
                <input class="form-input" type="date" min={data.hoy} name="hasta" required/>
              </label>
            {/if}
            {#if faltan>0}
              <label class="block text-sm"><input type="checkbox" name="parcial" value="si" required/>
                Cerrar sin esperar {faltan} voto(s). Se incluirá a quienes faltan sin inventar puntajes.</label>
            {/if}
            <button class="btn-primary">{anterior?'Recuperar votos y guardar plano':bancos?'Cerrar y mostrar bancos':'Cerrar y mostrar equipos'}</button>
          </form>
        {/if}
      {/if}
      {#if data.simular && data.habilitada && faltan>0}
        <details class="text-sm text-gray-600">
          <summary class="cursor-pointer">Prueba con alumnos de la demo</summary>
          <form class="mt-2" method="POST" action="?/cerrar">
            <p class="mb-2">Se completarán los {faltan} votos pendientes con puntajes simulados y un pedido de separación. Se conservarán los votos existentes.</p>
            <button name="simular" value="si" class="btn-secondary">Simular votos pendientes y cerrar</button>
          </form>
        </details>
      {/if}
    </section>
  {/if}

  {#each data.resultado as res}
    {@const plano=bancos || res.id===0}
    <section class="card space-y-4">
      <h2 class="text-lg font-bold text-gray-900">{anterior?res.nombre:bancos?'Plano del aula':'Equipos de trabajo'}</h2>
      {#if res.id===0}<p class="text-sm text-gray-600">Vista previa calculada con los votos anteriores. El plano se confirma al elegir un plazo.</p>{/if}
      {#if plano}<div class="mx-auto w-3/4 rounded-lg bg-slate-800 py-2 text-center text-xs font-bold uppercase tracking-widest text-white">Frente del aula</div>{/if}
      <div class="grid gap-3 {plano?'plano':'sm:grid-cols-2'}">
        {#each res.grupos as grupo,i}
          <article class="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
            <h3 class="mb-2 text-xs font-bold uppercase tracking-wide text-indigo-700">{plano?'Banco':'Equipo'} {i+1}</h3>
            <ul class="space-y-1">
              {#each grupo as a}<li class="rounded-md bg-white p-2 text-sm font-semibold text-gray-900">{a.nombre}</li>{/each}
              {#if !grupo.length || (plano && grupo.length===1)}<li class="rounded-md border border-dashed p-2 text-xs text-gray-600">Lugar libre</li>{/if}
            </ul>
          </article>
        {/each}
      </div>
      {#if !res.grupos.length}
        <p>El resultado no está disponible. Revisá el padrón.</p>
      {/if}
    </section>
  {/each}
  {#if data.reservado || (data.gestion && s.grupoId)}
    <section class="card space-y-2 print:hidden">
      <h2 class="font-bold text-gray-900">{data.reservado?'Seguimiento de gabinete':'Evaluación del período'}</h2>
      <p class="text-sm text-gray-600">{data.reservado?'Consultá los antecedentes y las respuestas individuales en la vista reservada. ':''}{terminado?'Podés registrar cómo funcionó y compartir una encuesta individual.':'Cuando termine el período podrás evaluar la experiencia y compartir las encuestas por WhatsApp.'}</p>
      <a class="btn-primary" href="{url}/seguimiento">{data.reservado?'Abrir seguimiento':terminado?'Evaluar y compartir encuestas':'Ver seguimiento'}</a>
      {#if data.reservado && s.criterio==='afinidad' && data.emitidos}
        <a class="btn-secondary" href="{url}/estadisticas">Análisis de la votación</a>
        {#if anterior}<a class="btn-secondary" href="{url}/resultados">Resultados anteriores</a>{/if}
      {/if}
    </section>
  {/if}
  {#if data.gestion && !anterior && !s.finalizado && (!terminado || !s.grupoId)}
    <details class="card text-sm print:hidden">
      <summary class="cursor-pointer font-medium text-gray-700">{s.grupoId?'Finalizar período antes de la fecha':'Cancelar votación'}</summary>
      <form class="mt-3 space-y-3" method="POST" action="?/finalizar">
        <input type="hidden" name="conResultado" value={s.grupoId?'si':'no'}/>
        <label class="block"><input type="checkbox" name="confirmar" value="si" required/>
          {s.grupoId?'Dejar de mostrar esta distribución en la pizarra y habilitar la evaluación final.':'Cerrar sin generar una distribución. Los votos ya registrados se conservarán.'}</label>
        <button class="btn-secondary">{s.grupoId?'Finalizar período':'Confirmar cancelación'}</button>
      </form>
    </details>
  {/if}
</div>
<style>
  .plano{grid-template-columns:repeat(3,minmax(0,1fr))}
  li{overflow-wrap:anywhere}
  article{break-inside:avoid}
  progress{accent-color:#4f46e5}
  @media screen and (max-width:520px){.plano{gap:.25rem}.plano article{padding:.35rem}.plano li{font-size:.73rem;padding:.25rem}}
</style>
