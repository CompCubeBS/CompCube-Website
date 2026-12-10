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
/** offloaded this functionality to backend */
export async function searchPlayers(client: CompCubeClient, key: string, query: string, limit: number): Promise<SearchResult[]> {
	if (!query) {
		return [];
	}

	return (await client.rest.searchPlayers(query, limit)).map((i): SearchResult => ({
		username: i.username,
		platformId: i.platformId,
		avatarUrl: i.avatarUrl,
		mmr: i.competetiveData.findLast(_ => true)?.elo ?? null,
		rank: i.competetiveData.findLast(_ => true)?.rank ?? null,
	}));
}
