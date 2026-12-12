//#region src/lib/informes/familia.ts
function fechaFamilia(fecha) {
	return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha.split("-").reverse().join("/") : "Fecha por confirmar";
}
function mensajeClase(clase, campos, mensaje) {
	const detalles = [];
	if (campos.includes("tareaCompleta") && clase.tareaCompleta != null) detalles.push(clase.tareaCompleta ? "Tarea completa." : "Tarea pendiente de completar.");
	if (campos.includes("participacion") && clase.participacion != null) detalles.push("Participación · " + clase.participacion + "/5");
	if (campos.includes("actitud") && clase.actitud != null) detalles.push("Actitud · " + clase.actitud + "/5");
	if (mensaje.trim()) detalles.push(mensaje.trim());
	if (!detalles.length) return "";
	return [
		"Informe de clase · " + fechaFamilia(clase.fecha),
		clase.alumnoNombre + " · " + clase.cursoNombre,
		"",
		...detalles
	].join("\n");
}
function paraFamilia(registros, proteccion) {
	if (proteccion) return [];
	return registros.filter((r) => r.visibleFamilia === true).map((r) => ({
		fecha: r.fecha,
		descripcion: r.descripcion,
		acuerdos: r.acuerdos
	}));
}
function mensajeAcompanamiento(alumnoNombre, registros, mensaje) {
	const bloques = registros.map((r) => [
		fechaFamilia(r.fecha),
		r.descripcion.trim(),
		...r.acuerdos?.trim() ? ["Acuerdos · " + r.acuerdos.trim()] : []
	].join("\n"));
	if (mensaje.trim()) bloques.push(mensaje.trim());
	if (!bloques.length) return "";
	return ["Informe de acompañamiento · " + alumnoNombre, ...bloques].join("\n\n");
}

export { mensajeClase as a, fechaFamilia as f, mensajeAcompanamiento as m, paraFamilia as p };
//# sourceMappingURL=familia-NXA6cIxs.js.map
