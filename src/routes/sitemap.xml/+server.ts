import { site } from '$lib/config/site';

import type { RequestHandler } from './$types';

const pages = ['/', '/leaderboard', '/pool', '/download', '/privacy', '/terms'];

export const GET: RequestHandler = () => {
	const urls = pages.map((path) => `\t<url><loc>${site.url}${path}</loc></url>`).join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

	return new Response(body, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
};
