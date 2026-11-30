import { error } from '@sveltejs/kit';

import type { RequestHandler } from './$types';

// serves the api playlist as a .bplist file so it opens straight in mod assistants
export const GET: RequestHandler = async ({ locals }) => {
	try {
		const playlist = await locals.client.rest.getPlaylist();

		return new Response(JSON.stringify(playlist, null, 2), {
			headers: {
				'content-type': 'application/json; charset=utf-8',
				'content-disposition': 'attachment; filename="CompCube.bplist"',
				'cache-control': 'public, max-age=300'
			}
		});
	} catch {
		error(503, { message: 'api_unavailable' });
	}
};
