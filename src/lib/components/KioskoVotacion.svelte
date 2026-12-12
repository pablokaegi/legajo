<script lang="ts">
  import { enhance } from '$app/forms';
  import { page } from '$app/state';
  import type { AlumnoRef } from '$lib/server/agrupamientos/tipos';

  interface Props {
    titulo: string;
    cursoNombre: string;
    roster: AlumnoRef[];
    yaVotaron: number[];
    tipo: string;
    fijo: number | null;
    enEncuesta?: boolean;
    asignaciones: Record<number, AlumnoRef[]>;
    modo: 'nominacion' | 'calificacion';
    maxElecciones: number;
    permiteBloqueo: boolean;
    cerrada: boolean;
    action: string;
    form: { error?: string; ok?: boolean } | null;
  }

  let {
    titulo, cursoNombre, roster, yaVotaron, asignaciones, modo, maxElecciones, permiteBloqueo,
    tipo, fijo, cerrada, action, form, enEncuesta = $bindable(false)
  }: Props = $props();

  let nom = $derived(modo === 'nominacion');

  const bancos = $derived(tipo === 'bancos');
  const legado = $derived(tipo === 'legado');
  const individual = $derived(fijo !== null);
  let votante = $derived(fijo);
  let registrado = $state(false);
  let ratings = $state<Record<number, number>>({});
  let elegidos = $state<number[]>([]);
  let bloqueado = $state<number | null>(null);
  let enviando = $state(false);
  let busqueda = $state('');
  let busquedaComp = $state('');
  let verBloqueo = $state(false);

  let votaronSet = $derived(new Set(yaVotaron));
  let pendientes = $derived(roster.filter((a) => !votaronSet.has(a.id)));
  let listaFiltrada = $derived(
    busqueda.trim()
      ? roster.filter((a) => a.nombre.toLowerCase().includes(busqueda.toLowerCase()))
      : roster
  );
  let nombreVotante = $derived(roster.find((a) => a.id === votante)?.nombre ?? '');

  // ── Nominación ──────────────────────────────────────────────────────────
  let otros = $derived(roster.filter((a) => a.id !== votante));
  let otrosFiltrados = $derived(
    busquedaComp.trim()
      ? otros.filter((a) => a.nombre.toLowerCase().includes(busquedaComp.toLowerCase()))
      : otros
  );
  let completo = $derived(elegidos.length >= maxElecciones);
  function toggleElegido(id: number) {
    if (elegidos.includes(id)) elegidos = elegidos.filter((x) => x !== id);
    else if (!completo) {
      elegidos = [...elegidos, id];
      if (bloqueado === id) bloqueado = null;
    }
  }

  // Cada estudiante califica únicamente a sus compañeros asignados.
  let companeros = $derived(votante != null ? (asignaciones[votante] ?? []) : []);
  let cantCalificadas = $derived(companeros.filter((c) => ratings[c.id]).length);
  let todosCalificados = $derived(companeros.length > 0 && cantCalificadas === companeros.length);
  let todosMinimos = $derived(legado && todosCalificados && companeros.every((c) => ratings[c.id] === 1));

  let payload = $derived(
    nom
      ? elegidos.map((id) => ({ id, puntaje: 5 }))
      : companeros
          .map((c) => ({ id: c.id, puntaje: ratings[c.id] ?? 0 }))
          .filter((c) => c.puntaje >= 1)
  );
  let puedeEnviar = $derived(nom ? elegidos.length >= 1 : todosCalificados && !todosMinimos);

  function abrir(id: number) {
    if (individual || cerrada || votaronSet.has(id)) return;
    enEncuesta = true;
    registrado = false;
    votante = id;
    ratings = {};
    elegidos = [];
    bloqueado = null;
    busquedaComp = '';
    verBloqueo = false;
  }
  function cerrar() {
    enEncuesta = false;
    votante = fijo;
    verBloqueo = false;
    busquedaComp = '';
    busqueda = '';
    ratings = {};
    elegidos = [];
    bloqueado = null;
  }
  function setRating(id: number, p: number) {
    ratings = { ...ratings, [id]: p };
  }
  function iniciales(n: string) {
    return n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  const ESCALA = [
    { p: 1, lbl: 'Muy poco' }, { p: 2, lbl: 'Poco' }, { p: 3, lbl: 'Me da igual' },
    { p: 4, lbl: 'Bastante' }, { p: 5, lbl: 'Mucho' }
  ];
</script>

<div class="w-full max-w-lg mx-auto space-y-4">
  <!-- Cabecera -->
  <div class="bg-indigo-700 text-white rounded-xl px-5 py-4 flex items-center gap-3">
    <img src={page.data.institucion.icono} alt="" class="h-10 w-10 object-contain bg-white rounded-lg p-1 flex-shrink-0"
      onerror={(e) => ((e.currentTarget as HTMLImageElement).style.display = 'none')} />
    <div class="min-w-0">
      <p class="font-bold text-sm truncate">{titulo}</p>
      <p class="text-xs text-indigo-200 truncate">🎓 {cursoNombre}</p>
    </div>
  </div>

  {#if individual && (registrado || (fijo !== null && votaronSet.has(fijo)))}
    <section class="rounded-xl border border-teal-200 bg-teal-50 p-5 text-teal-900" role="status">
      <h1 class="font-bold">Tu voto quedó registrado</h1>
      <p class="mt-1 text-sm">Gracias por participar. Ya podés cerrar esta página.</p>
    </section>
  {:else if cerrada}
    <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-sm text-center">
      {#if registrado}Tu voto quedó registrado. {/if}La votación está cerrada.
    </div>
  {:else if roster.length < 2}
    <p class="rounded-xl border bg-white px-4 py-5 text-sm text-gray-700">Se necesitan al menos dos estudiantes con matrícula activa para votar.</p>
  {:else if votante == null}
    {#if registrado}
      <p role="status" class="rounded-lg bg-teal-50 p-3 text-sm font-medium text-teal-800">Voto registrado. Ya puede pasar el siguiente estudiante.</p>
    {/if}
    <!-- Selección de alumno -->
    <div class="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
      <div>
        <p class="text-sm font-semibold text-gray-800">Elegí quién va a votar</p>
        <p class="text-xs text-gray-500">
          Votaron {yaVotaron.length} de {roster.length}.
        </p>
      </div>

      <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div class="h-full bg-indigo-600 transition-all"
          style="width: {roster.length ? (yaVotaron.length / roster.length) * 100 : 0}%"></div>
      </div>

      <input type="search" bind:value={busqueda} aria-label="Buscar estudiante" placeholder="Buscar estudiante…"
        class="form-input text-sm w-full" />

      <div class="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
        {#each listaFiltrada as alumno}
          {@const voto = votaronSet.has(alumno.id)}
          <button onclick={() => abrir(alumno.id)} disabled={voto || cerrada}
            class="w-full text-left flex items-center gap-3 p-3 rounded-lg border transition-colors
                   {voto ? 'bg-green-50 border-green-200 cursor-default'
                         : 'bg-white border-gray-200 hover:border-indigo-300 active:bg-indigo-50'}">
            <div class="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
                        {voto ? 'bg-green-200 text-green-800' : 'bg-indigo-100 text-indigo-700'}">
              {iniciales(alumno.nombre)}
            </div>
            <span class="flex-1 text-sm font-medium text-gray-900">{alumno.nombre}</span>
            {#if voto}
              <span class="text-xs text-green-600 font-medium">✓ Votó</span>
            {/if}
          </button>
        {/each}
      </div>

      {#if pendientes.length === 0}
        <div class="bg-green-50 border border-green-200 rounded-lg p-3 text-center text-sm text-green-700">
          🎉 ¡Todos los alumnos votaron!
        </div>
      {/if}
    </div>

  {:else}
    <!-- Formulario de votación -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="bg-indigo-50 px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-9 h-9 rounded-full bg-indigo-200 text-indigo-800 flex items-center justify-center text-xs font-bold">
            {iniciales(nombreVotante)}
          </div>
          <div>
            <p class="text-xs text-indigo-500">Votando</p>
            <p class="text-sm font-semibold text-indigo-900">{nombreVotante}</p>
          </div>
        </div>
        {#if !individual}
          <button onclick={cerrar} disabled={enviando} class="rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-white">Cancelar</button>
        {/if}
      </div>

      <fieldset class="min-w-0 p-4 space-y-3" disabled={enviando}>
        <legend class="sr-only">Encuesta de afinidad</legend>
        {#if nom}
          <div>
            <p class="text-sm font-semibold text-gray-800">¿Con quiénes te gustaría trabajar en grupo?</p>
            <p class="text-xs text-gray-500">
              Elegí hasta {Math.min(maxElecciones, otros.length)}. Tus compañeros no verán tus respuestas.
            </p>
          </div>

          {#if elegidos.length > 0}
            <div class="flex flex-wrap gap-1.5">
              {#each elegidos as id, i}
                <button type="button" onclick={() => toggleElegido(id)}
                  class="text-xs px-2.5 py-1.5 rounded-full bg-indigo-600 text-white">
                  {i + 1}. {roster.find((a) => a.id === id)?.nombre} ✕
                </button>
              {/each}
            </div>
          {/if}

          <input type="search" bind:value={busquedaComp} aria-label="Buscar compañero" placeholder="Buscar compañero…"
            class="form-input text-sm w-full" />

          <div class="space-y-1 max-h-[45vh] overflow-y-auto pr-1">
            {#each otrosFiltrados as comp}
              {@const sel = elegidos.includes(comp.id)}
              <button type="button" onclick={() => toggleElegido(comp.id)} disabled={!sel && completo}
                class="w-full text-left flex items-center gap-3 p-2.5 rounded-lg border transition-colors
                       {sel ? 'bg-indigo-50 border-indigo-400'
                            : completo ? 'bg-gray-50 border-gray-100 opacity-50'
                                       : 'bg-white border-gray-200 hover:border-indigo-300'}">
                <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
                            {sel ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}">
                  {sel ? elegidos.indexOf(comp.id) + 1 : iniciales(comp.nombre)}
                </div>
                <span class="flex-1 text-sm text-gray-900">{comp.nombre}</span>
              </button>
            {/each}
          </div>
          <p class="text-xs text-gray-500 text-right">{elegidos.length} de {maxElecciones}</p>

        {:else}
          <div class="space-y-2">
            <h1 class="text-base font-semibold text-gray-900">
              {bancos ? '¿Cuánto te gustaría compartir el banco con cada compañero?' : '¿Cuánto te gustaría trabajar con cada compañero?'}
            </h1>
            <p class="text-sm text-gray-600">Marcá una opción por cada persona sorteada. Tus compañeros no verán tus respuestas.</p>
            <div class="flex items-center gap-3 text-xs font-semibold text-indigo-800">
              <progress class="h-2 w-full flex-1 accent-indigo-600" aria-label="Respuestas completas"
                max={companeros.length || 1} value={cantCalificadas}></progress>
              <span aria-live="polite">{cantCalificadas} de {companeros.length}</span>
            </div>
          </div>
          {#each companeros as comp (comp.id)}
            <fieldset class="min-w-0 rounded-xl border px-3 pb-3 pt-2 {ratings[comp.id] ? 'border-indigo-300 bg-indigo-50/50' : 'border-gray-200'}">
              <legend class="max-w-full break-words px-1 text-sm font-semibold text-gray-900">{comp.nombre}</legend>
              <div class="grid grid-cols-5 gap-1.5">
                {#each ESCALA as e}
                  <button type="button" onclick={() => setRating(comp.id, e.p)}
                    aria-pressed={ratings[comp.id] === e.p} aria-label="{e.p} · {e.lbl}"
                    class="min-h-11 rounded-lg border text-sm font-bold transition-colors
                      {ratings[comp.id] === e.p
                        ? 'border-indigo-700 bg-indigo-700 text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:border-indigo-500'}">
                    {e.p}
                  </button>
                {/each}
              </div>
              <div class="mt-1 flex justify-between text-xs text-gray-600">
                <span>Muy poco</span>
                <span class="font-semibold text-indigo-800">{ESCALA.find(e => e.p === ratings[comp.id])?.lbl ?? ''}</span>
                <span>Mucho</span>
              </div>
            </fieldset>
          {/each}
          {#if todosMinimos}
            <p class="text-xs text-red-600">En esta votación anterior no se admite asignar 1 a todos.</p>
          {/if}
        {/if}

        {#if permiteBloqueo}
          <div class="space-y-2 rounded-lg bg-gray-50 px-3 py-2">
            <button type="button" class="min-h-11 w-full text-left text-sm font-medium text-indigo-800"
              aria-expanded={verBloqueo} onclick={() => { verBloqueo = !verBloqueo; if (!verBloqueo) bloqueado = null; }}>
              {verBloqueo ? 'Quitar pedido de separación' : 'Pedir no quedar con alguien (opcional)'}
            </button>
            {#if verBloqueo}
              <label for="bloq" class="block text-sm text-gray-700">
                {bancos ? 'Preferiría no compartir banco con…' : 'Preferiría no trabajar esta vez con…'}
              </label>
              <select id="bloq" class="form-input w-full text-sm" bind:value={bloqueado}>
                <option value={null}>Nadie</option>
                {#each otros.filter(a => !nom || !elegidos.includes(a.id)) as a}
                  <option value={a.id}>{a.nombre}</option>
                {/each}
              </select>
              <p class="text-xs text-gray-600">
                {nom ? 'Podés elegir a una persona que no hayas nominado.' : 'Podés elegir a una persona de todo el curso. Si está en el sorteo, también tenés que puntuarla.'}
              </p>
            {/if}
          </div>
        {/if}

        {#if form?.error}
          <p role="alert" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{form.error}</p>
        {/if}

        <form method="POST" {action}
          use:enhance={() => {
            enviando = true;
            return async ({ update, result }) => {
              try {
                if (result.type === 'success') {
                  registrado = true;
                  cerrar();
                }
                await update({ reset: false, invalidateAll: !individual });
              } finally {
                enviando = false;
              }
            };
          }}>
          <input type="hidden" name="votanteMoodleId" value={votante} />
          <input type="hidden" name="calificaciones" value={JSON.stringify(payload)} />
          <input type="hidden" name="bloqueadoMoodleId" value={bloqueado ?? ''} />

          <button type="submit" disabled={enviando || !puedeEnviar}
            class="btn-primary w-full {!puedeEnviar ? 'opacity-50' : ''}">
            {#if enviando}
              Enviando...
            {:else if nom}
              {elegidos.length > 0 ? '✓ Enviar mi votación' : 'Elegí al menos un compañero'}
            {:else}
              {todosCalificados ? '✓ Enviar mi votación' : `Falta calificar (${cantCalificadas}/${companeros.length})`}
            {/if}
          </button>
        </form>
      </fieldset>
    </div>
  {/if}
</div>
