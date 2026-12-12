import { json } from '@sveltejs/kit';

//#region \0virtual:__sveltekit/environment
var version = "1797095330999";

//#region src/routes/api/health/+server.ts
var GET = () => {
	return json({
		status: "ok",
		version,
		uptimeSeconds: Math.floor(process.uptime()),
		timestamp: (/* @__PURE__ */ new Date()).toISOString()
	}, { headers: { "cache-control": "no-store" } });
};

export { GET };
//# sourceMappingURL=_server.ts-CM7_Rw2e.js.map
