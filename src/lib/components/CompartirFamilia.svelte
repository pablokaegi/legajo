<script lang="ts">
  import { onMount } from 'svelte';
  let { texto, titulo, destino = '' }: { texto: string; titulo: string; destino?: string } = $props();
  let nativo = $state(false);
  let abierto = $state(false);
  let aceptado = $state(false);
  let estado = $state('');
  let pendiente = $state(false);
  let revision = $derived(JSON.stringify([destino, titulo, texto]));
  let visto = $state('');
  const confirmado = $derived(aceptado && abierto && visto === revision && Boolean(texto.trim()));
  onMount(() => { nativo = typeof navigator.share === 'function'; });
  $effect(() => {
    if (visto !== revision) {
      aceptado = false;
      abierto = false;
      estado = '';
    }
  });

  function revisar() {
    visto = revision;
    aceptado = false;
    estado = '';
    abierto = !abierto;
  }

  async function compartir(copiar: boolean) {
    if (!confirmado || pendiente) return;
    const version = revision;
    pendiente = true;
    try {
      if (copiar) await navigator.clipboard.writeText(texto);
      else await navigator.share({ text: texto });
      if (version === revision) estado = copiar
        ? 'Texto copiado. Abrí el chat individual, verificá el contacto, pegá el mensaje y revisalo antes de enviarlo.'
        : 'Se abrió el menú del dispositivo. Verificá el envío en WhatsApp.';
    } catch (e) {
      if (version === revision) estado = e instanceof Error && e.name === 'AbortError'
        ? 'Se canceló la acción.'
        : copiar ? 'El navegador bloqueó la copia. Podés seleccionar y copiar el texto de la vista previa.'
          : 'No se pudo abrir el menú de aplicaciones. Podés copiar el texto.';
    } finally {
      pendiente = false;
    }
  }
</script>

<div class="envio print:hidden">
  <button class="abrir" type="button" aria-expanded={abierto} onclick={revisar} disabled={!texto.trim() || pendiente}>
    {abierto ? 'Cerrar vista previa' : 'Compartir con la familia · WhatsApp'}
  </button>
  {#if abierto && visto === revision}
    <div class="revision">
      <p class="titulo">{titulo}</p>
      {#if destino}<p>Para la familia de <strong>{destino}</strong></p>{/if}
      <p class="ayuda">Se compartirá únicamente este mensaje. Usá el canal que acordó la institución con la familia.</p>
      <div class="mensaje" dir="auto">{texto}</div>
      <label>
        <input type="checkbox" bind:checked={aceptado} disabled={pendiente} />
        <span>Verifiqué el contacto del adulto autorizado y revisé que el texto no incluya información reservada ni datos de otros estudiantes.</span>
      </label>
      <p class="ayuda">{nativo ? 'Elegí WhatsApp en el menú de tu dispositivo o copiá el texto.' : 'Copiá el texto y pegalo en WhatsApp.'} Usá un chat individual. Legajo no envía mensajes automáticamente.</p>
      <div class="opciones">
        {#if nativo}<button type="button" class="abrir" disabled={!confirmado || pendiente} onclick={() => compartir(false)}>Elegir aplicación</button>{/if}
        <button type="button" class="copiar" disabled={!confirmado || pendiente} onclick={() => compartir(true)}>Copiar mensaje</button>
        {#if confirmado}<a href="https://web.whatsapp.com/" target="_blank" rel="noreferrer noopener" referrerpolicy="no-referrer">Abrir WhatsApp Web ↗</a>{/if}
      </div>
      {#if estado}<p role="status">{estado}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .envio{display:block;min-width:0;font-size:.9rem;text-align:left;line-height:1.5;white-space:normal;overflow-wrap:anywhere}
  button,.opciones a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.6rem .95rem;border-radius:.75rem;cursor:pointer;font-weight:600}
  .abrir{color:white;background:#12654e}
  button:disabled{opacity:.48;cursor:default}
  .revision{margin-top:.65rem;max-width:48rem;padding:1rem;background:#f1f8f6;color:#233d35;border:1px solid #bcddd2;border-radius:1rem;display:grid;gap:.65rem}
  .titulo{font-weight:700;font-size:1rem}
  .mensaje{white-space:pre-wrap;user-select:text;border:1px solid #d0dfda;background:white;padding:.9rem;border-radius:.7rem;color:#212d2a}
  .ayuda{color:#465e56;font-size:.84rem}
  label{display:flex;gap:.65rem;align-items:flex-start;cursor:pointer}
  input{flex:none;width:1.15rem;height:1.15rem;margin-top:.18rem;accent-color:#12654e}
  .opciones{display:flex;gap:.4rem;flex-wrap:wrap}
  .copiar,.opciones a{background:white;color:#105440;border:1px solid #85b5a4}
  @media print{.envio{display:none!important}}
</style>
