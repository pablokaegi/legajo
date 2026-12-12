<script lang="ts">
  import { enhance } from '$app/forms';
  import type { SubmitFunction } from '@sveltejs/kit';
  import { sugerirRoles, type Periodo } from '$lib/aula/cursoScrum.js';
  import type { EquipoScrum } from '$lib/aula/scrum.js';
  import { untrack } from 'svelte';

  let {equipo,alumnos,hoy,periodo,campos,conjunto,cantidad,alGuardar}:{
    equipo:EquipoScrum; alumnos:{id:number;nombre:string}[];hoy:string;periodo:Periodo;
    campos:Record<string,string>;conjunto:boolean;cantidad:number;alGuardar:()=>void;
  }=$props();

  const ultimo=$derived(equipo.sprints.at(-1));
  const inicio=$derived(!ultimo || !!ultimo.cierre);
  const sugeridos=$derived(sugerirRoles(alumnos,ultimo));
  const fechaFin=(h:string,fin:string)=>{
    const d=new Date(h+'T12:00:00Z');
    d.setUTCDate(d.getUTCDate()+6);
    const semana=d.toISOString().slice(0,10);
    return semana>fin?fin:semana;
  };
  let lider=$state(untrack(()=>inicio?sugeridos.lider:alumnos.find(a=>a.id===ultimo?.lider)?.id??sugeridos.lider));
  let referente=$state(untrack(()=>inicio?sugeridos.referente:alumnos.find(a=>a.id===ultimo?.referente)?.id??sugeridos.referente));
  let desde=$state(untrack(()=>hoy));
  let hasta=$state(untrack(()=>fechaFin(hoy,periodo.hasta)));
  let objetivo=$state(''), listo=$state(''), tareas=$state('');
  let todos=$state(false);
  let guardando=$state(false);
  const iguales=$derived(lider===referente && alumnos.length>1);
  const faltan=$derived(ultimo?.tareas.filter(t=>t.estado!=='hecha').length??0);
  const guardar:SubmitFunction=({cancel})=>{
    if (guardando || iguales) return cancel();
    guardando=true;
    return async({result,update})=>{
      try {
        await update({reset:false});
        if(result.type==='success') alGuardar();
      } finally {guardando=false;}
    };
  };
  const ejemplos=[
    {nombre:'Investigación',objetivo:'Responder una pregunta de investigación y explicar el resultado a la clase.',
      listo:'La conclusión usa dos datos verificables, incluye sus fuentes y se entiende sin leer las notas.',
      tareas:['Elegir la pregunta y proponer una explicación','Buscar y comparar dos datos de fuentes confiables','Preparar una lámina con la conclusión','Ensayar la presentación y repartir la palabra']},
    {nombre:'Resolución de problemas',objetivo:'Resolver un problema de dos maneras y comparar los resultados.',
      listo:'Se entienden los datos, cada paso está justificado y se verificó el resultado.',
      tareas:['Identificar los datos y la incógnita','Desarrollar una primera estrategia','Probar otro procedimiento','Comparar y explicar las dos soluciones']},
    {nombre:'Producción escrita',objetivo:'Escribir y publicar una recomendación de lectura para el curso.',
      listo:'El texto presenta una opinión, la fundamenta con un ejemplo y fue revisado por otra persona.',
      tareas:['Elegir la lectura y a quién va dirigida','Seleccionar un ejemplo del texto','Redactar la recomendación','Revisar el borrador con un compañero']}
  ];
  function ejemplo(e:typeof ejemplos[number]) {
    objetivo=e.objetivo;listo=e.listo;tareas=e.tareas.join('\n');
  }
</script>

