<script lang="ts">
  import { enhance } from '$app/forms';

  let { data, form } = $props();

  const ROL_LABEL: Record<string, string> = {
    admin: 'Admin', directivo: 'Dirección', preceptor: 'Preceptoría', docente: 'Docente',
    gabinete: 'Gabinete psicopedagógico', padre: 'Familia'
  };

  function confirmarRoles(fd: FormData, nombre: string, actuales: string[]) {
    const roles = fd.getAll('rol').map(String);
    const nuevos = roles.filter(rol => !actuales.includes(rol));
    const lineas = roles.map(rol => ROL_LABEL[rol]).join(', ') || 'Sin roles de personal';
    const institucionales = nuevos.filter(r => r !== 'docente' && r !== 'preceptor').map(r => ROL_LABEL[r]).join(', ');
    const aviso = (institucionales ? '\nSe concede acceso institucional a ' + institucionales + '.' : '') +
      (nuevos.includes('preceptor') ? '\nPreceptoría quedará pendiente hasta que asignes sus cursos.' : '');
    if (!confirm('¿Confirmás estos permisos para ' + nombre + '?\n' + lineas + aviso)) return false;
    for (const rol of nuevos) fd.append('altaConfirmada', rol);
    fd.set('confirmar', 'roles');
    return true;
  }

  function confirmarCursos(fd: FormData, nombre: string, rol: string) {
    const institucional = fd.get('institucional') === '1';
    const cursos = fd.getAll('curso').map(Number);
    if (institucional && cursos.length) {
      alert('Elegí acceso institucional o cursos específicos. Desmarcá la opción que no corresponda.');
      return false;
    }
    if (!institucional && rol !== 'docente' && !cursos.length) {
      alert('Elegí al menos un curso. Para revocar el rol, quitá la selección en Roles.');
      return false;
    }
    const seleccion = data.cursos?.filter(c => cursos.includes(c.id)).map(c => c.nombre).join(', ');
    const alcance = institucional ? 'TODOS los cursos actuales y futuros de la institución' : seleccion || 'Ningún curso';
    if (!confirm('¿Confirmás el nuevo alcance de ' + ROL_LABEL[rol] + ' para ' + nombre + '?\n' + alcance)) return false;
    fd.set('confirmar', institucional ? 'institucional' : 'cursos');
    return true;
  }

  const PATRON_PIN = '\\d{6,8}';
  let abierto = $state<number | null>(null);
  let mostrarAlta = $state(false);
  let filtro = $state('');
  let lista = $derived(
    filtro.trim()
      ? data.usuarios.filter((u) =>
          `${u.nombre} ${u.email}`.toLowerCase().includes(filtro.trim().toLowerCase()))
      : data.usuarios
  );
</script>

<svelte:head><title>Usuarios — Configuración</title></svelte:head>

