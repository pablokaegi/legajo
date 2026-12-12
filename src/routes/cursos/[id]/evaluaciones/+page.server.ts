import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { fechaDeClaseValida, hoyDeClase } from '$lib/informes/fecha.js';
import { esquemaNucleo, mismoPadron } from '$lib/aula/nucleos.js';
import { accesoAula, conflicto, leerFormulario } from '$lib/server/services/registroAula.js';
import { leerSumativas } from '$lib/server/services/sumativas.js';
import { autores, columnasDe, descontarVinculadas, ErrorPlanilla, guardarNucleo } from '$lib/server/services/nucleos.js';
import { publicarNucleo, sincronizacionDisponible } from '$lib/server/services/envioNucleo.js';

export const load: PageServerLoad = async ({ locals, params, url, setHeaders }) => {
  setHeaders({ 'cache-control':'private, no-store' });
  const acceso = await accesoAula(locals.usuario?.usuarioId, Number(params.id));
  const { curso, usuarioId, alumnos, edita } = acceso;
  const hoy = hoyDeClase();
  const actual = Number(hoy.slice(0,4));
  const anio = Number(url.searchParams.get('anio') ?? actual);
  if (!Number.isInteger(anio) || anio < 2000 || anio > actual) error(400,'Ciclo lectivo inválido.');
  const docentes = await autores(acceso,anio);
  const docente = Number(url.searchParams.get('docente') ?? (edita ? usuarioId : docentes[0]?.id ?? 0));
  if (docentes.length ? !docentes.some(d=>d.id===docente) : docente!==0) error(403,'Docente no disponible en este curso.');
  const editable = edita && docente === usuarioId;
  const ids = alumnos.map(a=>a.id);
  const s = await leerSumativas(curso.id,ids,{padronCompleto:true});
  const columnas = await columnasDe(curso.id,docente,anio,ids,s);
  const seleccion = Number(url.searchParams.get('columna') ?? columnas[0]?.id ?? 0);
  const elegida = columnas.find(c=>c.id===seleccion);
  if (seleccion !== 0 && !elegida) error(404,'Columna no disponible.');
  const catalogo = editable ? descontarVinculadas(s,columnas).items : [];
  const estado = url.searchParams.get('resultado');
  const guardado = editable && elegida && String(elegida.revision) === url.searchParams.get('guardado')
    ? estado === 'revisar' ? 'Guardada en Legajo. Falta confirmar el envío completo. Revisá las filas antes de reintentar.'
    : estado === 'publicada' && Object.values(elegida.filas).every(f=>f.vigente===null || f.sync==='Sincronizada')
      ? 'Guardada en Legajo y verificada en Moodle.'
      : elegida.tipo==='moodle' ? 'Actividad vinculada. Las notas de origen se consultan al abrir la planilla.' : 'Columna guardada en Legajo.'
    : '';
  return { curso, alumnos, docente, docentes, editable, anio, hoy, sincroniza:editable && sincronizacionDisponible(curso.id),
    seleccion, columnas, catalogo, guardado };
};

export const actions: Actions = {
  default: async ({ locals, params, request }) => {
    const { curso, usuarioId, alumnos } = await accesoAula(locals.usuario?.usuarioId, Number(params.id), true);
    const entrada = esquemaNucleo.safeParse(leerFormulario(await request.formData(),'datos'));
    const hoy = hoyDeClase();
    if (!entrada.success || !fechaDeClaseValida(entrada.data.fecha))
      return fail(400,{mensaje:'Revisá el núcleo, la fecha y los valores enteros del 1 al 10.'});
    const d = entrada.data;
    if (d.docente !== usuarioId || (d.enviar && !sincronizacionDisponible(curso.id)))
      return fail(403,{mensaje:'La acción no está habilitada para este docente y curso.'});
    const ids = alumnos.map(a=>a.id);
    if (!mismoPadron(ids,d.filas)) return fail(409,{mensaje:'La matrícula cambió. Volvé a abrir la planilla.'});
    const s = d.tipo === 'moodle' ? await leerSumativas(curso.id,ids,{padronCompleto:true})
      : {items:[],porAlumno:{},sinLectura:[]};
    let guardada;
    try {
      guardada = await guardarNucleo(curso.id,d,s,hoy);
    } catch (err) {
      if (err instanceof ErrorPlanilla) return fail(409,{mensaje:err.message});
      if (conflicto(err)) return fail(409,{mensaje:'Ya existe ese núcleo o actividad para este docente y año. Revisá la planilla.'});
      return fail(503,{mensaje:'No se pudo confirmar la carga de notas. Volvé a abrir la columna antes de reintentar.'});
    }
    const {id,revision} = guardada;
    let resultado = 'local';
    if (d.enviar) resultado = await publicarNucleo(curso.id,usuarioId,ids,id,revision).catch(()=>false) ? 'publicada' : 'revisar';
    redirect(303,'/cursos/' + curso.id + '/evaluaciones?anio=' + d.anio + '&docente=' + usuarioId +
      '&columna=' + id + '&guardado=' + revision + '&resultado=' + resultado + '#notas');
  }
};
