import { error } from '@sveltejs/kit';

import { settle } from '$lib/server/load';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const [profile, nearby, recents] = await Promise.all([
		settle(locals.client.rest.getUser(params.platformId)),
		settle(locals.client.rest.getLeaderboardAroundUser(params.platformId)),
		settle(locals.client.rest.getUserRecentMatches(params.platformId, 0, 8))
	]);

	if (profile.failed) {
		error(503, { message: 'api_unavailable' });
	}

	if (!profile.value) {
		error(404, { message: 'player_not_found' });
	}

	return {
		profile: profile.value,
		nearby: nearby.value ?? [],
		recents: recents.value ?? [],
		bgImage: profile.value?.avatarUrl,
	};
};
