<script lang="ts">
  import { hoyDeClase } from '$lib/informes/fecha.js';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const dia = (s: string) => s.split('-').reverse().join('/');
  let hoy = $state(hoyDeClase());
  const actual = $derived(data.actual && hoy <= data.actual.hasta ? data.actual : null);
  const sesion = $derived(data.sesion && hoy <= data.sesion.hasta ? data.sesion : null);
  const curso = $derived('/cursos/' + data.cursoId);
  $effect(() => {
    const reloj = setInterval(() => hoy = hoyDeClase(), 30_000);
    return () => clearInterval(reloj);
  });
</script>

<svelte:head><title>Plano del aula · {data.cursoNombre} — Legajo</title></svelte:head>

<section class="aula">
  <nav aria-label="Navegación del curso">
    <a href={curso}>← Volver al curso</a>
    {#if actual?.bancos.length && data.total}
      <a class="boton" href={'/pizarra/' + data.cursoId + '?tab=plano'}>Proyectar plano →</a>
    {/if}
  </nav>
  <header>
    <p>{data.cursoNombre}</p>
    <h1>Plano del aula</h1>
    {#if data.division}
      <p>Distribución común a las materias de <strong>{data.division}</strong>.</p>
    {/if}
  </header>
  {#if !data.total}
    <p class="aviso">No hay estudiantes con matrícula activa en esta materia.</p>
  {:else if !data.division}
    <p class="aviso">Primero hay que vincular esta materia con su división desde Agrupamientos.</p>
  {:else if !actual && sesion}
    <p class="aviso">Hay una votación de bancos abierta. El plano se publica cuando se cierra la votación.</p>
  {:else if !actual}
    <p class="aviso">No hay un plano vigente. Los bancos se organizan desde Agrupamientos.</p>
  {:else if !actual.bancos.length}
    <p class="aviso">No se pudo leer la distribución vigente. Revisá la sesión de bancos.</p>
  {:else}
    <div class="resumen">
      <strong>{actual.bancos.length} bancos</strong>
      <span>Del {dia(actual.fecha)} al {dia(actual.hasta)}</span>
    </div>
    <div class="frente">Frente del aula</div>
    <ol class="plano" style:--columnas={actual.columnas}>
      {#each actual.bancos as banco, i}
        <li>
          <h2>Banco {i + 1}</h2>
          <div class="asientos">
            {#each banco as estudiante}
              <span class:libre={!estudiante}>{estudiante?.nombre ?? 'Libre'}</span>
            {/each}
          </div>
        </li>
      {/each}
    </ol>
    {#if data.sinUbicar.length}
      <details>
        <summary>{data.sinUbicar.length} sin ubicación en la matrícula actual</summary>
        <p>{data.sinUbicar.map(a => a.nombre).join(' · ')}</p>
      </details>
    {/if}
  {/if}
  <footer>
    {#if sesion}
      <a class="boton" href={'/agrupamientos/' + sesion.id}>{actual ? 'Ver sesión de bancos' : 'Continuar votación'}</a>
    {:else if data.crear && !actual && data.total >= 2}
      <a class="boton" href={'/agrupamientos/nueva?tipo=bancos&curso=' + data.cursoId}>Organizar bancos</a>
    {/if}
    <a href="/agrupamientos">Ir a Agrupamientos</a>
  </footer>
</section>

<style>
  .aula{display:grid;gap:1rem;color:#39253c;--uva:#4b2d50;--borde:#e4d7e3}
  h1{color:var(--uva);font-weight:750;font-size:1.8rem;letter-spacing:-.025em}
  header p{color:#674b67}
  nav,footer,.resumen{display:flex;align-items:center;flex-wrap:wrap;gap:.75rem;justify-content:space-between}
  a,summary{font-size:.93rem;color:var(--uva);font-weight:600;min-height:44px;cursor:pointer}
  a{display:inline-flex;align-items:center}
  a:hover{text-decoration:underline;text-underline-offset:3px}
  .boton,.frente{background:var(--uva);color:white;border-radius:.8rem;padding:.65rem 1rem;font-weight:600;text-align:center}
  .aviso,details{border-radius:.85rem;padding:.9rem 1rem;background:#fff3de;color:#784018}
  summary{line-height:2.7rem}
  .resumen{font-size:.9rem}
  .plano{display:grid;gap:.8rem;grid-template-columns:repeat(var(--columnas),minmax(0,1fr))}
  li{padding:.6rem;border:1px solid var(--borde);background:#f7edf6;border-radius:.85rem;overflow-wrap:anywhere;break-inside:avoid}
  h2{font-weight:600;color:#684668;font-size:.85rem;margin-bottom:.4rem}
  .asientos{display:flex;flex-wrap:wrap;gap:.35rem}
  .asientos span{background:white;border-radius:.55rem;padding:.55rem;flex:1 1 7rem;text-align:center;font-size:.95rem;font-weight:600}
  .asientos .libre{font-weight:400;color:#766578}
  @media screen and (max-width:37rem){
    .plano{grid-template-columns:1fr;gap:.55rem}
    .asientos span{flex-basis:6rem}
  }
  @media print{
    nav,footer,details{display:none}
    .frente{border:1px solid currentColor;background:white;color:#39253c}
  }
</style>
