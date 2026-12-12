import type { AlumnoRef } from './tipos.js';

type Distribucion = {
  id: number;
  nombre: string;
  sesion: string;
  grupos: { id: number; rol: string | null }[][];
};
type RolesVigentes = {
  grupoId: number;
  equipo: number;
  nombre: string;
  lider: number | null;
  referente: number | null;
};

function rolDe(id: number, roles: RolesVigentes) {
  const nombres: string[] = [];
  if (id === roles.lider) nombres.push('Líder de equipo');
  if (id === roles.referente) nombres.push('Referente de entrega');
  return nombres.join(' · ') || 'Integrante';
}

// El índice del equipo pertenece a la distribución original. Una baja de Moodle
// puede vaciar un equipo, pero nunca debe cambiar los roles de los demás.
export function paraPizarra(autorizadas: Distribucion[], matricula: AlumnoRef[], vigentes: RolesVigentes[]) {
  const nombres = new Map(matricula.map(a => [a.id, a.nombre]));
  const porEquipo = new Map(vigentes.map(r => [r.grupoId + '/' + r.equipo, r]));
  return autorizadas.map(a => {
    const grupos = a.grupos.flatMap((grupo, i) => {
      const numero = i + 1;
      const roles = porEquipo.get(a.id + '/' + numero);
      const miembros = grupo.flatMap(m => {
        const nombre = nombres.get(m.id);
        return nombre ? [{ id: m.id, nombre, rol: roles ? rolDe(m.id, roles) : m.rol }] : [];
      });
      return miembros.length ? [{ numero, nombre: roles?.nombre ?? null, miembros }] : [];
    });
    // Lista explícita de campos públicos. No propagar datos del equipo ni de la matrícula.
    return { id: a.id, nombre: a.nombre, sesion: a.sesion, grupos };
  }).filter(a => a.grupos.length > 0);
}
