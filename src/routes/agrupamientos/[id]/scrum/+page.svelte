<script lang="ts">
  import { goto } from '$app/navigation';
  import type {PageProps} from './$types';
  import PestanasGrupos from '$lib/components/PestanasGrupos.svelte';
  import PlanScrum from '$lib/components/PlanScrum.svelte';
  import RitualesScrum from '$lib/components/RitualesScrum.svelte';
  import TableroScrum from '$lib/components/TableroScrum.svelte';

  let {data,form}:PageProps=$props();
  const t=$derived(data.trabajo);
  const p=$derived(data.periodo);
  const grupo=$derived(data.equipos[data.seleccion-1]);
  const alumnos=$derived(grupo.alumnos);
  const actual=$derived(data.equipo.sprints.at(-1));
  const historial=$derived(data.equipo.sprints.filter(s=>s.cierre).reverse());
  const puede=$derived(data.disponibles);
  const url=$derived('/agrupamientos/'+t.id+'/scrum');
  const campos=$derived({equipo:String(data.seleccion),grupoId:String(t.grupoId),revision:String(data.revision)});
  const vencido=$derived(p.finalizado || p.hasta<data.hoy);
  const fecha=(d:string)=>d.split('-').reverse().join('/');
  const nombre=(id:number)=>alumnos.find(a=>a.id===id)?.nombre??'Sin matrícula activa';
  const secciones=$derived([
    {id:'plan',titulo:!actual?'Planificar sprint':actual.cierre?'Nuevo sprint':'Equipo y roles',visible:puede.iniciar||puede.roles},
    {id:'tablero',titulo:'Tablero',visible:!!actual},
    {id:'daily',titulo:'Daily',visible:!!actual},
    {id:'retro',titulo:'Revisión y retro',visible:!!actual},
    {id:'historial',titulo:'Historial',visible:!!historial.length}
  ].filter(v=>v.visible));
  const vista=$derived(secciones.find(v=>v.id===data.consulta)?.id ??
    (!actual || (puede.roles&&!puede.rolesValidos)?'plan':grupo.vencida||actual.cierre?'retro':'tablero'));
  const ruta=(n:number,v='')=>url+'?equipo='+n+(v?'&vista='+v:'');
  const trasPlan=()=>goto(ruta(data.seleccion,'tablero'),{noScroll:true,replaceState:true});
  const disponibles=$derived(data.equipos.filter(e=>e.alumnos.length).length);
  const conAyuda=$derived(data.equipos.filter(e=>e.necesitaAyuda).length);
  function estado(e:typeof grupo) {
    if (!e.alumnos.length) return 'Sin matrícula activa';
    if (!e.numeroSprint) return 'Sin iniciar';
    if (e.cerrada) return 'Sprint cerrado';
    if (vencido || e.vencida) return 'Falta revisar';
    if (e.futura) return 'Programado';
    if (e.necesitaAyuda) return 'Pidió ayuda';
    return e.dailyHoy?'Daily de hoy lista':'Falta la daily';
  }
</script>

