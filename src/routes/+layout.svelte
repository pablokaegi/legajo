<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  import Icono from '$lib/components/IconoLegajo.svelte';

  let { data, children } = $props();
  let abierto = $state(false);
  afterNavigate(() => { abierto = false; });
  const roles = $derived<string[]>(data.usuario?.roles ?? []);
  const tiene = (...lista: string[]) => roles.some((r) => lista.includes(r));
  const staff = $derived(tiene('admin','docente','preceptor','directivo','gabinete'));
  const gestion = $derived(tiene('admin','directivo','preceptor'));
  const amplia = $derived(['/aula/oral','/gabinete/aula-ciencias','/gabinete/por-materia','/laboratorio/apoyos','/preceptor']
    .some(ruta => page.url.pathname.startsWith(ruta)) || /^\/cursos\/\d+\/(clase|promedio|evaluaciones)\/?$/.test(page.url.pathname)
    || /^\/agrupamientos\/(?:\d+\/)?scrum\/?$/.test(page.url.pathname));
  const navItems = $derived([
    { href: '/', label: 'Inicio', icon: 'inicio', ok: true },
    { href: '/cursos', label: 'Cursos', icon: 'cursos', ok: true },
    { href: '/observaciones/nueva', label: 'Observación', icon: 'agregar', ok: staff },
    { href: '/observaciones/historial', label: 'Historial', icon: 'historial', ok: true },
    { href: '/agrupamientos', label: 'Agrupamientos', icon: 'grupos', ok: staff },
    { href: '/pizarra', label: 'Pizarra', icon: 'pizarra', ok: staff },
    { href: '/gabinete', label: 'Gabinete', icon: 'gabinete', ok: tiene('admin','gabinete') },
    { href: '/preceptor', label: 'Preceptor', icon: 'preceptor', ok: gestion },
    { href: '/institucional', label: 'Institucional', icon: 'escuela', ok: gestion },
    { href: '/admin', label: 'Configuración', icon: 'config', ok: tiene('admin') }
  ].filter(i => i.ok));
  function activo(ruta: string) {
    return ruta === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(ruta);
  }
</script>

<svelte:head>
  <title>{data.institucion.app}</title>
  <link rel="icon" href={data.institucion.icono} type="image/png" />
  <link rel="apple-touch-icon" href={data.institucion.icono} />
  <meta name="theme-color" content={data.institucion.color} />
  <link rel="manifest" href={data.institucion.manifiesto} />
</svelte:head>

{#if data.usuario && !/^\/(autorizar|votar|responder-agrupacion|pizarra|agrupamientos\/\d+\/votar)(\/|$)/.test(page.url.pathname)}
  <div class="min-h-screen bg-gray-50 flex flex-col" data-marca={data.institucion.alere ? 'alere' : undefined}>
    <!-- Header -->
    <header class="print:hidden bg-indigo-600 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-md">
      <div class="flex items-center gap-3">
        <button type="button" class="rounded p-2 hover:bg-white/15 {amplia ? '' : 'lg:hidden'}" aria-label="Menú de Legajo" aria-expanded={abierto} onclick={() => abierto = !abierto}><Icono nombre="menu" /></button>
        <a href="/" aria-label={data.institucion.app + ' · Inicio'} class="flex items-center gap-2">
        <img src={data.institucion.logo} alt={data.institucion.sigla} class="h-8 w-auto" onerror={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
        <span class="font-bold text-lg tracking-tight hidden sm:inline">Legajo</span>
        </a>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-sm opacity-90 hidden sm:block">{data.usuario.nombre}</span>
        <form method="POST" action="/auth?/logout">
          <button
            type="submit"
            class="text-sm bg-indigo-700 hover:bg-indigo-800 px-3 py-1 rounded-lg transition-colors"
          >
            Salir
          </button>
        </form>
      </div>
    </header>


    <div class={'mx-auto w-full flex-1 ' + (amplia ? '' : 'lg:flex')}>
      <nav aria-label="Módulos de Legajo" class={'print:hidden border-gray-200 bg-white p-3 ' +
        (abierto ? 'block border-b ' : 'hidden ') +
        (amplia ? '' : 'lg:block lg:w-52 lg:shrink-0 lg:border-r')}>
        <div class={'grid gap-1 grid-cols-2 sm:grid-cols-3 ' + (amplia ? 'lg:grid-cols-5' : 'lg:sticky lg:top-20 lg:grid-cols-1')}>
          {#each navItems as item}
            <a href={item.href} aria-current={activo(item.href) ? 'page' : undefined}
              class={'flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-medium lg:px-3 ' +
                (activo(item.href) ? 'bg-indigo-100 text-indigo-800' : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-800')}>
              <Icono nombre={item.icon} size={18} /> {item.label}
            </a>
          {/each}
        </div>
      </nav>
      <main class={'mx-auto w-full min-w-0 px-4 py-5 print:max-w-none print:p-0 ' +
        (amplia ? 'max-w-7xl' : page.url.pathname === '/' ? 'max-w-6xl lg:px-8' : 'max-w-3xl')}>
        {@render children()}
      </main>
    </div>
  </div>
{:else}
  <div class="min-h-screen bg-gray-50" data-marca={data.institucion.alere ? 'alere' : undefined}>
    {@render children()}
  </div>
{/if}
