const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["alere/icono-192.png","alere/icono-512.png","alere/manifest.json","alere/marca.webp"]),
	mimeTypes: {".png":"image/png",".json":"application/json",".webp":"image/webp"},
	_: {
		client: {start:"_app/immutable/entry/start.wXNdb5d5.js",app:"_app/immutable/entry/app.DDslLFod.js",imports:["_app/immutable/entry/start.wXNdb5d5.js","_app/immutable/chunks/BjCQeeM2.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/entry/app.DDslLFod.js","_app/immutable/chunks/x2etq83x.js","_app/immutable/chunks/Bytd6fxx.js","_app/immutable/chunks/DfLuSix_.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./chunks/0-BW9Wgw8G.js')),
			__memo(() => import('./chunks/1-BAfzqQVb.js')),
			__memo(() => import('./chunks/2-B6j_lBpg.js')),
			__memo(() => import('./chunks/3-k6HJAEZ0.js')),
			__memo(() => import('./chunks/4-Qxj04U2A.js')),
			__memo(() => import('./chunks/5-ChfZMF11.js')),
			__memo(() => import('./chunks/6-CL_r6f6Y.js')),
			__memo(() => import('./chunks/7-B9TWbThl.js')),
			__memo(() => import('./chunks/8-BRxe0sL1.js')),
			__memo(() => import('./chunks/9-DiovWxPg.js')),
			__memo(() => import('./chunks/10-j5iHSnb9.js')),
			__memo(() => import('./chunks/11-BacWhY4b.js')),
			__memo(() => import('./chunks/12-rFiJGu8A.js')),
			__memo(() => import('./chunks/13-Biw_Ny4C.js')),
			__memo(() => import('./chunks/14-D86dHH_k.js')),
			__memo(() => import('./chunks/15-AcpnE8K-.js')),
			__memo(() => import('./chunks/16-BlW12i2U.js')),
			__memo(() => import('./chunks/17-g_ut6A6v.js')),
			__memo(() => import('./chunks/18-DorVODVN.js')),
			__memo(() => import('./chunks/19-LKNJ-Vi4.js')),
			__memo(() => import('./chunks/20-Kwk6j0B4.js')),
			__memo(() => import('./chunks/21-4uEQJHFd.js').then(function (n) { return n._; })),
			__memo(() => import('./chunks/22-7vXfRYbY.js')),
			__memo(() => import('./chunks/23-DPq605cJ.js')),
			__memo(() => import('./chunks/24-JKWydLJt.js')),
			__memo(() => import('./chunks/25-CuphVIG8.js')),
			__memo(() => import('./chunks/26-DSINr47e.js')),
			__memo(() => import('./chunks/27-DJBvsubF.js')),
			__memo(() => import('./chunks/28-Dn7c3A4f.js')),
			__memo(() => import('./chunks/29-BQLJ62uX.js')),
			__memo(() => import('./chunks/30-DGcE4d1y.js')),
			__memo(() => import('./chunks/31-Ddvx8Iet.js')),
			__memo(() => import('./chunks/32-BY45aqLO.js')),
			__memo(() => import('./chunks/33-I5hBW0td.js')),
			__memo(() => import('./chunks/34-C5WQJQw5.js')),
			__memo(() => import('./chunks/35-CK275sCP.js')),
			__memo(() => import('./chunks/36-YJ_x2A_3.js')),
			__memo(() => import('./chunks/37-D-W4Mftb.js')),
			__memo(() => import('./chunks/38-DpihHrxq.js')),
			__memo(() => import('./chunks/39-8VqZA2Ke.js')),
			__memo(() => import('./chunks/40-BeYEMhNT.js')),
			__memo(() => import('./chunks/41-BinpCOWf.js')),
			__memo(() => import('./chunks/42-C1lQDCAl.js')),
			__memo(() => import('./chunks/43-lMfPFdkA.js')),
			__memo(() => import('./chunks/44-Di-cDLnm.js')),
			__memo(() => import('./chunks/45-874LyzO2.js')),
			__memo(() => import('./chunks/46-CjhmLtdm.js')),
			__memo(() => import('./chunks/47-CdmVrE9-.js')),
			__memo(() => import('./chunks/48-DnMxCquv.js')),
			__memo(() => import('./chunks/49-BMr1ZTkT.js')),
			__memo(() => import('./chunks/50-BqZs_UaH.js')),
			__memo(() => import('./chunks/51-BOjGGzmU.js')),
			__memo(() => import('./chunks/52-D5stPP8m.js')),
			__memo(() => import('./chunks/53-Bi6KMZMV.js')),
			__memo(() => import('./chunks/54-_z5owaQr.js')),
			__memo(() => import('./chunks/55-BQCMbFv3.js')),
			__memo(() => import('./chunks/56-CVl5SIzt.js')),
			__memo(() => import('./chunks/57-KY4BzVh2.js')),
			__memo(() => import('./chunks/58-BuWVKBYP.js')),
			__memo(() => import('./chunks/59-cghSQy4w.js')),
			__memo(() => import('./chunks/60-Co8vLU77.js')),
			__memo(() => import('./chunks/61-CCrppjhR.js')),
			__memo(() => import('./chunks/62-B2YD-SLl.js')),
			__memo(() => import('./chunks/63-CwOjjxvZ.js')),
			__memo(() => import('./chunks/64-D4cJ4HPv.js')),
			__memo(() => import('./chunks/65-CiPnjMce.js')),
			__memo(() => import('./chunks/66-DBlbJ6On.js')),
			__memo(() => import('./chunks/67-4h5WKY7F.js')),
			__memo(() => import('./chunks/68-CyLpIF06.js')),
			__memo(() => import('./chunks/69-DauIpybv.js')),
			__memo(() => import('./chunks/70-CxP6WALI.js')),
			__memo(() => import('./chunks/71-CloFP7q1.js')),
			__memo(() => import('./chunks/72-CMDQ9dTN.js')),
			__memo(() => import('./chunks/73-DmlQBCku.js')),
			__memo(() => import('./chunks/74-Dw1qfyTu.js')),
			__memo(() => import('./chunks/75-DhO8I3EZ.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 8 },
				endpoint: null
			},
			{
				id: "/admin",
				pattern: /^\/admin\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 9 },
				endpoint: null
			},
			{
				id: "/admin/actividad",
				pattern: /^\/admin\/actividad\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 10 },
				endpoint: null
			},
			{
				id: "/admin/conectados",
				pattern: /^\/admin\/conectados\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 11 },
				endpoint: null
			},
			{
				id: "/admin/status",
				pattern: /^\/admin\/status\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 12 },
				endpoint: null
			},
			{
				id: "/admin/usuarios",
				pattern: /^\/admin\/usuarios\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 13 },
				endpoint: null
			},
			{
				id: "/agrupamientos",
				pattern: /^\/agrupamientos\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 14 },
				endpoint: null
			},
			{
				id: "/agrupamientos/curso/[cursoId]",
				pattern: /^\/agrupamientos\/curso\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 15 },
				endpoint: null
			},
			{
				id: "/agrupamientos/nueva",
				pattern: /^\/agrupamientos\/nueva\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 16 },
				endpoint: null
			},
			{
				id: "/agrupamientos/scrum",
				pattern: /^\/agrupamientos\/scrum\/?$/,
				params: [],
				page: { layouts: [0,3,], errors: [1,,], leaf: 17 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]",
				pattern: /^\/agrupamientos\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 18 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/estadisticas",
				pattern: /^\/agrupamientos\/([^/]+?)\/estadisticas\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 19 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/resultados",
				pattern: /^\/agrupamientos\/([^/]+?)\/resultados\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 20 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/scrum",
				pattern: /^\/agrupamientos\/([^/]+?)\/scrum\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 21 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/seguimiento",
				pattern: /^\/agrupamientos\/([^/]+?)\/seguimiento\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 22 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/votar",
				pattern: /^\/agrupamientos\/([^/]+?)\/votar\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 23 },
				endpoint: null
			},
			{
				id: "/api/actas",
				pattern: /^\/api\/actas\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-YOFod7Bk.js'))
			},
			{
				id: "/api/actas/[id]",
				pattern: /^\/api\/actas\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-Cd-PiXPZ.js'))
			},
			{
				id: "/api/amonestaciones",
				pattern: /^\/api\/amonestaciones\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CuPrVa4B.js'))
			},
			{
				id: "/api/bulk/observations",
				pattern: /^\/api\/bulk\/observations\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CLpXnePa.js'))
			},
			{
				id: "/api/export",
				pattern: /^\/api\/export\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CZJaucdK.js'))
			},
			{
				id: "/api/faltas",
				pattern: /^\/api\/faltas\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-BAumFXCr.js'))
			},
			{
				id: "/api/health",
				pattern: /^\/api\/health\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CKGbwyrB.js'))
			},
			{
				id: "/api/jobs/[id]",
				pattern: /^\/api\/jobs\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-6NRfGY_B.js'))
			},
			{
				id: "/api/moodle/cursos",
				pattern: /^\/api\/moodle\/cursos\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-B6wT_6xZ.js'))
			},
			{
				id: "/api/moodle/cursos/[id]/alumnos",
				pattern: /^\/api\/moodle\/cursos\/([^/]+?)\/alumnos\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-Bv3qGz1z.js'))
			},
			{
				id: "/api/moodle/cursos/[id]/alumnos/[alumnoId]/notas",
				pattern: /^\/api\/moodle\/cursos\/([^/]+?)\/alumnos\/([^/]+?)\/notas\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false},{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-wBHZI_1d.js'))
			},
			{
				id: "/api/moodle/status",
				pattern: /^\/api\/moodle\/status\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-DfG1NPAW.js'))
			},
			{
				id: "/api/observaciones",
				pattern: /^\/api\/observaciones\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-DnZcpSBq.js'))
			},
			{
				id: "/api/reincorporaciones",
				pattern: /^\/api\/reincorporaciones\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-DjzQ2faB.js'))
			},
			{
				id: "/aula/oral",
				pattern: /^\/aula\/oral\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 24 },
				endpoint: null
			},
			{
				id: "/aula/[cursoId]",
				pattern: /^\/aula\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 25 },
				endpoint: null
			},
			{
				id: "/auth",
				pattern: /^\/auth\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 26 },
				endpoint: null
			},
			{
				id: "/autorizar/[token]",
				pattern: /^\/autorizar\/([^/]+?)\/?$/,
				params: [{"name":"token","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 27 },
				endpoint: null
			},
			{
				id: "/autorizar/[token]/archivo",
				pattern: /^\/autorizar\/([^/]+?)\/archivo\/?$/,
				params: [{"name":"token","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CE--KQAh.js'))
			},
			{
				id: "/cursos",
				pattern: /^\/cursos\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 28 },
				endpoint: null
			},
			{
				id: "/cursos/[id]",
				pattern: /^\/cursos\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 29 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/alumnos/[alumnoId]/notas",
				pattern: /^\/cursos\/([^/]+?)\/alumnos\/([^/]+?)\/notas\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false},{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 30 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/clase",
				pattern: /^\/cursos\/([^/]+?)\/clase\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 31 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/evaluaciones",
				pattern: /^\/cursos\/([^/]+?)\/evaluaciones\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 32 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/promedio",
				pattern: /^\/cursos\/([^/]+?)\/promedio\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 33 },
				endpoint: null
			},
			{
				id: "/derivar",
				pattern: /^\/derivar\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 34 },
				endpoint: null
			},
			{
				id: "/gabinete",
				pattern: /^\/gabinete\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 35 },
				endpoint: null
			},
			{
				id: "/gabinete/alumno/[alumnoId]",
				pattern: /^\/gabinete\/alumno\/([^/]+?)\/?$/,
				params: [{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 36 },
				endpoint: null
			},
			{
				id: "/gabinete/aula-ciencias",
				pattern: /^\/gabinete\/aula-ciencias\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 37 },
				endpoint: null
			},
			{
				id: "/gabinete/casos",
				pattern: /^\/gabinete\/casos\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 38 },
				endpoint: null
			},
			{
				id: "/gabinete/casos/[id]",
				pattern: /^\/gabinete\/casos\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 39 },
				endpoint: null
			},
			{
				id: "/gabinete/casos/[id]/informe",
				pattern: /^\/gabinete\/casos\/([^/]+?)\/informe\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 40 },
				endpoint: null
			},
			{
				id: "/gabinete/curso/[cursoId]",
				pattern: /^\/gabinete\/curso\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 41 },
				endpoint: null
			},
			{
				id: "/gabinete/estadisticas",
				pattern: /^\/gabinete\/estadisticas\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 42 },
				endpoint: null
			},
			{
				id: "/gabinete/estadisticas/csv",
				pattern: /^\/gabinete\/estadisticas\/csv\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-3UO3TFjY.js'))
			},
			{
				id: "/gabinete/guia",
				pattern: /^\/gabinete\/guia\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 43 },
				endpoint: null
			},
			{
				id: "/gabinete/informe",
				pattern: /^\/gabinete\/informe\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 44 },
				endpoint: null
			},
			{
				id: "/gabinete/por-materia",
				pattern: /^\/gabinete\/por-materia\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 45 },
				endpoint: null
			},
			{
				id: "/institucional",
				pattern: /^\/institucional\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 46 },
				endpoint: null
			},
			{
				id: "/institucional/efemerides",
				pattern: /^\/institucional\/efemerides\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 47 },
				endpoint: null
			},
			{
				id: "/institucional/efemerides/nueva",
				pattern: /^\/institucional\/efemerides\/nueva\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 48 },
				endpoint: null
			},
			{
				id: "/institucional/efemerides/[id]",
				pattern: /^\/institucional\/efemerides\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,,], leaf: 49 },
				endpoint: null
			},
			{
				id: "/institucional/salidas",
				pattern: /^\/institucional\/salidas\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 50 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/nueva",
				pattern: /^\/institucional\/salidas\/nueva\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 51 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/[id]",
				pattern: /^\/institucional\/salidas\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,,], leaf: 52 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/[id]/archivo",
				pattern: /^\/institucional\/salidas\/([^/]+?)\/archivo\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,,], leaf: 53 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/[id]/archivo/[aut]",
				pattern: /^\/institucional\/salidas\/([^/]+?)\/archivo\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false},{"name":"aut","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-D0_Z-Dub.js'))
			},
			{
				id: "/laboratorio/apoyos",
				pattern: /^\/laboratorio\/apoyos\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 54 },
				endpoint: null
			},
			{
				id: "/laboratorio/apoyos/fichas",
				pattern: /^\/laboratorio\/apoyos\/fichas\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 55 },
				endpoint: null
			},
			{
				id: "/laboratorio/apoyos/libro",
				pattern: /^\/laboratorio\/apoyos\/libro\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 56 },
				endpoint: null
			},
			{
				id: "/observaciones/historial",
				pattern: /^\/observaciones\/historial\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 57 },
				endpoint: null
			},
			{
				id: "/observaciones/nueva",
				pattern: /^\/observaciones\/nueva\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 58 },
				endpoint: null
			},
			{
				id: "/pizarra",
				pattern: /^\/pizarra\/?$/,
				params: [],
				page: { layouts: [0,6,], errors: [1,,], leaf: 59 },
				endpoint: null
			},
			{
				id: "/pizarra/[cursoId]",
				pattern: /^\/pizarra\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,6,], errors: [1,,], leaf: 60 },
				endpoint: null
			},
			{
				id: "/preceptor",
				pattern: /^\/preceptor\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 61 },
				endpoint: null
			},
			{
				id: "/preceptor/actas",
				pattern: /^\/preceptor\/actas\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 62 },
				endpoint: null
			},
			{
				id: "/preceptor/actas/nueva",
				pattern: /^\/preceptor\/actas\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 63 },
				endpoint: null
			},
			{
				id: "/preceptor/actas/[id]",
				pattern: /^\/preceptor\/actas\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,7,], errors: [1,,], leaf: 64 },
				endpoint: null
			},
			{
				id: "/preceptor/amonestaciones",
				pattern: /^\/preceptor\/amonestaciones\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 65 },
				endpoint: null
			},
			{
				id: "/preceptor/amonestaciones/nueva",
				pattern: /^\/preceptor\/amonestaciones\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 66 },
				endpoint: null
			},
			{
				id: "/preceptor/faltas",
				pattern: /^\/preceptor\/faltas\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 67 },
				endpoint: null
			},
			{
				id: "/preceptor/faltas/nueva",
				pattern: /^\/preceptor\/faltas\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 68 },
				endpoint: null
			},
			{
				id: "/preceptor/familias",
				pattern: /^\/preceptor\/familias\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 69 },
				endpoint: null
			},
			{
				id: "/preceptor/legajo/[alumnoId]",
				pattern: /^\/preceptor\/legajo\/([^/]+?)\/?$/,
				params: [{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,7,], errors: [1,,], leaf: 70 },
				endpoint: null
			},
			{
				id: "/preceptor/libro",
				pattern: /^\/preceptor\/libro\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 71 },
				endpoint: null
			},
			{
				id: "/preceptor/reincorporaciones",
				pattern: /^\/preceptor\/reincorporaciones\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 72 },
				endpoint: null
			},
			{
				id: "/preceptor/reincorporaciones/nueva",
				pattern: /^\/preceptor\/reincorporaciones\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 73 },
				endpoint: null
			},
			{
				id: "/responder-agrupacion/[token]",
				pattern: /^\/responder-agrupacion\/([^/]+?)\/?$/,
				params: [{"name":"token","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 74 },
				endpoint: null
			},
			{
				id: "/votar/[token]",
				pattern: /^\/votar\/([^/]+?)\/?$/,
				params: [{"name":"token","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 75 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();

const prerendered = new Set([]);

const base = "";

export { base, manifest, prerendered };
//# sourceMappingURL=manifest.js.map