<svelte:head><title>Scrum · {t.titulo} · Legajo</title></svelte:head>
<div class="scrum">
  <div class="volver">
    <a href="/agrupamientos/scrum?curso={t.curso}">← Trabajos de la materia</a>
    {#if !vencido && p.desde<=data.hoy}
      <a href="/pizarra/{t.curso}?tab=grupos&equipo={t.grupoId}">Proyectar equipos y roles ↗</a>
    {/if}
  </div>
  <PestanasGrupos scrum id={t.id}/>
  <header>
    <div>
      <p class="materia">{t.materia} · {fecha(p.desde)} al {fecha(p.hasta)}</p>
      <h1>{t.titulo}</h1>
    </div>
    <span class="contador">{disponibles} {disponibles===1?'equipo':'equipos'}{conAyuda?' · '+conAyuda+' con pedido de ayuda':''}</span>
  </header>
  <nav class="equipos" aria-label="Elegir equipo">
    {#each data.equipos as e}
      <a aria-current={e.numero===data.seleccion?'page':undefined} href={ruta(e.numero)} data-sveltekit-noscroll>
        <strong>{e.nombre}</strong>
        <span class="estado" class:ayuda={e.necesitaAyuda}>{estado(e)}</span>
        {#if e.numeroSprint}
          <span>Sprint {e.numeroSprint} · {e.hechas}/{e.total} hechas</span>
          <progress aria-label={'Tareas de '+e.nombre} value={e.hechas} max={e.total||1}></progress>
        {:else}<span>{e.alumnos.length} integrantes</span>{/if}
      </a>
    {/each}
  </nav>
  {#if !alumnos.length}
    <p class="aviso">Ya no quedan estudiantes activos en este equipo. Los registros se conservan.</p>
  {:else}
    <div class="equipo">
      <h2>{grupo.nombre}</h2>
      <ul>{#each alumnos as a}
        <li>{a.nombre}
          {#if actual?.lider===a.id}<b> · Líder</b>{/if}
          {#if actual?.referente===a.id}<b> · Entrega</b>{/if}
        </li>
      {/each}</ul>
    </div>
    {#if p.desde>data.hoy}
      <p class="aviso">Podrás iniciar el primer sprint el {fecha(p.desde)}, al comenzar este trabajo.</p>
    {:else if vencido && !actual}
      <p class="aviso">El trabajo terminó sin sprints para este equipo.</p>
    {:else}
      {#if actual && vista!=='historial' && !(vista==='plan'&&actual.cierre)}
        <section class="objetivo">
          <div class="ronda">
            <strong>Sprint {actual.numero}</strong>
            <span>{fecha(actual.desde)} al {fecha(actual.hasta)}</span>
          </div>
          <div>
            <h2>{actual.objetivo}</h2>
            <p><strong>Se considera terminado cuando</strong> · {actual.listo}</p>
          </div>
        </section>
      {/if}
      {#if actual && !actual.cierre && (vencido || grupo.vencida)}
        <p class="aviso">Terminó el plazo. Registrá la revisión y la retrospectiva para cerrar el sprint.</p>
      {:else if puede.roles && !puede.rolesValidos}
        <p class="aviso">Cambió la matrícula. Volvé a asignar los roles para continuar.</p>
      {:else if grupo.futura && !grupo.cerrada}
        <p class="aviso">Podés planificar las tareas. La daily se habilita el {fecha(actual!.desde)}.</p>
      {/if}
      {#if secciones.length>1}
        <nav aria-label="Etapas del trabajo" class="vistas">
          {#each secciones as opcion}
            <a href={ruta(data.seleccion,opcion.id)} aria-current={vista===opcion.id?'page':undefined} data-sveltekit-noscroll>{opcion.titulo}</a>
          {/each}
        </nav>
      {/if}
      {#if form?.error}
        <p role="alert" class="aviso fallo">{form.error}</p>
      {:else if form?.ok}
        <p role="status" class="aviso bien">{form.ok}</p>
      {/if}
      {#key [data.seleccion,data.revision,vista].join('-')}
        {#if vista==='plan' && (puede.iniciar || puede.roles)}
          <PlanScrum equipo={data.equipo} {alumnos} hoy={data.hoy} periodo={p} {campos} conjunto={data.conjunto} cantidad={disponibles} alGuardar={trasPlan}/>
        {:else if actual && vista==='tablero'}
          <TableroScrum tareas={actual.tareas} {alumnos} editable={puede.tareas} {campos}/>
        {:else if actual && (vista==='daily'||vista==='retro')}
          <RitualesScrum {vista} sprint={actual} {alumnos} editable={vista==='daily'?puede.daily:puede.cerrar} {campos} hoy={data.hoy}/>
          {#if actual.cierre && vista==='retro' && puede.iniciar}
            <a class="siguiente" href={ruta(data.seleccion,'plan')}>Planificar el siguiente sprint →</a>
          {/if}
        {:else if vista==='historial'}
          <h2>Sprints cerrados</h2>
          {#each historial as s}
            <details>
              <summary>Sprint {s.numero} · {s.objetivo} · {fecha(s.cierre!.fecha)}</summary>
              <p><b>Líder</b> · {nombre(s.lider)} &nbsp; <b>Entrega</b> · {nombre(s.referente)}</p>
              <p><b>Criterio de cierre</b> · {s.listo}</p>
              <RitualesScrum vista="retro" sprint={s} {alumnos} editable={false} {campos} hoy={data.hoy}/>
              <RitualesScrum vista="daily" sprint={s} {alumnos} editable={false} {campos} hoy={data.hoy}/>
            </details>
          {/each}
        {/if}
      {/key}
    {/if}
  {/if}
</div>

<style>
  .scrum{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;color:#40213e;overflow-wrap:anywhere}
  .volver,header,.equipo,.vistas,ul{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
  .volver,header{justify-content:space-between}
  .volver{font-weight:650;font-size:.88rem;color:#733662}
  .volver a:hover{text-decoration:underline}
  .materia{font-size:.8rem;color:#735c6e;font-weight:600}
  h1{font-size:clamp(1.35rem,3vw,1.72rem);font-weight:760;letter-spacing:-.025em}
  h2{font-size:1.08rem;font-weight:750}
  .contador{font-weight:650;font-size:.9rem}
  .equipos{display:flex;gap:.65rem;overflow-x:auto;padding:.2rem .12rem .45rem}
  .equipos a{display:flex;flex-direction:column;flex:1 0 10.6rem;min-width:0;max-width:20rem;background:white;border:1px solid #dfd5df;border-radius:.9rem;padding:.9rem;gap:.24rem}
  .equipos a:hover,.equipos a[aria-current]{border-color:#6f4268}
  .equipos a[aria-current]{box-shadow:inset 0 0 0 1px #6f4268;background:#f6eef6}
  .equipos span{font-size:.8rem;color:#705c6f}
  .equipos .estado{font-weight:650;color:#4b3449}
  .equipos .ayuda{color:#904119}
  progress{width:100%;height:.42rem;accent-color:#764768;margin-top:auto}
  .equipo ul{gap:.4rem}
  .equipo li{border:1px solid #e5d9e4;background:white;color:#4c404e;font-size:.85rem;padding:.35rem .65rem;border-radius:.65rem}
  li b{color:#793d6a}
  .objetivo{background:#492541;color:#fffbff;display:grid;align-items:center;grid-template-columns:auto 1fr;gap:1.25rem;padding:1.1rem 1.25rem;border-radius:1rem}
  .objetivo p,.ronda span{display:block;font-size:.84rem;color:#f1deef;margin-top:.25rem}
  .ronda{padding-right:1.2rem;border-right:1px solid #84627f}
  .ronda strong{font-size:1.15rem}
  .vistas{gap:.4rem}
  .vistas a{display:flex;align-items:center;justify-content:center;flex:1 0 auto;min-height:44px;background:#fff;color:#5e3658;border:1px solid #ddcddc;border-radius:.75rem;font-size:.9rem;font-weight:680;padding:.55rem .8rem}
  .vistas a[aria-current],.vistas a:hover,.siguiente{background:#68395e;color:#fff;border-color:#68395e}
  .aviso,.siguiente{font-size:.92rem;font-weight:600;padding:.8rem 1rem;border-radius:.75rem}
  .aviso{background:#fff5dd;color:#77401d}
  .siguiente{justify-self:start}
  .fallo{color:#8a243b;background:#fff0f1}
  .bien{color:#1c634c;background:#e8f7ee}
  details{background:white;border-radius:1rem;border:1px solid #e4d9e3;padding:1rem}
  details>p{font-size:.9rem;margin:.75rem 0}
  summary{font-weight:650;cursor:pointer}
  @media(max-width:700px){.objetivo{grid-template-columns:1fr;gap:.5rem}.ronda{border:0;display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;padding:0}.ronda span{margin:0}.equipos a{flex-basis:9.4rem;padding:.7rem}}
</style>
