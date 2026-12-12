<script lang="ts">
  import CompartirFamilia from '$lib/components/CompartirFamilia.svelte';
  import { indicadoresClase, mensajeClase, type CampoClase, type Clase } from '$lib/informes/familia.js';

  let { clase }: { clase: Clase } = $props();
  let campos = $state<CampoClase[]>([]);
  let mensaje = $state('');
  const disponibles = $derived(indicadoresClase(clase));
  const texto = $derived(mensajeClase(clase, campos, mensaje));
</script>

<section class="border-t pt-3 space-y-3 text-sm print:hidden">
  <h3 class="font-semibold text-gray-900">Informe de clase para la familia</h3>
  <p class="text-gray-600">Elegí qué incluir de esta clase o escribí una síntesis. La nota interna queda fuera del informe.</p>
  {#if disponibles.length > 0}
    <fieldset class="flex gap-3 flex-wrap">
      <legend class="sr-only">Indicadores para compartir</legend>
      {#each disponibles as indicador (indicador.campo)}
        <label class="flex gap-2 items-center">
          <input type="checkbox" bind:group={campos} value={indicador.campo} />
          {indicador.texto}
        </label>
      {/each}
    </fieldset>
  {/if}
  <label class="block space-y-1">
    <span class="font-medium">Mensaje para la familia</span>
    <textarea bind:value={mensaje} rows="3" maxlength="1200" class="form-input text-sm"
      placeholder="Qué logró, qué necesita practicar y cómo acompañar desde casa. Omití nombres de compañeros y datos sensibles."></textarea>
  </label>
  {#if texto}
    <CompartirFamilia titulo="Informe de clase" {texto} destino={clase.alumnoNombre} />
  {/if}
</section>
