import { exigirAdmin } from './acceso.server.js';
import type { LayoutServerLoad } from './$types';

// Toda la sección /admin es exclusiva del rol "admin".
export const load: LayoutServerLoad = async ({ locals }) => {
  exigirAdmin(locals.usuario);
  return {};
};
