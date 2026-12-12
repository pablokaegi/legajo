import { json } from '@sveltejs/kit';
import { version } from '$app/environment';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  return json({
    status: 'ok',
    version,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  }, { headers: { 'cache-control': 'no-store' } });
};
