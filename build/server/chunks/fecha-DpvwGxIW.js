//#region src/routes/preceptor/fecha.ts
var calendario = new Intl.DateTimeFormat("sv-SE", {
	timeZone: "America/Argentina/Cordoba",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
});
function hoyCordoba(instante = /* @__PURE__ */ new Date()) {
	return calendario.format(instante);
}

export { hoyCordoba as h };
//# sourceMappingURL=fecha-DpvwGxIW.js.map
