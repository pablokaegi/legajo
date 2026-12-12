<script lang="ts">
  import EncabezadoInforme from '$lib/components/EncabezadoInforme.svelte';
  import CompartirFamilia from '$lib/components/CompartirFamilia.svelte';
  import { fechaFamilia, mensajeAcompanamiento, type RegistroFamiliar } from '$lib/informes/familia.js';

  let { alumno, curso, registros }: {
    alumno: string; curso: string | null; registros: RegistroFamiliar[];
  } = $props();

  let seleccion = $state<number[]>([]);
  let mensaje = $state('');
  const elegidos = $derived(registros.filter((_, i) => seleccion.includes(i)));
  const texto = $derived(mensajeAcompanamiento(alumno, elegidos, mensaje));
</script>

<article class="card space-y-4 print:shadow-none print:border-0">
  <EncabezadoInforme titulo="Informe de acompañamiento" />
  <p><strong>{alumno}</strong>{curso ? ' · ' + curso : ''}</p>

  <section class="space-y-3 print:hidden">
    <h2 class="text-base font-semibold">Preparar la versión para la familia</h2>
    <p class="text-sm text-gray-600">Elegí qué registros incluir o redactá un mensaje propio. El informe impreso y el mensaje compartirán la misma selección. Evitá datos de salud, notas internas y nombres de terceros.</p>
    {#if registros.length}
      <fieldset class="space-y-2">
        <legend class="text-sm font-medium">Registros marcados para la familia</legend>
        {#each registros as r, indice}
          <label class="flex items-start gap-3 border rounded-xl p-3 cursor-pointer text-sm">
            <input type="checkbox" class="mt-1" value={indice} bind:group={seleccion} />
            <span class="space-y-1 min-w-0 break-words">
              <strong class="block">{fechaFamilia(r.fecha)}</strong>
              <span class="block whitespace-pre-line">{r.descripcion}</span>
              {#if r.acuerdos}<span class="block whitespace-pre-line">Acuerdos · {r.acuerdos}</span>{/if}
            </span>
          </label>
        {/each}
      </fieldset>
    {:else}
      <p class="text-sm rounded-lg bg-amber-50 p-3 text-amber-950">Todavía no se marcó ninguna intervención para incluir en el informe familiar. Podés redactar una síntesis acá o marcar una intervención al registrarla en la ficha.</p>
    {/if}
    <label class="block space-y-1">
      <span class="text-sm font-medium">Mensaje del gabinete</span>
      <textarea class="form-input text-sm" rows="4" maxlength="1500" bind:value={mensaje}
        placeholder="Qué avances observamos, cómo acompañar desde casa y cuándo volveremos a conversar."></textarea>
    </label>
    <p class="text-xs text-gray-600">El texto se usa solo en esta vista y se pierde al salir. Confirmá con dirección que el contacto es adecuado.</p>
    {#if texto}
      <div class="space-y-3">
        <CompartirFamilia titulo="Informe de acompañamiento" {texto} destino={alumno} />
        <button type="button" class="btn-secondary text-sm" onclick={() => window.print()}>Imprimir selección / Guardar PDF</button>
      </div>
    {/if}
  </section>

  {#if texto}
    <div class="hidden print:block space-y-4">
      {#each elegidos as r}
        <div class="space-y-1">
          <h3 class="font-semibold">{fechaFamilia(r.fecha)}</h3>
          <p class="whitespace-pre-line">{r.descripcion}</p>
          {#if r.acuerdos}<p class="whitespace-pre-line">Acuerdos · {r.acuerdos}</p>{/if}
        </div>
      {/each}
      {#if mensaje.trim()}<p class="whitespace-pre-line">{mensaje.trim()}</p>{/if}
      <div class="grid grid-cols-2 gap-10 pt-12 text-center text-xs text-gray-600 break-inside-avoid">
        <div class="border-t border-gray-400 pt-1">Equipo de orientación</div>
        <div class="border-t border-gray-400 pt-1">Familia (firma y aclaración)</div>
      </div>
    </div>
  {/if}
</article>
