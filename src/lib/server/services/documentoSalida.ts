import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { env } from '$env/dynamic/private';

const raiz = () => env.UPLOAD_DIR || './uploads';

export async function guardarDocumento(buffer: Buffer, extension: string) {
  await mkdir(join(raiz(), 'salidas'), { recursive: true, mode: 0o700 });
  const ruta = 'salidas/' + randomUUID() + '.' + extension;
  await writeFile(join(raiz(), ruta), buffer, { flag: 'wx', mode: 0o600 });
  return ruta;
}

export async function descartarDocumento(ruta: string) {
  await unlink(join(raiz(), ruta)).catch(() => {});
}

export async function leerDocumento(ruta: string) {
  // Incluye las autorizaciones previas, guardadas como <uuid>/autorizacion.ext.
  const coincidencia = /^salidas\/[0-9a-f-]{36}(?:\/autorizacion)?\.(pdf|jpg|jpeg|png|webp)$/i.exec(ruta);
  if (!coincidencia) return null;
  const extension = coincidencia[1].toLowerCase();
  const contenido = await readFile(join(raiz(), ruta)).catch(() => null);
  if (!contenido) return null;
  return { contenido, extension };
}