<form method="POST" action="?/guardar" use:enhance={guardar}>
  {#each Object.entries(campos) as [k,v]}<input type="hidden" name={k} value={v}/>{/each}
  <input type="hidden" name="operacion" value={inicio?'iniciar':'roles'}/>
  <div class="columnas">
    {#if inicio}
      <section>
        <h2>Planificar el sprint {(ultimo?.numero??0)+1}</h2>
        <p>Acuerden qué van a entregar al terminar esta ronda de trabajo.</p>
        {#if ultimo?.cierre}
          <aside><strong>Acuerdo anterior</strong><p>{ultimo.cierre.mejorar}</p>
            {#if faltan}<p>Las {faltan} tareas sin terminar pasarán al backlog para que elijan cuáles retomar.</p>{/if}
          </aside>
        {/if}
        {#if !objetivo && !listo && !tareas}
          <div class="plantillas"><p>Empezar con un ejemplo editable</p>
            {#each ejemplos as e}<button type="button" onclick={()=>ejemplo(e)}>{e.nombre}</button>{/each}
          </div>
        {/if}
        <label>Objetivo del sprint
          <textarea required name="objetivo" maxlength="240" rows="2" bind:value={objetivo} placeholder="¿Qué van a lograr en estas clases?"></textarea>
        </label>
        <label>¿Cuándo está terminado?
          <textarea required name="listo" maxlength="240" rows="2" bind:value={listo} placeholder="Una condición observable que el equipo pueda comprobar."></textarea>
        </label>
        <div class="fechas">
          <label>Desde<input name="desde" type="date" min={ultimo?.cierre?.fecha??periodo.desde} max={periodo.hasta} bind:value={desde} required/></label>
          <label>Hasta inclusive<input name="hasta" type="date" min={desde>hoy?desde:hoy} max={periodo.hasta} bind:value={hasta} required/></label>
        </div>
        <label>Tareas iniciales <span>Opcional</span>
          <textarea rows="5" name="tareasIniciales" maxlength="1500" bind:value={tareas} placeholder="Una tarea por línea"></textarea>
        </label>
        <p>Hasta 12 tareas, una por línea. Se reparten entre los integrantes y podés reasignarlas en el tablero.</p>
      </section>
    {/if}

    <section>
      <h2>Identidad y roles</h2>
      <label>Nombre del equipo<input name="nombre" value={equipo.nombre} maxlength="50" required/></label>
      <label>Líder de equipo
        <select name="lider" bind:value={lider} required>
          {#each alumnos as a}<option value={a.id}>{a.nombre}</option>{/each}
        </select>
      </label>
      <p>Facilita la daily, reparte la palabra y pide ayuda cuando el equipo se traba.</p>
      <label>Referente de entrega
        <select name="referente" bind:value={referente} required>
          {#each alumnos as a}<option value={a.id}>{a.nombre}</option>{/each}
        </select>
      </label>
      <p>Acuerda las prioridades con el docente y comprueba que el producto cumpla los criterios.</p>
      {#if iguales}
        <p class="alerta" role="alert">Elegí dos personas distintas para estos roles.</p>
      {:else if alumnos.length===1}
        <p>El único integrante activo cubre ambos roles.</p>
      {/if}
      {#if ultimo && alumnos.length>1}
        {#if inicio}<aside>Se sugirió una rotación para que otros compañeros practiquen la coordinación.</aside>
        {:else}<button type="button" class="rotar" onclick={()=>{lider=sugeridos.lider;referente=sugeridos.referente;}}>Proponer rotación de roles</button>{/if}
      {/if}
      {#if conjunto && inicio}
        <aside>
          <label class="check"><input type="checkbox" name="todos" value="si" bind:checked={todos}/>Iniciar en los {cantidad} equipos</label>
          <p>Se comparte la consigna, el plazo y las tareas. Los demás equipos reciben roles iniciales propios que podés cambiar.</p>
        </aside>
      {/if}
      <button class="principal" disabled={guardando||iguales}>{guardando?'Guardando…':!inicio?'Guardar roles':todos?'Iniciar sprint en los '+cantidad+' equipos':'Iniciar sprint'}</button>
    </section>
  </div>
</form>

<style>
  .columnas{display:grid;gap:1rem;align-items:start;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
  section{display:grid;min-width:0;gap:.85rem;background:white;border:1px solid #e3dae2;border-radius:1rem;padding:clamp(.9rem,2.7vw,1.45rem)}
  section:only-child{grid-column:1/-1;max-width:42rem;width:100%}
  h2{color:#40213e;font-size:1.14rem;font-weight:750}
  p{font-size:.875rem;line-height:1.5;color:#625660;overflow-wrap:anywhere}
  label{display:block;color:#40213e;font-weight:650;font-size:.91rem;min-width:0}
  input:not([type=checkbox]),select,textarea{display:block;color:#352635;font:inherit;font-weight:400;margin-top:.35rem;width:100%;min-width:0;border:1px solid #cbb9ca;border-radius:.6rem;padding:.62rem;background:white;min-height:2.8rem;resize:vertical}
  :is(input,textarea,select,button):focus-visible{outline:3px solid #aa82ae;outline-offset:2px}
  label span{color:#796879;font-size:.8rem;font-weight:400}
  .fechas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}
  .plantillas{display:flex;flex-wrap:wrap;gap:.42rem}
  .plantillas p{width:100%}
  button{font-weight:650;padding:.7rem .85rem;border-radius:.7rem;cursor:pointer;min-height:44px;background:#f4edf4;color:#61335c;font-size:.88rem}
  .principal{background:#57284e;color:white;font-size:.96rem}
  button:disabled{opacity:.55;cursor:default}
  aside{display:grid;gap:.45rem;background:#f7f1f7;color:#542f50;border-radius:.85rem;padding:1rem;font-size:.9rem}
  .check{display:flex;align-items:center;gap:.5rem}
  .check input{width:1.18rem;height:1.18rem;accent-color:#67385e}
  .alerta{color:#94283c}
  @media(max-width:780px){.columnas{grid-template-columns:minmax(0,1fr)}}
  @media(max-width:460px){.fechas{grid-template-columns:1fr}}
</style>
