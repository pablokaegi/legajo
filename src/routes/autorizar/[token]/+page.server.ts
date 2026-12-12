import { fail } from '@sveltejs/kit';
import { entregaPendiente, registrarEntrega } from '$lib/server/services/salidas.js';
import { descartarDocumento, guardarDocumento } from '$lib/server/services/documentoSalida.js';
import { tipoDocumento } from '$lib/archivoSalida.js';
import { tokenValido } from '$lib/salidas.js';
import type { PageServerLoad, Actions } from './$types';

// La vista previa de un chat solo recibe esta pantalla genérica.
// La clave viaja en el fragmento del enlace y luego en el cuerpo de un POST del mismo origen.
export const load: PageServerLoad = ({ params }) => ({ habilitado: params.token === 'entrega' });
const invalido = () => fail(404, { error: 'Enlace no disponible. Puede haber vencido o haberse utilizado. Consultá a preceptoría.' });

export const actions: Actions = {
  consultar: async ({ request, params }) => {
    if (params.token !== 'entrega') return invalido();
    const token = (await request.formData().catch(() => null))?.get('clave');
    const a = await entregaPendiente(token);
    if (!a) return invalido();
    return { salida: { titulo: a.titulo, fecha: a.fecha, destino: a.destino } };
  },
  subir: async ({ request, params }) => {
    if (params.token !== 'entrega') return invalido();
    const fd = await request.formData().catch(() => null);
    if (!fd) return fail(413, { error: 'Revisá el tamaño del documento. Máximo 10 MB.' });
    const token = fd.get('clave');
    if (!tokenValido(token)) return invalido();
    const a = await entregaPendiente(token);
    if (!a) return invalido();
    if (fd.get('confirmar') !== '1') return fail(400, { error: 'Confirmá que verificaste el documento.' });
    const archivo = fd.get('archivo');
    if (!archivo || typeof archivo === 'string' || !archivo.size || archivo.size > 10 * 1024 * 1024) {
      return fail(400, { error: 'Elegí un archivo de hasta 10 MB.' });
    }
    const extension = archivo.name.split('.').pop()?.toLowerCase() ?? '';
    const buffer = Buffer.from(await archivo.arrayBuffer());
    if (!tipoDocumento(buffer, extension)) return fail(400, { error: 'Usá un PDF o una foto JPG, PNG o WebP.' });
    try {
      const ruta = await guardarDocumento(buffer, extension);
      if (!(await registrarEntrega(a, token, ruta))) {
        await descartarDocumento(ruta);
        return invalido();
      }
      return { ok: true };
    } catch {
      return fail(500, { error: 'No se pudo confirmar la recepción. Consultá a la escuela.' });
    }
  }
};
