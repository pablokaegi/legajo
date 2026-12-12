<script lang="ts">
  import CompartirFamilia from '$lib/components/CompartirFamilia.svelte';
  import { mensajeClase, type CampoClase, type Clase } from '$lib/informes/familia.js';

  let { clase }: { clase: Clase } = $props();
  let campos = $state<CampoClase[]>([]);
  let mensaje = $state('');
  const texto = $derived(mensajeClase(clase, campos, mensaje));
</script>

<section class="border-t pt-3 space-y-3 text-sm print:hidden">
  <h3 class="font-semibold text-gray-900">Informe de clase para la familia</h3>
  <p class="text-gray-600">Elegí qué incluir de esta clase o escribí una síntesis. La nota interna queda fuera del informe.</p>
  {#if clase.actitud != null || clase.participacion != null || clase.tareaCompleta != null}
    <fieldset class="flex gap-3 flex-wrap">
      <legend class="sr-only">Indicadores para compartir</legend>
      {#if clase.tareaCompleta != null}
        <label class="flex gap-2 items-center">
          <input type="checkbox" bind:group={campos} value="tareaCompleta" />
          {clase.tareaCompleta ? 'Tarea completa' : 'Tarea pendiente'}
        </label>
      {/if}
      {#if clase.participacion != null}
        <label class="flex gap-2 items-center">
          <input type="checkbox" bind:group={campos} value="participacion" />
          Participación {clase.participacion}/5
        </label>
      {/if}
      {#if clase.actitud != null}
        <label class="flex gap-2 items-center">
          <input type="checkbox" bind:group={campos} value="actitud" />
          Actitud {clase.actitud}/5
        </label>
      {/if}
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
