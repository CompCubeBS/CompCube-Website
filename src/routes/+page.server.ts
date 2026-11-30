import { settle } from '$lib/server/load';
import { sampleMatches } from '$lib/server/sample/data';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const [leaderboard, status] = await Promise.all([
		settle(locals.client.rest.getLeaderboard(1, 10)),
		settle(locals.client.rest.getServerStatus())
	]);

	return {
		topPlayers: leaderboard.value?.players ?? [],
		status: status.value,
		// no rest route returns matches yet, sample mode fills the panel with examples
		recentMatches: locals.sample ? sampleMatches() : [],
		apiDown: leaderboard.failed && status.failed
	};
};
