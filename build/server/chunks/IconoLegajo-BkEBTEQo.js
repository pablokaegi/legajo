import { a as attr } from './dev-IUCH0g-Y.js';

//#region src/lib/components/IconoLegajo.svelte
function IconoLegajo($$renderer, $$props) {
	let { nombre, size = 20 } = $$props;
	$$renderer.push(`<svg aria-hidden="true" viewBox="0 0 24 24"${attr("width", size)}${attr("height", size)} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" class="shrink-0"><path${attr("d", {
		inicio: "M3 10 12 3l9 7v10H3ZM9 20v-7h6v7",
		cursos: "M12 6C8 3 4 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-2-1-6-2-10 1v14",
		agregar: "M20 13v7H4V4h7M9 15l1-4 9-9 3 3-9 9Z",
		historial: "M3 5v5h5M3 10a9 9 0 1 1 1.1 7M12 7v5l3 2",
		grupos: "M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4a3.4 3.4 0 0 1 0 6.5M17 13c3 0 5 2 5 5v2",
		pizarra: "M2 4h20v13H2zM12 17v4M7 21h10M6 12l4-4 3 3 5-3",
		gabinete: "M3 5h7l2 2h9v13H3zM8 13h3l1-2 2 4 1-2h2",
		preceptor: "M9 4H5v17h14V4h-4M9 2h6v4H9ZM8 11h8M8 15h5",
		escuela: "M2 9 12 3l10 6H2ZM5 12v6M10 12v6M14 12v6M19 12v6M2 21h20",
		config: "M3 6h5m4 0h9M3 18h9m4 0h5M3 12h11m4 0h3M8 4v4h4V4zM14 10v4h4v-4zM12 16v4h4v-4z",
		aula: "M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4ZM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8",
		trayectoria: "M3 3v18h18M7 16l4-5 3 2 6-8m-5 0h5v5",
		apoyo: "M12 20C7 16 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-5 8-10 12ZM9 12h6m-3-3v6",
		enviar: "M3 10 21 3l-7 18-3-8-8-3ZM11 13 21 3",
		calendario: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2m4 0h2m-8 3h2",
		aviso: "M12 3 2 20h20L12 3ZM12 9v5m0 3v.1",
		listo: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6",
		salida: "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
		enlace: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
		informe: "M4 3h11l5 5v13H4zM14 3v6h6M8 13h8m-8 4h5",
		tablero: "M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z",
		menu: "M3 6h18M3 12h18M3 18h18",
		flecha: "M4 12h16m-7-7 7 7-7 7"
	}[nombre])}></path></svg>`);
}

export { IconoLegajo as I };
//# sourceMappingURL=IconoLegajo-BkEBTEQo.js.map
