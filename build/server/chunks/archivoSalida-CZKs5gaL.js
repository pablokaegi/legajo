import { b as private_env } from './shared-server-9-2j12mp.js';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readFile, mkdir, writeFile, unlink } from 'node:fs/promises';

//#region src/lib/server/services/documentoSalida.ts
var raiz = () => private_env.UPLOAD_DIR || "./uploads";
async function guardarDocumento(buffer, extension) {
	await mkdir(join(raiz(), "salidas"), {
		recursive: true,
		mode: 448
	});
	const ruta = "salidas/" + randomUUID() + "." + extension;
	await writeFile(join(raiz(), ruta), buffer, {
		flag: "wx",
		mode: 384
	});
	return ruta;
}
async function descartarDocumento(ruta) {
	await unlink(join(raiz(), ruta)).catch(() => {});
}
async function leerDocumento(ruta) {
	const coincidencia = /^salidas\/[0-9a-f-]{36}(?:\/autorizacion)?\.(pdf|jpg|jpeg|png|webp)$/i.exec(ruta);
	if (!coincidencia) return null;
	const extension = coincidencia[1].toLowerCase();
	const contenido = await readFile(join(raiz(), ruta)).catch(() => null);
	if (!contenido) return null;
	return {
		contenido,
		extension
	};
}
//#endregion
//#region src/lib/archivoSalida.ts
var tipos = {
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	png: "image/png",
	webp: "image/webp",
	pdf: "application/pdf"
};
function tipoDocumento(b, extension) {
	if (b.length < 12) return null;
	if (!Object.hasOwn(tipos, extension)) return null;
	const empieza = (...bytes) => bytes.every((v, i) => b[i] === v);
	const texto = (inicio, fin) => String.fromCharCode(...b.slice(inicio, fin));
	return extension === "pdf" && texto(0, 5) === "%PDF-" || extension === "png" && empieza(137, 80, 78, 71, 13, 10, 26, 10) || extension === "webp" && texto(0, 4) === "RIFF" && texto(8, 12) === "WEBP" || ["jpg", "jpeg"].includes(extension) && empieza(255, 216, 255) ? tipos[extension] : null;
}

export { descartarDocumento as d, guardarDocumento as g, leerDocumento as l, tipoDocumento as t };
//# sourceMappingURL=archivoSalida-CZKs5gaL.js.map
