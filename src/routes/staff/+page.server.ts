import { redirect } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

// /staff opens the first section the viewer may use
export const load: PageServerLoad = async ({ parent }) => {
	const { sections } = await parent();

	redirect(303, `/staff/${sections[0]}`);
};
