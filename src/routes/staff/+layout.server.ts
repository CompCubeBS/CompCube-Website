import { error, redirect } from '@sveltejs/kit';

import { canOpen, sectionRoles, type StaffSection } from '$lib/server/staff';

import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ parent, url }) => {
	const { viewer } = await parent();

	if (!viewer) {
		redirect(303, `/auth/login?returnTo=${encodeURIComponent(url.pathname)}`);
	}

	const sections = (Object.keys(sectionRoles) as StaffSection[]).filter((section) => canOpen(viewer, section));

	if (!sections.length) {
		error(403, { message: 'staff_only' });
	}

	return { sections };
};
