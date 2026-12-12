<script lang="ts">
  import Icono from '$lib/components/IconoLegajo.svelte';
  import { page } from '$app/state';
  let { children, data } = $props();

  const tabs = [
    { href: '/preceptor', label: 'Inicio', icon: 'inicio', exact: true },
    { href: '/preceptor/faltas', label: 'Faltas', icon: 'calendario' },
    { href: '/preceptor/amonestaciones', label: 'Amonestaciones', icon: 'aviso' },
    { href: '/preceptor/libro', label: 'Libro disciplinario', icon: 'historial' },
    { href: '/preceptor/reincorporaciones', label: 'Reincorporaciones', icon: 'listo' },
    { href: '/preceptor/actas', label: 'Actas', icon: 'informe' },
    { href: '/institucional/salidas', label: 'Salidas y viajes', icon: 'salida' },
    { href: '/preceptor/familias', label: 'Informes a familias', icon: 'informe' }
  ];

  function isActive(href: string, exact = false): boolean {
    if (exact) return page.url.pathname === href;
    return page.url.pathname.startsWith(href);
  }
</script>

<div class="space-y-4">
  <!-- Barra de pestañas del preceptor -->
  <div class="bg-white border border-gray-200 rounded-xl overflow-x-auto print:hidden">
    <nav aria-label="Preceptoría" class="flex flex-wrap">
      {#each tabs.filter((tab) => data.puedeReincorporar || tab.href !== '/preceptor/reincorporaciones') as tab}
        <a
          href={tab.href}
          aria-current={isActive(tab.href, tab.exact) ? 'page' : undefined}
          class="flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors
                 {isActive(tab.href, tab.exact)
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
