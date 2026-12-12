<script lang="ts">
  import FichaPreceptor from '$lib/components/FichaPreceptor.svelte';
  import EncabezadoInforme from '$lib/components/EncabezadoInforme.svelte';
  import CompartirFamilia from '$lib/components/CompartirFamilia.svelte';
  import { mensajeFamiliar } from '$lib/preceptoria/comunicacion.js';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const inicial = () => ({ asistencia: true, convivencia: false, reincorporacion: false, entrevista: false });
  let incluir = $state(inicial());
  // No transferir una selección o aprobación entre dos informes, ni siquiera entre homónimos.
  $effect(() => { void data; incluir = inicial(); });
  const mensaje = $derived(data.informe ? mensajeFamiliar(data.informe, incluir) : '');
</script>

<svelte:head><title>Informe individual para la familia · Preceptoría</title></svelte:head>
<section class="space-y-4">
  <div class="print:hidden">
    <h1 class="text-xl font-bold">Informe para la familia</h1>
    <p class="text-sm text-gray-600">Seleccioná un curso y un estudiante. Las notas internas, los motivos y el texto de las actas quedan fuera del mensaje.</p>
  </div>
  <FichaPreceptor ficha={data.ficha} mes={data.mes} hasta={data.hasta} />
  {#if data.informe && data.ficha.alumno && data.ficha.curso}
    {@const alumno = data.ficha.alumno}
    {@const ficha = '?curso=' + data.ficha.curso.id + '&alumno=' + alumno.id}
    {#key ficha + data.mes}
      <div class="grid items-start gap-4 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)] print:block">
        <div class="card space-y-3 print:hidden">
          <h2 class="font-semibold">Qué incluir</h2>
          <label><input type="checkbox" bind:checked={incluir.asistencia} /> Asistencia pública confirmada</label>
          <label><input type="checkbox" disabled={!data.informe.amonestaciones} bind:checked={incluir.convivencia} /> Aviso de amonestaciones ({data.informe.amonestaciones})</label>
          <label><input type="checkbox" disabled={!data.informe.reincorporaciones.length} bind:checked={incluir.reincorporacion} /> Reincorporaciones autorizadas ({data.informe.reincorporaciones.length})</label>
          <label><input type="checkbox" bind:checked={incluir.entrevista} /> Invitar a revisar un acta en persona</label>
          <a class="block py-2 text-sm underline" href={'/preceptor/libro' + ficha}>Ver libro y firmas</a>
          <a class="block py-2 text-sm underline" href={'/preceptor/legajo/' + alumno.id + '?curso=' + data.ficha.curso.id}>Volver al legajo individual</a>
        </div>
        <article class="card space-y-4">
          <EncabezadoInforme titulo="Informe de Preceptoría" subtitulo={alumno.nombre} />
          {#if mensaje}
            <p class="whitespace-pre-line text-sm leading-6">{mensaje}</p>
            <p class="text-xs text-gray-600 print:hidden">El nombre del estudiante figura en el encabezado para imprimir. El mensaje de WhatsApp lo omite.</p>
            <CompartirFamilia titulo="Informe de Preceptoría" destino={alumno.nombre} texto={mensaje} />
            <button type="button" class="btn-secondary print:hidden" onclick={() => window.print()}>Imprimir informe o guardar PDF</button>
          {:else}
            <p role="status">Seleccioná al menos una sección para preparar el informe.</p>
          {/if}
        </article>
      </div>
    {/key}
  {/if}
</section>
<style>
  label{display:flex;align-items:flex-start;gap:.65rem;font-size:.9rem;padding:.35rem 0}
  input{accent-color:#5d345e;min-width:1.15rem;height:1.15rem;margin-top:.1rem}
</style>
