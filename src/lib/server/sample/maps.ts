// made up maps for sample mode, shaped like beatsaver and the compcube server

import {
	DIFFICULTY_NAMES,
	MAP_CATEGORY_NAMES,
	Difficulty,
	MapCategory,
	type BeatSaverMap,
	type BeatmapDataFull,
	type DifficultyName,
	type MapCategoryName
} from '$lib/client';
import type { PoolMap } from '$lib/types';

function random(seed: number): () => number {
	let state = seed >>> 0;

	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const words = ['Glass', 'Static', 'Orbit', 'Paper', 'Neon', 'Signal', 'Hollow', 'Ember', 'Vector', 'Silent', 'Copper', 'Velvet', 'Prism', 'Drift', 'Lantern', 'Cinder', 'Tidal', 'Feather', 'Arcade', 'Midnight'];
const nouns = ['Garden', 'Engine', 'Theory', 'Skyline', 'Pulse', 'Reverie', 'Machine', 'Horizon', 'Circuit', 'Mirror', 'Season', 'Heartbeat', 'Satellite', 'Avenue', 'Fracture'];
const artists = ['Kaleo Rays', 'Mint Static', 'Ostra', 'The Paper Lights', 'Juno Vale', 'Halcyon Drive', 'Ferro', 'Lumi & Ash', 'North Coast', 'Velour'];
const mappers = ['quillmaps', 'NovaNotes', 'tidecutter', 'rookwork', 'ashenline', 'Kitefall', 'cobaltgrid', 'sable'];

const hex = (rand: () => number, length: number) => Array.from({ length }, () => Math.floor(rand() * 16).toString(16)).join('');

export interface SampleSong {
	key: string;
	hash: string;
	title: string;
	artist: string;
	mapper: string;
	bpm: number;
	seconds: number;
	upvotes: number;
	downvotes: number;
	charts: { difficulty: DifficultyName; category: MapCategoryName; nps: number; njs: number; notes: number; maxScore: number }[];
}

function buildSongs(count: number, seed: number): SampleSong[] {
	const rand = random(seed);

	return Array.from({ length: count }, () => {
		const seconds = Math.round(110 + rand() * 180);
		const bpm = Math.round(120 + rand() * 120);

		// one or two difficulties of each song are pooled
		const top = 3 + Math.floor(rand() * 2);
		const diffs = rand() < 0.3 ? [DIFFICULTY_NAMES[top - 1]!, DIFFICULTY_NAMES[top]!] : [DIFFICULTY_NAMES[top]!];

		return {
			key: hex(rand, 5),
			hash: hex(rand, 40),
			title: `${words[Math.floor(rand() * words.length)]} ${nouns[Math.floor(rand() * nouns.length)]}`,
			artist: artists[Math.floor(rand() * artists.length)]!,
			mapper: mappers[Math.floor(rand() * mappers.length)]!,
			bpm,
			seconds,
			upvotes: Math.floor(40 + rand() * 2400),
			downvotes: Math.floor(rand() * 90),
			charts: diffs.map((difficulty, index) => {
				const nps = Number((3 + rand() * 6 - index * 1.2).toFixed(2));
				const notes = Math.round(nps * seconds);

				return {
					difficulty,
					category: MAP_CATEGORY_NAMES[Math.floor(rand() * MAP_CATEGORY_NAMES.length)]!,
					nps,
					njs: Math.round(16 + rand() * 6),
					notes,
					// close to the real formula for a full combo
					maxScore: Math.max(0, notes * 920 - 7245)
				};
			})
		};
	});
}

export const sampleSongs = buildSongs(36, 4242);

// maps accepted by poolers but not in any pool yet
const qualifiedSongs = buildSongs(7, 777);

export function samplePoolMaps(): PoolMap[] {
	return sampleSongs.flatMap((song) =>
		song.charts.map((chart) => ({
			id: `${song.hash}-${chart.difficulty}`,
			hash: song.hash,
			key: song.key,
			title: song.title,
			subTitle: '',
			artist: song.artist,
			mapper: song.mapper,
			coverUrl: `/sample/cover/${song.key}`,
			bpm: song.bpm,
			difficulty: chart.difficulty,
			category: chart.category,
			seconds: song.seconds,
			nps: chart.nps,
			njs: chart.njs,
			notes: chart.notes,
			upvotes: song.upvotes,
			downvotes: song.downvotes
		}))
	);
}

export function findSampleSong(keyOrHash: string): SampleSong | undefined {
	const value = keyOrHash.toLowerCase();

	return [...sampleSongs, ...qualifiedSongs].find((song) => song.key === value || song.hash === value);
}

/** any key gets a stable made up map so the staff tools can be tried */
export function sampleBeatSaverMap(keyOrHash: string): BeatSaverMap {
	const value = keyOrHash.toLowerCase();
	const known = findSampleSong(value);
	const seed = [...value].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
	const song = known ?? buildSongs(1, seed)[0]!;
	const key = known ? song.key : value.length <= 8 ? value : song.key;
	const hash = known ? song.hash : value.length === 40 ? value : song.hash;

	// offer the full ladder of difficulties like most real maps do
	const diffs = DIFFICULTY_NAMES.slice(2).map((difficulty, index) => {
		const chart = song.charts.find((entry) => entry.difficulty === difficulty);
		const nps = chart?.nps ?? Number((2.5 + index * 1.6).toFixed(2));
		const notes = chart?.notes ?? Math.round(nps * song.seconds);

		return {
			characteristic: 'Standard',
			difficulty,
			seconds: song.seconds,
			maxScore: chart?.maxScore ?? Math.max(0, notes * 920 - 7245),
			notes,
			nps,
			njs: chart?.njs ?? 14 + index * 3,
			bombs: 0,
			obstacles: 0
		};
	});

	return {
		id: key,
		name: `${song.artist} - ${song.title}`,
		description: '',
		uploader: { id: 1, name: song.mapper },
		metadata: {
			bpm: song.bpm,
			duration: song.seconds,
			songName: song.title,
			songSubName: '',
			songAuthorName: song.artist,
			levelAuthorName: song.mapper
		},
		stats: { upvotes: song.upvotes, downvotes: song.downvotes, score: 0.9 },
		uploaded: new Date(Date.now() - 90 * 86_400_000).toISOString(),
		versions: [
			{
				hash,
				key,
				state: 'Published',
				coverURL: `/sample/cover/${key}`,
				previewURL: '',
				downloadURL: '',
				diffs
			}
		]
	};
}

// mutable state so the staff panels can be clicked through

let qualified: BeatmapDataFull[] = qualifiedSongs.map((song, index) => {
	const chart = song.charts[0]!;

	return {
		guid: `sample-map-${index}`,
		hash: song.hash,
		difficulty: Difficulty[chart.difficulty],
		category: MapCategory[chart.category],
		maxScore: chart.maxScore,
		timeSeconds: song.seconds,
		songTitle: song.title,
		songArtist: song.artist,
		mapper: song.mapper,
		coverUrl: `/sample/cover/${song.key}`
	};
});

export const samplePools = new Map<number, boolean>([
	[1, true],
	[2, false]
]);

export function getQualified(): BeatmapDataFull[] {
	return qualified;
}

export function assignQualified(guid: string, pool: number): boolean {
	const found = qualified.some((map) => map.guid === guid);

	qualified = qualified.filter((map) => map.guid !== guid);

	if (found && !samplePools.has(pool)) {
		samplePools.set(pool, false);
	}

	return found;
}
