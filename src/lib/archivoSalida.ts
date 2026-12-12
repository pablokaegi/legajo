const tipos: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf'
};

export function tipoDocumento(b: Uint8Array, extension: string) {
  if (b.length < 12) return null;
  if (!Object.hasOwn(tipos, extension)) return null;
  const empieza = (...bytes: number[]) => bytes.every((v, i) => b[i] === v);
  const texto = (inicio: number, fin: number) => String.fromCharCode(...b.slice(inicio, fin));
  const valido =
    (extension === 'pdf' && texto(0, 5) === '%PDF-') ||
    (extension === 'png' && empieza(137, 80, 78, 71, 13, 10, 26, 10)) ||
    (extension === 'webp' && texto(0, 4) === 'RIFF' && texto(8, 12) === 'WEBP') ||
    (['jpg', 'jpeg'].includes(extension) && empieza(255, 216, 255));
  return valido ? tipos[extension] : null;
}
