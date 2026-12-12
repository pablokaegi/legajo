import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Los enlaces que se compartieron con familias nunca permiten recuperar documentos.
export const GET: RequestHandler = () => error(404, 'Archivo no disponible.');
