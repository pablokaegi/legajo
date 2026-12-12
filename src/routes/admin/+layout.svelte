<script lang="ts">
  import Icono from '$lib/components/IconoLegajo.svelte';
  import { page } from '$app/state';
  let { children } = $props();

  const tabs = [
    { href: '/admin',            label: 'Resumen',    icon: 'trayectoria', exact: true },
    { href: '/admin/usuarios',   label: 'Usuarios',   icon: 'grupos' },
    { href: '/admin/status',     label: 'Moodle',     icon: 'enlace' },
    { href: '/admin/actividad',  label: 'Actividad',  icon: 'historial' },
    { href: '/admin/conectados', label: 'Conectados', icon: 'grupos' }
  ];

  function isActive(t: { href: string; exact?: boolean }): boolean {
    return t.exact ? page.url.pathname === t.href : page.url.pathname.startsWith(t.href);
  }
</script>

<div class="space-y-4">
  <div>
    <h1 class="text-xl font-bold text-gray-900">Configuración</h1>
    <p class="text-xs text-gray-600">Administración del sistema — solo administradores</p>
  </div>

  <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto">
    <nav class="flex flex-wrap">
      {#each tabs as tab}
        <a
          href={tab.href}
          class="flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors
                 {isActive(tab)
                   ? 'border-indigo-600 text-indigo-700 bg-indigo-50'
                   : 'border-transparent text-gray-600 hover:text-indigo-600 hover:bg-gray-50'}"
        >
          <Icono nombre={tab.icon} size={17} />
          {tab.label}
        </a>
      {/each}
    </nav>
  </div>

  {@render children()}
</div>
