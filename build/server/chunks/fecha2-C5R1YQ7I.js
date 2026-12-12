//#region src/lib/informes/fecha.ts
var calendario = new Intl.DateTimeFormat("sv-SE", {
	timeZone: "America/Argentina/Cordoba",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
});
var hoyDeClase = (ahora = /* @__PURE__ */ new Date()) => calendario.format(ahora);
function fechaDeClaseValida(fecha, ahora = /* @__PURE__ */ new Date()) {
	if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(fecha) || fecha > hoyDeClase(ahora)) return false;
	const dia = /* @__PURE__ */ new Date(fecha + "T12:00:00Z");
	return Number.isFinite(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha;
}

export { fechaDeClaseValida as f, hoyDeClase as h };
//# sourceMappingURL=fecha2-C5R1YQ7I.js.map
