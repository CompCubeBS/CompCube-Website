import { beatSaverVersion, standardDifficulties, type CompCubeClient } from '$lib/client';
import type { PoolMap } from '$lib/types';

export type { PoolMap };

const TTL_MS = 5 * 60_000;

const cache = new Map<string, { maps: PoolMap[]; builtAt: number }>();

async function build(client: CompCubeClient): Promise<PoolMap[]> {
	const playlist = await client.rest.getPlaylist();
	const songs = playlist.songs ?? [];

	// beatsaver fills in names, covers and stats, the playlist only has hashes
	const details = await client.beatsaver.getMapsByHashes(songs.map((song) => song.hash)).catch(() => new Map());

	return songs.flatMap((song) => {
		const hash = song.hash.toLowerCase();
		const map = details.get(hash);
		const version = map ? beatSaverVersion(map, hash) : undefined;
		const diffs = standardDifficulties(version);

		return song.difficulties.map((entry) => {
			const diff = diffs.find((candidate) => candidate.difficulty === entry.name);

			return {
				id: `${hash}-${entry.name}`,
				hash,
				key: map?.id ?? null,
				title: map?.metadata.songName || map?.name || hash.slice(0, 10),
				subTitle: map?.metadata.songSubName ?? '',
				artist: map?.metadata.songAuthorName ?? '',
				mapper: map?.metadata.levelAuthorName ?? '',
				coverUrl: version?.coverURL ?? null,
				bpm: map?.metadata.bpm ?? null,
				difficulty: entry.name,
				category: null,
				seconds: diff?.seconds ?? map?.metadata.duration ?? null,
				nps: diff?.nps ?? null,
				njs: diff?.njs ?? null,
				notes: diff?.notes ?? null,
				upvotes: map?.stats.upvotes ?? null,
				downvotes: map?.stats.downvotes ?? null
			} satisfies PoolMap;
		});
	});
}

/** every chart in the active pools, cached for five minutes */
export async function getPoolMaps(client: CompCubeClient, key: string, source?: () => Promise<PoolMap[]>): Promise<PoolMap[]> {
	const cached = cache.get(key);

	if (cached && Date.now() - cached.builtAt < TTL_MS) {
		return cached.maps;
	}

	const maps = await (source ? source() : build(client));

	cache.set(key, { maps, builtAt: Date.now() });

	return maps;
}
