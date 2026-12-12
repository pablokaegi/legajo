//#region src/lib/preceptoria/comunicacion.ts
function intervalo(mes, hoy) {
	if (!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(mes) || mes > hoy.slice(0, 7)) return null;
	const finMes = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).toISOString().slice(0, 10);
	return {
		inicio: mes + "-01",
		fin: finMes < hoy ? finMes : hoy
	};
}
function paraFamilia(registros) {
	const publicos = registros.filter((r) => r.estado === "confirmada" && r.visibilidad === "publica");
	const fechas = (tipo) => Array.from(new Set(publicos.filter((r) => r.tipo === tipo).map((r) => r.fecha))).sort();
	return {
		ausente: fechas("ausente"),
		retraso: fechas("retraso"),
		anticipada: fechas("salida_anticipada")
	};
}
var dia = (fecha) => fecha.split("-").reverse().join("/");
function mensajeFamiliar(datos, incluir) {
	const lineas = [];
	{
		const a = datos.asistencia;
		const detalle = (nombre, dias) => nombre + " · " + dias.length + (dias.length ? " (" + dias.map(dia).join(", ") + ")" : "");
		lineas.push("Asistencia · Días con incidencias confirmadas para comunicar", detalle("Ausencias", a.ausente), detalle("Llegadas tarde", a.retraso), detalle("Salidas anticipadas", a.anticipada), "Un cero indica que no hay registros confirmados para comunicar de ese tipo.");
	}
	if (!lineas.length) return "";
	return [
		"Preceptoría · " + datos.curso,
		"Del " + dia(datos.inicio) + " al " + dia(datos.fin),
		"",
		...lineas,
		"",
		"Para consultas o correcciones, comuníquense con Preceptoría por el canal institucional."
	].join("\n");
}

export { dia as d, intervalo as i, mensajeFamiliar as m, paraFamilia as p };
//# sourceMappingURL=comunicacion-Bo1pW2XD.js.map
