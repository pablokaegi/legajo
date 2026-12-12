import { z } from 'zod';

const escala = z.number().int().min(1).max(5).nullish();
export const IndicadoresPuntuales = z.object({
  actitud: escala,
  trabajoAulico: escala,
  tareaCompleta: z.boolean().nullish(),
  participacion: escala,
  celular: z.number().int().min(0).max(3).nullish(),
  llegadaTarde: z.boolean().nullish()
});

type Indicadores = z.infer<typeof IndicadoresPuntuales>;

export function tieneIndicadores(datos: Indicadores): boolean {
  return IndicadoresPuntuales.keyof().options.some(campo => datos[campo] != null);
}

// Solo se envían los controles activos. No convertir una ausencia en cero
// ni un booleano no reconocido en "false". El esquema valida también la API.
export function leerIndicadores(form: FormData) {
  const leer = (campo: keyof Indicadores) => {
    const entradas = form.getAll(campo);
    if (!entradas.length) return null;
    if (entradas.length !== 1) return NaN;
    const valor = entradas[0];
    if (valor === 'true' || valor === 'false') return valor === 'true';
    return typeof valor === 'string' && /^[0-5]$/.test(valor) ? Number(valor) : NaN;
  };
  return IndicadoresPuntuales.safeParse(Object.fromEntries(
    IndicadoresPuntuales.keyof().options.map(campo => [campo, leer(campo)])
  ));
}
