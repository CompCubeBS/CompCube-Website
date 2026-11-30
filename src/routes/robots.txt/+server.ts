import { site } from '$lib/config/site';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	const body = ['User-agent: *', 'Allow: /', 'Disallow: /auth/', `Sitemap: ${site.url}/sitemap.xml`, ''].join('\n');

	return new Response(body, {
		headers: { 'content-type': 'text/plain; charset=utf-8' }
	});
};
