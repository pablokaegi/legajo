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
		client: {start:"_app/immutable/entry/start.BcG35USI.js",app:"_app/immutable/entry/app.SKamHpp6.js",imports:["_app/immutable/entry/start.BcG35USI.js","_app/immutable/chunks/DBx4agIT.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/entry/app.SKamHpp6.js","_app/immutable/chunks/TAiWpAgi.js","_app/immutable/chunks/lrdhPG5H.js","_app/immutable/chunks/B5-I6yrT.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./chunks/0-CH_Oglf0.js')),
			__memo(() => import('./chunks/1-DuMcSRmc.js')),
			__memo(() => import('./chunks/2-BdQEmtKf.js')),
			__memo(() => import('./chunks/3-XGrMVObO.js')),
			__memo(() => import('./chunks/4-CMuvqDHF.js')),
			__memo(() => import('./chunks/5-ChqtECyy.js')),
			__memo(() => import('./chunks/6-CM3Py0_C.js')),
			__memo(() => import('./chunks/7-Cv8XhlUk.js')),
			__memo(() => import('./chunks/8-zJBJI0Ie.js')),
			__memo(() => import('./chunks/9-C_vUuC_t.js')),
			__memo(() => import('./chunks/10-HE9sqqST.js')),
			__memo(() => import('./chunks/11-B9-cV6gK.js')),
			__memo(() => import('./chunks/12-BcfVMVEQ.js')),
			__memo(() => import('./chunks/13-oaJtSA8m.js')),
			__memo(() => import('./chunks/14-DfQEv_eh.js')),
			__memo(() => import('./chunks/15-CBxooOir.js')),
			__memo(() => import('./chunks/16-eXcFwWPv.js')),
			__memo(() => import('./chunks/17-CyHOMBIN.js')),
			__memo(() => import('./chunks/18-Cs1kGf3v.js')),
			__memo(() => import('./chunks/19-MbZVE4MB.js')),
			__memo(() => import('./chunks/20-yrdanfac.js')),
			__memo(() => import('./chunks/21-CqsB7Lcl.js')),
			__memo(() => import('./chunks/22-BYo4-EYk.js')),
			__memo(() => import('./chunks/23-CR9s-rrf.js')),
			__memo(() => import('./chunks/24-BFghx5CL.js')),
			__memo(() => import('./chunks/25-IF6kw26Z.js')),
			__memo(() => import('./chunks/26-MvMLdrMG.js')),
			__memo(() => import('./chunks/27-CkRg-ZyW.js')),
			__memo(() => import('./chunks/28-ytCGAQ9I.js')),
			__memo(() => import('./chunks/29-DFov5-Yz.js')),
			__memo(() => import('./chunks/30-D1tfEVTY.js')),
			__memo(() => import('./chunks/31-ruhEFSTk.js')),
			__memo(() => import('./chunks/32-Dy-pdv5v.js')),
			__memo(() => import('./chunks/33-BlV7W75c.js')),
			__memo(() => import('./chunks/34-ByHzUMXf.js')),
			__memo(() => import('./chunks/35-D8w0vbwK.js')),
			__memo(() => import('./chunks/36-D1Bq7WTa.js')),
			__memo(() => import('./chunks/37-Cp26SHlK.js')),
			__memo(() => import('./chunks/38-nNFxLaau.js')),
			__memo(() => import('./chunks/39-BGvuDasR.js')),
			__memo(() => import('./chunks/40-DFVZuVTl.js')),
			__memo(() => import('./chunks/41-DO-NrB_g.js')),
			__memo(() => import('./chunks/42-D2tFjGzG.js')),
			__memo(() => import('./chunks/43-Bd5mMUIm.js')),
			__memo(() => import('./chunks/44-B1VircFl.js')),
			__memo(() => import('./chunks/45-C01wpGEE.js')),
			__memo(() => import('./chunks/46-0YHA-VPG.js')),
			__memo(() => import('./chunks/47-Bi3FtlRj.js')),
			__memo(() => import('./chunks/48-DspIqOQ9.js')),
			__memo(() => import('./chunks/49-DeGbko6V.js')),
			__memo(() => import('./chunks/50-Cejcy1-Y.js')),
			__memo(() => import('./chunks/51-_s85VBnM.js')),
			__memo(() => import('./chunks/52-gsm2mkV5.js')),
			__memo(() => import('./chunks/53-DRx8e8PH.js')),
			__memo(() => import('./chunks/54-Qyu227ny.js')),
			__memo(() => import('./chunks/55-DOo0f6y4.js')),
			__memo(() => import('./chunks/56-BDjDeT0c.js')),
			__memo(() => import('./chunks/57-DIScs-GM.js')),
			__memo(() => import('./chunks/58-B1yBLsz5.js')),
			__memo(() => import('./chunks/59-ByzAn7w8.js')),
			__memo(() => import('./chunks/60-Dr-kuKE8.js')),
			__memo(() => import('./chunks/61-BZya0Ulg.js')),
			__memo(() => import('./chunks/62-zHcPsiIA.js')),
			__memo(() => import('./chunks/63-CHbsdMoc.js')),
			__memo(() => import('./chunks/64-CBdNBFSB.js')),
			__memo(() => import('./chunks/65-Fl4RrneJ.js')),
			__memo(() => import('./chunks/66-CTbPypyL.js')),
			__memo(() => import('./chunks/67-Ymh5kMMp.js')),
			__memo(() => import('./chunks/68-BVUULtc-.js')),
			__memo(() => import('./chunks/69-CaSDS4vB.js')),
			__memo(() => import('./chunks/70-dR5aEL-x.js'))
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
				id: "/agrupamientos/[id]",
				pattern: /^\/agrupamientos\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 17 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/estadisticas",
				pattern: /^\/agrupamientos\/([^/]+?)\/estadisticas\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 18 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/resultados",
				pattern: /^\/agrupamientos\/([^/]+?)\/resultados\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 19 },
				endpoint: null
			},
			{
				id: "/agrupamientos/[id]/votar",
				pattern: /^\/agrupamientos\/([^/]+?)\/votar\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,3,], errors: [1,,], leaf: 20 },
				endpoint: null
			},
			{
				id: "/api/actas",
				pattern: /^\/api\/actas\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-DPqByyMg.js'))
			},
			{
				id: "/api/actas/[id]",
				pattern: /^\/api\/actas\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-Dhm74puY.js'))
			},
			{
				id: "/api/amonestaciones",
				pattern: /^\/api\/amonestaciones\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-B_FGWb9Y.js'))
			},
			{
				id: "/api/bulk/observations",
				pattern: /^\/api\/bulk\/observations\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-3Y91TLDR.js'))
			},
			{
				id: "/api/export",
				pattern: /^\/api\/export\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CHgnckVU.js'))
			},
			{
				id: "/api/faltas",
				pattern: /^\/api\/faltas\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-Bh7f0oGw.js'))
			},
			{
				id: "/api/health",
				pattern: /^\/api\/health\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CuwnA8J2.js'))
			},
			{
				id: "/api/jobs/[id]",
				pattern: /^\/api\/jobs\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-SCxeY7PG.js'))
			},
			{
				id: "/api/moodle/cursos",
				pattern: /^\/api\/moodle\/cursos\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-C8ee-74s.js'))
			},
			{
				id: "/api/moodle/cursos/[id]/alumnos",
				pattern: /^\/api\/moodle\/cursos\/([^/]+?)\/alumnos\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CEz-35JL.js'))
			},
			{
				id: "/api/moodle/cursos/[id]/alumnos/[alumnoId]/notas",
				pattern: /^\/api\/moodle\/cursos\/([^/]+?)\/alumnos\/([^/]+?)\/notas\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false},{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-D3csdRwV.js'))
			},
			{
				id: "/api/moodle/status",
				pattern: /^\/api\/moodle\/status\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-Brsa4GNl.js'))
			},
			{
				id: "/api/observaciones",
				pattern: /^\/api\/observaciones\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-BBKFvXNV.js'))
			},
			{
				id: "/api/reincorporaciones",
				pattern: /^\/api\/reincorporaciones\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-3Hr68reQ.js'))
			},
			{
				id: "/aula/oral",
				pattern: /^\/aula\/oral\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 21 },
				endpoint: null
			},
			{
				id: "/aula/[cursoId]",
				pattern: /^\/aula\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 22 },
				endpoint: null
			},
			{
				id: "/auth",
				pattern: /^\/auth\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 23 },
				endpoint: null
			},
			{
				id: "/autorizar/[token]",
				pattern: /^\/autorizar\/([^/]+?)\/?$/,
				params: [{"name":"token","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 24 },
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
				page: { layouts: [0,], errors: [1,], leaf: 25 },
				endpoint: null
			},
			{
				id: "/cursos/[id]",
				pattern: /^\/cursos\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 26 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/alumnos/[alumnoId]/notas",
				pattern: /^\/cursos\/([^/]+?)\/alumnos\/([^/]+?)\/notas\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false},{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 27 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/clase",
				pattern: /^\/cursos\/([^/]+?)\/clase\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 28 },
				endpoint: null
			},
			{
				id: "/cursos/[id]/promedio",
				pattern: /^\/cursos\/([^/]+?)\/promedio\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 29 },
				endpoint: null
			},
			{
				id: "/derivar",
				pattern: /^\/derivar\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 30 },
				endpoint: null
			},
			{
				id: "/gabinete",
				pattern: /^\/gabinete\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 31 },
				endpoint: null
			},
			{
				id: "/gabinete/alumno/[alumnoId]",
				pattern: /^\/gabinete\/alumno\/([^/]+?)\/?$/,
				params: [{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 32 },
				endpoint: null
			},
			{
				id: "/gabinete/aula-ciencias",
				pattern: /^\/gabinete\/aula-ciencias\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 33 },
				endpoint: null
			},
			{
				id: "/gabinete/casos",
				pattern: /^\/gabinete\/casos\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 34 },
				endpoint: null
			},
			{
				id: "/gabinete/casos/[id]",
				pattern: /^\/gabinete\/casos\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 35 },
				endpoint: null
			},
			{
				id: "/gabinete/casos/[id]/informe",
				pattern: /^\/gabinete\/casos\/([^/]+?)\/informe\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 36 },
				endpoint: null
			},
			{
				id: "/gabinete/curso/[cursoId]",
				pattern: /^\/gabinete\/curso\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,4,], errors: [1,,], leaf: 37 },
				endpoint: null
			},
			{
				id: "/gabinete/estadisticas",
				pattern: /^\/gabinete\/estadisticas\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 38 },
				endpoint: null
			},
			{
				id: "/gabinete/estadisticas/csv",
				pattern: /^\/gabinete\/estadisticas\/csv\/?$/,
				params: [],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-KXpQJoSC.js'))
			},
			{
				id: "/gabinete/guia",
				pattern: /^\/gabinete\/guia\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 39 },
				endpoint: null
			},
			{
				id: "/gabinete/informe",
				pattern: /^\/gabinete\/informe\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 40 },
				endpoint: null
			},
			{
				id: "/gabinete/por-materia",
				pattern: /^\/gabinete\/por-materia\/?$/,
				params: [],
				page: { layouts: [0,4,], errors: [1,,], leaf: 41 },
				endpoint: null
			},
			{
				id: "/institucional",
				pattern: /^\/institucional\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 42 },
				endpoint: null
			},
			{
				id: "/institucional/efemerides",
				pattern: /^\/institucional\/efemerides\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 43 },
				endpoint: null
			},
			{
				id: "/institucional/efemerides/nueva",
				pattern: /^\/institucional\/efemerides\/nueva\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 44 },
				endpoint: null
			},
			{
				id: "/institucional/efemerides/[id]",
				pattern: /^\/institucional\/efemerides\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,,], leaf: 45 },
				endpoint: null
			},
			{
				id: "/institucional/salidas",
				pattern: /^\/institucional\/salidas\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 46 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/nueva",
				pattern: /^\/institucional\/salidas\/nueva\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,,], leaf: 47 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/[id]",
				pattern: /^\/institucional\/salidas\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,,], leaf: 48 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/[id]/archivo",
				pattern: /^\/institucional\/salidas\/([^/]+?)\/archivo\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,,], leaf: 49 },
				endpoint: null
			},
			{
				id: "/institucional/salidas/[id]/archivo/[aut]",
				pattern: /^\/institucional\/salidas\/([^/]+?)\/archivo\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false},{"name":"aut","optional":false,"rest":false,"chained":false}],
				page: null,
				endpoint: __memo(() => import('./chunks/_server.ts-CadZpQxU.js'))
			},
			{
				id: "/laboratorio/apoyos",
				pattern: /^\/laboratorio\/apoyos\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 50 },
				endpoint: null
			},
			{
				id: "/laboratorio/apoyos/fichas",
				pattern: /^\/laboratorio\/apoyos\/fichas\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 51 },
				endpoint: null
			},
			{
				id: "/laboratorio/apoyos/libro",
				pattern: /^\/laboratorio\/apoyos\/libro\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 52 },
				endpoint: null
			},
			{
				id: "/observaciones/historial",
				pattern: /^\/observaciones\/historial\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 53 },
				endpoint: null
			},
			{
				id: "/observaciones/nueva",
				pattern: /^\/observaciones\/nueva\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 54 },
				endpoint: null
			},
			{
				id: "/pizarra",
				pattern: /^\/pizarra\/?$/,
				params: [],
				page: { layouts: [0,6,], errors: [1,,], leaf: 55 },
				endpoint: null
			},
			{
				id: "/pizarra/[cursoId]",
				pattern: /^\/pizarra\/([^/]+?)\/?$/,
				params: [{"name":"cursoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,6,], errors: [1,,], leaf: 56 },
				endpoint: null
			},
			{
				id: "/preceptor",
				pattern: /^\/preceptor\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 57 },
				endpoint: null
			},
			{
				id: "/preceptor/actas",
				pattern: /^\/preceptor\/actas\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 58 },
				endpoint: null
			},
			{
				id: "/preceptor/actas/nueva",
				pattern: /^\/preceptor\/actas\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 59 },
				endpoint: null
			},
			{
				id: "/preceptor/actas/[id]",
				pattern: /^\/preceptor\/actas\/([^/]+?)\/?$/,
				params: [{"name":"id","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,7,], errors: [1,,], leaf: 60 },
				endpoint: null
			},
			{
				id: "/preceptor/amonestaciones",
				pattern: /^\/preceptor\/amonestaciones\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 61 },
				endpoint: null
			},
			{
				id: "/preceptor/amonestaciones/nueva",
				pattern: /^\/preceptor\/amonestaciones\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 62 },
				endpoint: null
			},
			{
				id: "/preceptor/faltas",
				pattern: /^\/preceptor\/faltas\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 63 },
				endpoint: null
			},
			{
				id: "/preceptor/faltas/nueva",
				pattern: /^\/preceptor\/faltas\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 64 },
				endpoint: null
			},
			{
				id: "/preceptor/familias",
				pattern: /^\/preceptor\/familias\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 65 },
				endpoint: null
			},
			{
				id: "/preceptor/legajo/[alumnoId]",
				pattern: /^\/preceptor\/legajo\/([^/]+?)\/?$/,
				params: [{"name":"alumnoId","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,7,], errors: [1,,], leaf: 66 },
				endpoint: null
			},
			{
				id: "/preceptor/libro",
				pattern: /^\/preceptor\/libro\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 67 },
				endpoint: null
			},
			{
				id: "/preceptor/reincorporaciones",
				pattern: /^\/preceptor\/reincorporaciones\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 68 },
				endpoint: null
			},
			{
				id: "/preceptor/reincorporaciones/nueva",
				pattern: /^\/preceptor\/reincorporaciones\/nueva\/?$/,
				params: [],
				page: { layouts: [0,7,], errors: [1,,], leaf: 69 },
				endpoint: null
			},
			{
				id: "/votar/[token]",
				pattern: /^\/votar\/([^/]+?)\/?$/,
				params: [{"name":"token","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,], errors: [1,], leaf: 70 },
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
