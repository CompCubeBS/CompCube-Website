import { settle } from '$lib/server/load';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const status = await settle(locals.client.rest.getServerStatus());

	return {
		status: status.value,
		modVersions: status.value?.allowedModVersions ?? []
	};
};
