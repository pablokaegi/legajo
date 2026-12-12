<script lang="ts">
  import Icono from '$lib/components/IconoLegajo.svelte';
  let { data } = $props();

  const ROL_LABEL: Record<string, string> = {
    admin: 'Administrador',
    directivo: 'Director/a',
    preceptor: 'Preceptor/a',
    docente: 'Docente',
    padre: 'Familia',
    gabinete: 'Gabinete psicopedagógico'
  };

  const accesos = [
    { href: '/admin/usuarios',   icon: 'grupos', titulo: 'Usuarios y permisos', desc: 'Crear cuentas y asignar cursos a docentes, preceptores y gabinete.' },
    { href: '/admin/status',     icon: 'enlace', titulo: 'Conexión a Moodle', desc: 'Comprobar el acceso a matrícula, calificaciones y servicios del campus.' },
    { href: '/admin/actividad',  icon: 'historial', titulo: 'Actividad reciente', desc: 'Consultar las acciones registradas, sus responsables y fechas.' },
    { href: '/admin/conectados', icon: 'grupos', titulo: 'Últimos conectados', desc: 'Sesiones recientes de los usuarios.' }
  ];
</script>

<svelte:head><title>Configuración — Legajo</title></svelte:head>

<div class="space-y-4">
  <!-- Métricas -->
  <div class="grid grid-cols-3 gap-2">
    <div class="card text-center">
      <p class="text-2xl font-bold text-indigo-700">{data.totalUsuarios}</p>
      <p class="text-xs text-gray-500">Usuarios</p>
    </div>
    <div class="card text-center">
      <p class="text-2xl font-bold text-green-600">{data.usuariosActivos}</p>
      <p class="text-xs text-gray-500">Activos</p>
    </div>
    <div class="card text-center">
      <p class="text-2xl font-bold text-blue-600">{data.sesionesActivas}</p>
      <p class="text-xs text-gray-500">Sesiones activas</p>
    </div>
  </div>

  <!-- Distribución de roles -->
  <div class="card space-y-2">
    <p class="text-sm font-semibold text-gray-800">Cuentas por rol</p>
    <p class="text-xs text-gray-600">Los totales incluyen cada cuenta una sola vez por rol, aunque tenga varios cursos.</p>
    {#if Object.keys(data.porRol).length === 0}
      <p class="text-sm text-gray-500">No hay roles asignados todavía.</p>
    {:else}
      <div class="space-y-1">
        {#each Object.entries(data.porRol) as [rol, cant]}
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-700">{ROL_LABEL[rol] ?? rol}</span>
            <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{cant}</span>
          </div>
        {/each}
      </div>
    {/if}
  </div>

  <!-- Accesos -->
  <div class="space-y-2">
    {#each accesos as a}
      <a href={a.href} class="card hover:border-indigo-300 transition-colors flex items-center gap-3">
        <span class="rounded-xl bg-indigo-100 p-3 text-indigo-800"><Icono nombre={a.icon} size={22} /></span>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-gray-800">{a.titulo}</p>
          <p class="text-xs text-gray-500">{a.desc}</p>
        </div>
      </a>
    {/each}
  </div>
</div>
