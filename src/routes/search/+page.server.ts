import { searchPlayers } from '$lib/server/players';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const query = (url.searchParams.get('q') ?? '').trim().slice(0, 64);

	return {
		query,
		results: query ? await searchPlayers(locals.client, locals.sample ? 'sample' : 'live', query, 50) : []
	};
};
