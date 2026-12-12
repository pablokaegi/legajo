<script lang="ts">
  import Icono from '$lib/components/IconoLegajo.svelte';
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>Panel de preceptor — Legajo</title>
</svelte:head>

<div class="space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h1 class="text-xl font-bold text-gray-900">Preceptoría</h1>
    <a class="btn-secondary print:hidden" href="/agrupamientos?tipo=bancos">Bancos del curso</a>
    <a class="rounded-lg bg-indigo-700 px-4 py-3 text-sm font-semibold text-white print:hidden"
      href="/preceptor/faltas/nueva">Registrar falta</a>
  </div>
  <section class="card space-y-3">
    <h2 class="font-semibold text-gray-900">Asistencia mensual · uso interno</h2>
    {#if data.cursos.length}
      <form method="GET" class="flex flex-wrap items-end gap-2 print:hidden">
        <label class="min-w-0 flex-auto"><span class="form-label">Curso</span>
          <select name="curso" class="form-input">
            {#each data.cursos as c (c.id)}
              <option value={c.id} selected={c.id === data.curso?.id}>{c.nombre}</option>
            {/each}
          </select>
        </label>
        <label><span class="form-label">Mes</span>
          <input type="month" class="form-input" name="mes" required value={data.mes} max={data.hoy.slice(0, 7)} />
        </label>
        <button type="submit" class="rounded-lg bg-indigo-100 px-4 py-3 text-sm font-semibold text-indigo-800">Consultar</button>
      </form>
    {/if}
    {#if data.sinLectura}
      <p role="status" class="text-sm text-amber-800">No se pudo consultar la matrícula de Moodle. El registro de faltas sigue disponible.</p>
    {:else if !data.curso}
      <p class="text-sm text-gray-700">No hay cursos disponibles para tu cuenta.</p>
    {:else if !data.alumnos.length}
      <p class="text-sm text-gray-700">Este curso no tiene estudiantes activos.</p>
    {:else}
      {@const curso = data.curso}
      <p class="text-sm text-gray-700">{curso.nombre} · {data.mes.split('-').reverse().join('/')} · Matrícula activa de Moodle</p>
      <div class="overflow-x-auto">
        <table class="w-full text-center text-sm tabular-nums">
          <thead class="bg-indigo-50 text-indigo-800">
            <tr><th scope="col" class="p-2 text-left">Estudiante</th><th scope="col">Ausencias</th>
              <th scope="col" class="px-2">Retrasos</th><th scope="col">Salidas anticipadas</th><th scope="col" class="print:hidden">Familia</th></tr>
          </thead>
          <tbody>
            {#each data.alumnos as a (a.id)}
              <tr class="border-b border-gray-100">
                <th scope="row" class="p-2 text-left">
                  <a class="inline-block py-2 text-indigo-700 underline underline-offset-2" href={'/preceptor/legajo/' + a.id + '?curso=' + curso.id}>{a.nombre}</a>
                </th>
                <td>{a.ausencias}</td><td>{a.retrasos}</td><td>{a.salidas}</td>
                <td class="print:hidden"><a href={'/preceptor/familias?curso=' + curso.id + '&alumno=' + a.id + '&mes=' + data.mes}
                  aria-label={'Preparar informe para la familia de ' + a.nombre}
                  class="inline-block text-emerald-800 px-2 py-3 underline underline-offset-2">Informe</a></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="text-xs text-gray-600">Cada columna cuenta días distintos con registros del curso. Un cero indica que no hay incidencias de ese tipo. La asistencia diaria requiere confirmación.</p>
      <button type="button" class="btn-secondary text-sm print:hidden" onclick={() => window.print()}>Imprimir informe o guardar PDF</button>
    {/if}
  </section>

  <div class="grid grid-cols-2 gap-3 print:hidden">
    <a href="/preceptor/familias" class="card text-center py-6 space-y-2">
      <div class="flex justify-center text-emerald-800"><Icono nombre="informe" size={26} /></div>
      <p class="font-semibold text-gray-800">Informes a familias</p>
      <p class="text-xs text-gray-600">Revisar un informe individual y compartirlo por WhatsApp</p>
    </a>
    <a href="/preceptor/libro" class="card text-center py-6 space-y-2">
      <div class="flex justify-center text-indigo-700"><Icono nombre="historial" size={26} /></div>
      <p class="font-semibold text-gray-800">Libro disciplinario</p>
      <p class="text-xs text-gray-600">Consultar asientos, firmar y registrar constancias</p>
    </a>
    <a href="/preceptor/faltas" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2">
      <div class="flex justify-center text-indigo-700"><Icono nombre="calendario" size={26} /></div>
      <p class="font-semibold text-gray-800">Faltas</p>
      <p class="text-xs text-gray-600">Registrar y consultar ausencias</p>
    </a>
    <a href="/preceptor/amonestaciones" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2">
      <div class="flex justify-center text-indigo-700"><Icono nombre="aviso" size={26} /></div>
      <p class="font-semibold text-gray-800">Amonestaciones</p>
      <p class="text-xs text-gray-600">Leve, mediana y grave</p>
    </a>
    {#if data.puedeReincorporar}
      <a href="/preceptor/reincorporaciones" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2">
        <div class="flex justify-center text-indigo-700"><Icono nombre="listo" size={26} /></div>
        <p class="font-semibold text-gray-800">Reincorporaciones</p>
        <p class="text-xs text-gray-600">Solicitudes y resoluciones de Dirección</p>
      </a>
    {/if}
    <a href="/preceptor/actas" class="card hover:border-indigo-300 transition-colors text-center py-6 space-y-2">
      <div class="flex justify-center text-indigo-700"><Icono nombre="informe" size={26} /></div>
      <p class="font-semibold text-gray-800">Actas</p>
      <p class="text-xs text-gray-600">Documentos de seguimiento</p>
    </a>
    <a href="/institucional/salidas" class="card col-span-2 text-center py-5 space-y-1">
      <div class="flex justify-center text-indigo-700"><Icono nombre="salida" size={26} /></div>
      <p class="font-semibold text-gray-800">Salidas y viajes</p>
      <p class="text-xs text-gray-600">Gestionar autorizaciones individuales con cada familia</p>
    </a>
  </div>
</div>
