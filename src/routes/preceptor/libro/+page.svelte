<script lang="ts">
  import { enhance } from '$app/forms';
  import FichaPreceptor from '$lib/components/FichaPreceptor.svelte';
  import EncabezadoInforme from '$lib/components/EncabezadoInforme.svelte';
  import { dia } from '$lib/preceptoria/comunicacion.js';
  import type { PageProps } from './$types';
  let { data, form }: PageProps = $props();
  const partes = [
    { id: 'personal', nombre: 'Personal de la institución' },
    { id: 'estudiante', nombre: 'Estudiante' },
    { id: 'responsable', nombre: 'Responsable familiar' }
  ];
</script>
<svelte:head><title>Libro disciplinario · Preceptoría</title></svelte:head>

<div class="space-y-4">
  <div class="print:hidden">
    <h1 class="text-xl font-bold">Libro disciplinario</h1>
    <p class="text-sm text-gray-700">Cada amonestación genera un asiento. Consultá el original, firmá con tu cuenta y registrá las firmas en papel sin volver a cargar los hechos.</p>
  </div>
  <FichaPreceptor ficha={data.ficha} />
  {#if data.ficha.alumno && data.ficha.curso}
    {@const alumno = data.ficha.alumno}
    {@const curso = data.ficha.curso}
    {@const consulta = 'curso=' + curso.id + '&alumno=' + alumno.id}
    <div class="flex flex-wrap items-center gap-3 print:hidden">
      <h2 class="font-semibold flex-auto">{alumno.nombre} · {curso.nombre}</h2>
      {#if data.unico}<a class="btn-secondary" href={'/preceptor/libro?' + consulta}>Todos los asientos</a>{/if}
      <a class="btn-secondary" href={'/preceptor/familias?' + consulta}>Informe familiar</a>
      <a class="btn-primary" href={'/preceptor/amonestaciones/nueva?cursoId=' + curso.id + '&alumnoId=' + alumno.id}>Registrar amonestación</a>
    </div>
    {#if !data.registros.length}
      <p class="card">Sin amonestaciones en este curso.</p>
    {/if}
    {#if form?.error}
      <p role="alert" class="bg-red-50 text-red-900 rounded-xl p-3 print:hidden">{form.error}</p>
    {:else if data.registrado}
      <p role="status" class="bg-emerald-50 text-emerald-900 rounded-xl p-3 print:hidden">Constancia registrada. Podés verificar las firmas debajo.</p>
    {/if}
    {#each data.registros as a (a.id)}
      <article class="card space-y-4" class:lista={!data.unico}>
        {#if data.unico}
          <EncabezadoInforme titulo={'Libro disciplinario · Asiento ' + a.id} subtitulo={alumno.nombre + ' · ' + curso.nombre} />
        {/if}
        <div class="flex items-center flex-wrap gap-3">
          <h3 class="font-semibold flex-auto">{dia(a.fecha)} · Amonestación {a.gravedad}</h3>
          {#if !data.unico}
            <span class="text-sm">{a.firmas.length} de 3 firmas</span>
            <a class="btn-secondary" href={'/preceptor/libro?' + consulta + '&asiento=' + a.id}>Ver asiento {a.id} y firmar</a>
          {:else}
            <button type="button" class="btn-secondary print:hidden" onclick={() => window.print()}>Imprimir para firmar</button>
          {/if}
        </div>
        <p class="whitespace-pre-line break-words text-sm">{a.motivo}</p>
        {#if a.cambio}<p role="alert" class="text-red-800">El contenido difiere del asiento firmado. Revisá el original con Dirección antes de continuar.</p>{/if}
        {#if data.unico}
          {#if a.acciones}<div class="print:hidden text-sm"><strong>Acciones sugeridas · uso interno</strong><p class="whitespace-pre-line">{a.acciones}</p></div>{/if}
          <p class="text-sm text-gray-700">La firma de quien toma conocimiento acredita recepción. No implica conformidad con los hechos.</p>
          <div class="hidden print:block">
            {#each partes as p}
              <p class="mt-12 border-t border-gray-500 pt-2">{p.nombre} · Firma, aclaración y fecha</p>
            {/each}
            <p class="mt-6">Tomo y folio _______________________</p>
          </div>
          <section class="space-y-3 print:hidden">
            <h3 class="font-semibold">Firmas y constancias</h3>
            <p class="text-sm">Revisá el texto antes de imprimirlo. Si identifica a terceros, tratá el caso con Dirección por el circuito reservado. No entregues tu sesión a otras personas.</p>
            {#key a.id + '-' + a.firmas.length}
              {#each partes as p (p.id)}
                {@const firma = a.firmas.find(f => f.parte === p.id)}
                {@const personal = p.id === 'personal'}
                <div class="p-4 border rounded-xl border-gray-200">
                  <h4 class="font-semibold">{p.nombre}</h4>
                  {#if firma}
                    <p class="text-sm text-emerald-900">{personal ? 'Firmó' : 'Registró la firma en papel'} {firma.agente} · {firma.fecha}
                      {#if firma.folio} · Referencia {firma.folio}{/if}
                    </p>
                  {:else if a.cambio || (!personal && !a.firmas.some(f => f.parte === 'personal'))}
                    <p class="text-sm text-gray-600">Pendiente de la firma del personal y la revisión del asiento.</p>
                  {:else}
                    <form action={'?/firmar&' + consulta + '&asiento=' + a.id} method="POST" use:enhance class="space-y-3 mt-2">
                      <input type="hidden" name="parte" value={p.id} />
                      <input type="hidden" name="huella" value={a.huella} />
                      {#if !personal}
                        <label class="block max-w-sm"><span class="form-label">Tomo o folio de la firma de {p.nombre.toLowerCase()}</span>
                          <input type="text" required name="folio" placeholder="Ej. Tomo 2 / Folio 18" maxlength="60" class="form-input" />
                        </label>
                      {/if}
                      <label class="flex items-start gap-3 text-sm">
                        <input type="checkbox" class="w-5 h-5 shrink-0" name="conforme" value="si" required />
                        {#if personal}
                          Revisé este asiento y lo firmo con mi cuenta de {data.usuario?.nombre}.
                        {:else}
                          Verifiqué la identidad y la firma de {p.nombre.toLowerCase()} en el original que conserva la escuela.
                        {/if}
                      </label>
                      <button type="submit" class="btn-primary">{personal ? 'Firmar asiento' : 'Registrar firma de ' + p.nombre.toLowerCase()}</button>
                    </form>
                  {/if}
                </div>
              {/each}
            {/key}
            <p class="text-xs text-gray-600">Se registra la cuenta, la fecha y la versión del asiento. La constancia interna no equivale a una firma digital certificada. Conservá el original firmado. Las constancias no se sobrescriben.</p>
          </section>
        {/if}
      </article>
    {/each}
  {/if}
</div>

<style>
  @media print { .lista { display:none!important } }
</style>
