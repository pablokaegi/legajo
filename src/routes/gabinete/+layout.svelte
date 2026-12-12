<script lang="ts">
  import Icono from '$lib/components/IconoLegajo.svelte';
  import { page } from '$app/state';
  let { children } = $props();

  const tabs = [
    { href: '/gabinete', label: 'Tablero', icon: 'tablero', exact: true },
    { href: '/gabinete/por-materia', label: 'Trayectorias', icon: 'trayectoria' },
    { href: '/gabinete/casos', label: 'Casos', icon: 'gabinete' },
    { href: '/gabinete/estadisticas', label: 'Estadísticas', icon: 'trayectoria' },
    { href: '/gabinete/guia', label: 'Guía de apoyos', icon: 'cursos' }
  ];
  function activo(t: { href: string; exact?: boolean }) {
    return t.exact ? page.url.pathname === t.href || page.url.pathname === '/gabinete/aula-ciencias' : page.url.pathname.startsWith(t.href);
  }
</script>

<div class="space-y-4">
  <div class="print:hidden">
    <h1 class="text-xl font-bold text-gray-900">Gabinete psicopedagógico</h1>
    <p class="text-xs text-gray-600">Información reservada — solo gabinete y administración</p>
  </div>

  <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto print:hidden">
    <nav class="flex flex-wrap">
      {#each tabs as t}
        <a href={t.href}
          class="flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors
                 {activo(t) ? 'border-indigo-600 text-indigo-700 bg-indigo-50'
                            : 'border-transparent text-gray-600 hover:text-indigo-600 hover:bg-gray-50'}">
          <Icono nombre={t.icon} size={17} />{t.label}
        </a>
      {/each}
    </nav>
  </div>

  {@render children()}
</div>
