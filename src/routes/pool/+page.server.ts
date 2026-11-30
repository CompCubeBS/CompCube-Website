import { getPoolMaps } from '$lib/server/pool';
import { samplePoolMaps } from '$lib/server/sample/maps';
import { settle } from '$lib/server/load';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	// sample mode uses its own maps so the category filter has something to show
	const maps = await settle(
		locals.sample
			? getPoolMaps(locals.client, 'sample', async () => samplePoolMaps())
			: getPoolMaps(locals.client, 'live')
	);

	return {
		maps: maps.value ?? [],
		apiDown: maps.failed
	};
};