<div class="space-y-3">
  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{form.error}</div>
  {/if}
  {#if form?.ok}
    <div class="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2">{form.ok}</div>
  {/if}

  <div class="flex items-center gap-2">
    <input type="search" aria-label="Buscar por nombre o email" bind:value={filtro} placeholder="Buscar por nombre o email…" class="form-input min-w-0 text-sm flex-1" />
    <button onclick={() => (mostrarAlta = !mostrarAlta)} class="btn-primary w-auto text-sm" aria-expanded={mostrarAlta}>{mostrarAlta ? 'Cancelar alta' : '+ Nueva cuenta'}</button>
  </div>

  {#if mostrarAlta}
    <form method="POST" action="?/crear" class="card space-y-3"
      use:enhance={({ formData, cancel }) => {
        if (!confirmarRoles(formData, String(formData.get('nombre')), [])) return cancel();
        return async ({ update, result }) => {
          await update();
          if (result.type === 'success') mostrarAlta = false;
        };
      }}>
      <p class="text-sm font-semibold text-gray-800">Nueva cuenta</p>
      <div class="grid sm:grid-cols-2 gap-3">
        <div>
          <label class="form-label" for="nombre">Nombre y apellido</label>
          <input id="nombre" name="nombre" maxlength="100" class="form-input" required />
        </div>
        <div>
          <label class="form-label" for="email">Email</label>
          <input id="email" name="email" type="email" maxlength="200" class="form-input" required />
        </div>
        <div>
          <label class="form-label" for="pin">PIN inicial (6 a 8 dígitos)</label>
          <input id="pin" name="pin" type="password" inputmode="numeric" pattern={PATRON_PIN} autocomplete="new-password"
            class="form-input" required />
        </div>
      </div>
      <fieldset class="space-y-1">
        <legend class="form-label">Roles</legend>
        <div class="flex flex-wrap gap-3">
          {#each data.rolesDisponibles as r}
            <label class="flex items-center gap-1.5 text-sm text-gray-700">
              <input type="checkbox" name="rol" value={r} /> {ROL_LABEL[r] ?? r}
            </label>
          {/each}
        </div>
      </fieldset>
      <p class="text-xs text-gray-500">
        Para habilitar una nueva cuenta de preceptoría, guardá sus cursos o confirmá el acceso institucional.
        Las altas de gabinete tienen alcance institucional hasta seleccionar sus cursos. Revisá los permisos antes de entregar el PIN.
      </p>
      <button type="submit" class="btn-primary text-sm w-full">Crear cuenta</button>
    </form>
  {/if}

  <div class="space-y-2">
    {#each lista as u (u.id)}
      <div class="card space-y-2 {u.activo ? '' : 'opacity-60'}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-sm font-semibold text-gray-900 truncate">
              {u.nombre}{u.id === data.yoId ? ' (vos)' : ''}{u.activo ? '' : ' · desactivada'}
            </p>
            <p class="text-xs text-gray-500 truncate">{u.email}</p>
            <div class="flex flex-wrap gap-1 mt-1">
              {#each u.roles as r}
                <span class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">{ROL_LABEL[r] ?? r}</span>
              {:else}
                <span class="text-[11px] text-gray-400">sin roles</span>
              {/each}
            </div>
          </div>
          <button onclick={() => (abierto = abierto === u.id ? null : u.id)} aria-expanded={abierto === u.id} aria-label={(abierto === u.id ? 'Cerrar ' : 'Editar ') + u.nombre} class="min-h-11 text-sm text-indigo-600 hover:underline flex-shrink-0">
            {abierto === u.id ? 'Cerrar' : 'Editar'}
          </button>
        </div>

        {#if abierto === u.id}
          <form method="POST" action="?/roles" use:enhance={({ formData, cancel }) => {
            if (!confirmarRoles(formData, u.nombre, u.roles)) return cancel();
            return async ({ update }) => update({ reset: false });
          }} class="border-t border-gray-100 pt-2 space-y-2">
            <input type="hidden" name="usuarioId" value={u.id} />
            <div class="flex flex-wrap gap-3">
              {#each data.rolesDisponibles as r}
                <label class="flex items-center gap-1.5 text-sm text-gray-700">
                  <input type="checkbox" name="rol" value={r} checked={u.roles.includes(r)} /> {ROL_LABEL[r] ?? r}
                </label>
              {/each}
            </div>
            <button type="submit" class="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Guardar roles</button>
          </form>

          {#each (['docente', 'preceptor', 'gabinete'] as const) as rol}
            {#if u.roles.includes(rol)}
              {@const asignados = rol === 'docente' ? u.cursosDocente : rol === 'preceptor' ? u.cursosPreceptor : u.cursosGabinete}
              {#if rol === 'preceptor' && !asignados.length && !u.preceptorInstitucional}
                <p class="text-sm font-semibold text-amber-800">Preceptoría pendiente de asignación de cursos.</p>
              {/if}
              <form method="POST" action="?/cursos" use:enhance={({ formData, cancel }) => {
                if (!confirmarCursos(formData, u.nombre, rol)) return cancel();
                return async ({ update }) => update({ reset: false });
              }} class="border-t border-gray-100 pt-2 space-y-2">
                <input type="hidden" name="usuarioId" value={u.id} />
                <input type="hidden" name="rol" value={rol} />
                <p class="text-sm font-medium text-gray-800">Cursos de {ROL_LABEL[rol]}</p>
                {#if data.cursos === null}
                  <p class="text-xs text-gray-600">Moodle no está disponible para consultar los cursos.</p>
                {:else}
                  {#if rol !== 'docente'}
                    <label class="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="institucional" value="1" checked={rol === 'gabinete' ? u.gabineteInstitucional : u.preceptorInstitucional} />
                      Acceso institucional para {ROL_LABEL[rol]}
                    </label>
                    <p class="text-xs text-gray-600">Desmarcá el acceso institucional y seleccioná los cursos autorizados.
                      {#if rol === 'gabinete'}Este alcance controla las evidencias pedagógicas por curso.{/if}
                    </p>
                  {:else}
                    <p class="text-xs text-gray-600">Sin cursos seleccionados, este rol no da acceso a ningún curso.</p>
                  {/if}
                  <div class="max-h-40 overflow-y-auto space-y-1 rounded-lg border border-gray-200 p-2">
                    {#each data.cursos as curso (curso.id)}
                      <label class="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="curso" value={curso.id} checked={asignados.includes(curso.id)} />
                        {curso.nombre}
                      </label>
                    {:else}
                      <p class="text-xs text-gray-500">Moodle no devolvió cursos activos.</p>
                    {/each}
                  </div>
                  <button type="submit" class="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 text-white">
                    Guardar cursos
                  </button>
                {/if}
              </form>
            {/if}
          {/each}

          <form method="POST" action="?/pin" use:enhance class="flex items-end gap-2">
            <input type="hidden" name="usuarioId" value={u.id} />
            <div class="flex-1">
              <label class="form-label" for="pin-{u.id}">Nuevo PIN</label>
              <input id="pin-{u.id}" name="pin" type="password" inputmode="numeric" pattern={PATRON_PIN}
                autocomplete="new-password" class="form-input text-sm" required />
            </div>
            <button type="submit" class="text-xs px-3 py-2 rounded-lg bg-gray-100 hover:bg-indigo-100">Cambiar PIN</button>
          </form>

          {#if u.id !== data.yoId}
            <form method="POST" action="?/activo"
              use:enhance={({ cancel }) => {
                if (u.activo && !confirm(`¿Desactivar la cuenta de ${u.nombre}? No va a poder ingresar.`)) cancel();
              }}>
              <input type="hidden" name="usuarioId" value={u.id} />
              <input type="hidden" name="activo" value={u.activo ? '0' : '1'} />
              <button type="submit" class="text-xs {u.activo ? 'text-red-500' : 'text-green-700'} hover:underline">
                {u.activo ? 'Desactivar cuenta' : 'Reactivar cuenta'}
              </button>
            </form>
          {/if}
        {/if}
      </div>
    {/each}
  </div>
</div>
