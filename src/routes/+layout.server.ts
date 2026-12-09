import { getStaffRoles } from '$lib/server/roles';
import { readClaims } from '$lib/utils/jwt';
import type { Viewer } from '$lib/types';

import type { LayoutServerLoad } from './$types';
import {hasStagingPermission} from "$lib/utils/staging";

async function loadViewer(locals: App.Locals): Promise<Viewer | null> {
	if (!locals.token) {
		return null;
	}

	try {
		const me = await locals.client.rest.getSelf();
		const roles = await getStaffRoles(locals.client, locals.sample ? 'sample' : 'live', me.platformId, me.flair, me.permissions);

		return {
			username: me.username,
			avatarUrl: me.avatarUrl,
			platformId: me.platformId,
			registered: true,
			roles
		};
	} catch {
		// signed in with beatkhana but the api does not know the player yet, or is down
		const claims = readClaims(locals.token);

		if (!claims) {
			return null;
		}

		return {
			username: claims.global_name || claims.username || 'Player',
			avatarUrl: claims.avatarUrl || null,
			platformId: claims.platformId || null,
			registered: false,
			roles: []
		};
	}
}

// the api has no season endpoint, the top leaderboard row carries the current season number
async function loadSeason(locals: App.Locals): Promise<number | null> {
	try {
		const [top] = await locals.client.rest.getLeaderboardRange(0, 1);

		return top?.competitiveStats.season ?? null;
	} catch {
		return null;
	}
}

export const load: LayoutServerLoad = async ({ locals }) => {
	const [viewer, season] = await Promise.all([loadViewer(locals), loadSeason(locals)]);

	return {
		locale: locals.locale,
		sample: locals.sample,
		season,
		viewer,
		canViewStagingContent: hasStagingPermission(viewer)
	};
};
