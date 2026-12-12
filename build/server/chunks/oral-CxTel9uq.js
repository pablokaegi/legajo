//#region src/lib/aula/oral.ts
var ORAL_CIENCIAS = {
	titulo: "¿Qué canilla consume más agua?",
	objetivo: "Comparar caudales y justificar una decisión con datos y unidades.",
	consigna: "La canilla A llenó 12 litros en 3 minutos. La B llenó 18 litros en 3 minutos. Explicá cuál entrega más agua por minuto y qué condición mantendrías igual al compararlas.",
	criterios: [
		{
			id: "caudales",
			nombre: "Compara los caudales",
			niveles: [
				"La respuesta falla en ambos cálculos y en la comparación.",
				"Acierta una parte de los cálculos o de la comparación.",
				"Obtiene 4 para A y 6 para B, o valores equivalentes, e identifica a B como la de mayor caudal."
			]
		},
		{
			id: "unidades",
			nombre: "Usa las unidades",
			niveles: [
				"Omite las unidades o usa unidades incompatibles en ambos resultados.",
				"Usa una unidad de caudal correcta en uno de los dos resultados.",
				"Expresa ambos resultados en L/min o en unidades equivalentes."
			]
		},
		{
			id: "justificacion",
			nombre: "Justifica la decisión",
			niveles: [
				"La explicación carece de datos pertinentes y de una condición comparable.",
				"Menciona datos pertinentes o una condición comparable.",
				"Fundamenta con los datos y señala una condición comparable, como la apertura."
			]
		}
	]
};
var NIVELES_ORAL = [
	0,
	1,
	2
];
var APOYOS_ORAL = [
	"lectura",
	"guia_visual",
	"comunicador",
	"tiempo_adicional",
	"otro"
];
var NOMBRES_APOYO_ORAL = {
	lectura: "Lectura de la consigna",
	guia_visual: "Guía visual por pasos",
	comunicador: "Comunicador o tablero",
	tiempo_adicional: "Tiempo adicional",
	otro: "Otro apoyo"
};
var ESTADOS_ORAL = {
	evaluado: "Evaluado",
	ausente: "Ausente",
	sin_observar: "Sin observar"
};
function notaOral(criterios) {
	const valores = ORAL_CIENCIAS.criterios.map(({ id }) => criterios[id]);
	if (valores.some((valor) => valor !== 0 && valor !== 1 && valor !== 2)) return null;
	const total = valores.reduce((suma, valor) => suma + (valor ?? 0), 0);
	return Math.round(total * 1e3 / 6) / 100;
}

export { APOYOS_ORAL as A, ESTADOS_ORAL as E, NOMBRES_APOYO_ORAL as N, ORAL_CIENCIAS as O, NIVELES_ORAL as a, notaOral as n };
//# sourceMappingURL=oral-CxTel9uq.js.map
