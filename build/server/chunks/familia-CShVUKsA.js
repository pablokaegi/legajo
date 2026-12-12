//#region src/lib/informes/familia.ts
function origenObservacion(obs) {
	return obs.claseId == null ? "Observación puntual" : "Planilla de clase";
}
function indicadoresClase(clase) {
	const indicadores = [];
	if (clase.tareaCompleta != null) indicadores.push({
		campo: "tareaCompleta",
		texto: clase.tareaCompleta ? "Tarea completa." : "Tarea pendiente de completar."
	});
	if (clase.participacion != null) indicadores.push({
		campo: "participacion",
		texto: "Participación · " + clase.participacion + "/5"
	});
	if (clase.trabajoAulico != null) indicadores.push({
		campo: "trabajoAulico",
		texto: "Trabajo áulico · " + clase.trabajoAulico + "/5"
	});
	if (clase.actitud != null) indicadores.push({
		campo: "actitud",
		texto: "Conducta · " + clase.actitud + "/5"
	});
	if (clase.celular != null) indicadores.push({
		campo: "celular",
		texto: "Uso del celular · " + clase.celular + (clase.celular === 1 ? " advertencia" : " advertencias")
	});
	if (clase.llegadaTarde != null) indicadores.push({
		campo: "llegadaTarde",
		texto: "Llegada tarde · " + (clase.llegadaTarde ? "Sí" : "No")
	});
	return indicadores;
}
function fechaFamilia(fecha) {
	return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha.split("-").reverse().join("/") : "Fecha por confirmar";
}
function mensajeClase(clase, campos, mensaje) {
	const detalles = indicadoresClase(clase).filter((i) => campos.includes(i.campo)).map((i) => i.texto);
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

export { mensajeClase as a, fechaFamilia as f, indicadoresClase as i, mensajeAcompanamiento as m, origenObservacion as o, paraFamilia as p };
//# sourceMappingURL=familia-CShVUKsA.js.map
