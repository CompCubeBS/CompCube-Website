import { json } from '@sveltejs/kit';

import { searchPlayers } from '$lib/server/players';

import type { RequestHandler } from './$types';

// feeds the live results under the navbar search
export const GET: RequestHandler = async ({ url, locals }) => {
	const query = (url.searchParams.get('q') ?? '').slice(0, 64);
	const results = await searchPlayers(locals.client, locals.sample ? 'sample' : 'live', query, 8);

	return json(results, {
		headers: { 'cache-control': 'private, max-age=30' }
	});
};
