import { settle } from '$lib/server/load';
import { sampleMatches } from '$lib/server/sample/data';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const [leaderboard, status, recentMatches] = await Promise.all([
		settle(locals.client.rest.getLeaderboard(1, 10)),
		settle(locals.client.rest.getServerStatus()),
		settle(locals.client.rest.getRecentMatches(5))
	]);

	return {
		topPlayers: leaderboard.value?.players ?? [],
		status: status.value,
		recentMatches: locals.sample ? sampleMatches() : recentMatches.value,
		apiDown: leaderboard.failed && status.failed
	};
};
