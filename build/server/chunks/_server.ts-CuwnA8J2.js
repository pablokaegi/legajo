import { json } from '@sveltejs/kit';

//#region \0virtual:__sveltekit/environment
var version = "1797104808275";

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
//# sourceMappingURL=_server.ts-CuwnA8J2.js.map
