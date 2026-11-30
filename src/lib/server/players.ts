import { LEADERBOARD_CHUNK, type CompCubeClient, type UserProfile } from '$lib/client';

// the api has no search or count endpoint, so the website keeps a short lived copy
// of the season leaderboard and answers name searches and page counts from it

const TTL_MS = 60_000;
const PARALLEL = 10;
const MAX_PLAYERS = 10_000;

interface Index {
	players: UserProfile[];
	builtAt: number;
}

const indexes = new Map<string, Index>();
const building = new Map<string, Promise<Index>>();

async function build(client: CompCubeClient): Promise<Index> {
	const players: UserProfile[] = [];
	let start = 0;

	while (start < MAX_PLAYERS) {
		const batch = await Promise.all(
			Array.from({ length: PARALLEL }, (_, i) => client.rest.getLeaderboardRange(start + i * LEADERBOARD_CHUNK, LEADERBOARD_CHUNK))
		);

		let done = false;

		for (const chunk of batch) {
			players.push(...chunk);

			if (chunk.length < LEADERBOARD_CHUNK) {
				done = true;
				break;
			}
		}

		if (done) {
			break;
		}

		start += PARALLEL * LEADERBOARD_CHUNK;
	}

	return { players, builtAt: Date.now() };
}

/** every ranked player this season, cached for a minute. key separates sample data from the real api */
export async function getPlayerIndex(client: CompCubeClient, key: string): Promise<UserProfile[]> {
	const cached = indexes.get(key);

	if (cached && Date.now() - cached.builtAt < TTL_MS) {
		return cached.players;
	}

	let pending = building.get(key);

	if (!pending) {
		pending = build(client).finally(() => building.delete(key));
		building.set(key, pending);
	}

	try {
		const index = await pending;

		indexes.set(key, index);

		return index.players;
	} catch (error) {
		// an old copy is better than nothing while the api hiccups
		if (cached) {
			return cached.players;
		}

		throw error;
	}
}

export interface SearchResult {
	platformId: string;
	username: string;
	avatarUrl: string;
	rank: number | null;
	mmr: number | null;
}

function toResult(player: UserProfile): SearchResult {
	return {
		platformId: player.platformId,
		username: player.userName,
		avatarUrl: player.avatarUrl,
		rank: player.competitiveStats.rank,
		mmr: player.competitiveStats.elo
	};
}

/** finds players by name or exact platform id, best matches first */
export async function searchPlayers(client: CompCubeClient, key: string, query: string, limit: number): Promise<SearchResult[]> {
	const q = query.trim().toLowerCase();

	if (!q) {
		return [];
	}

	const players = await getPlayerIndex(client, key).catch(() => [] as UserProfile[]);

	const scored = players
		.map((player) => {
			const name = player.userName.toLowerCase();

			let score = -1;

			if (player.platformId === q) score = 0;
			else if (name === q) score = 1;
			else if (name.startsWith(q)) score = 2;
			else if (name.includes(q)) score = 3;

			return { player, score };
		})
		.filter((entry) => entry.score >= 0)
		.sort((a, b) => a.score - b.score || a.player.competitiveStats.rank - b.player.competitiveStats.rank)
		.slice(0, limit)
		.map((entry) => toResult(entry.player));

	// ids of players without a ranked season are not in the index, ask the api directly
	if (/^\d{5,}$/.test(q) && !scored.some((result) => result.platformId === q)) {
		const user = await client.rest.getUser(q).catch(() => null);

		if (user) {
			const current = [...user.competetiveData].sort((a, b) => b.season - a.season)[0];

			scored.unshift({
				platformId: user.platformId,
				username: user.username,
				avatarUrl: user.avatarUrl,
				rank: current?.totalGames ? current.rank : null,
				mmr: current?.elo ?? null
			});
		}
	}

	return scored.slice(0, limit);
}
