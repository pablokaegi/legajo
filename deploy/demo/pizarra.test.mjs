import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';

// La página monta los dos paneles aunque esté activa otra herramienta.
// Ejecutar el ciclo completo en Node, sin simular audio ni APIs del navegador.
for (const [panel, contenido] of [['SemaforoRuido', 'Activar micrófono'], ['Temporizador', '05:00']]) {
  test('Pizarra puede renderizar ' + panel + ' en el servidor', async () => {
    const ruta = new URL('../../src/lib/components/pizarra/' + panel + '.svelte', import.meta.url);
    const { js } = compile(await readFile(ruta, 'utf8'), { filename: panel + '.svelte', generate: 'server' });
    // Los módulos en memoria precisan URL absoluta para las importaciones de Svelte.
    const codigo = js.code.replace(/from (['"])(svelte[^'"]*)\1/g,
      (_, comilla, spec) => 'from ' + comilla + import.meta.resolve(spec) + comilla);
    const modulo = await import('data:text/javascript;base64,' + Buffer.from(codigo).toString('base64'));
    assert.ok(render(modulo.default).body.includes(contenido));
  });
}
