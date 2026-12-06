// made up players for trying the site without the api, nothing here is real

import type {CompetitiveInfo, Flair, Match, Queue, UserProfile, UserProfileFull} from '$lib/client';
import {samplePoolMaps} from "$lib/server/sample/maps";

export const SAMPLE_SEASON = 1;

// small seeded generator so every restart shows the same players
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

const first = ['neon', 'kite', 'volt', 'mira', 'ashen', 'pixel', 'rook', 'lumen', 'sable', 'orbit', 'fern', 'quill', 'drift', 'ember', 'nova', 'tide', 'cobalt', 'juniper', 'static', 'vesper', 'hollow', 'zephyr', 'basil', 'crane'];
const second = ['fox', 'beats', 'saber', 'cube', 'wave', 'hands', 'swing', 'arc', 'note', 'flow', 'line', 'spin', 'dash', 'rush', 'grid', 'tap'];

const flairs: Record<string, Flair> = {
	dev: { guid: 'sample-flair-dev', badgeName: 'Developer', badgeColor: '#5468d4', permissions: ['role:dev'] },
	pooler: { guid: 'sample-flair-pooler', badgeName: 'Pooler', badgeColor: '#4fae7b', permissions: ['role:pooler'] },
	mod: { guid: 'sample-flair-mod', badgeName: 'Moderator', badgeColor: '#d4a447', permissions: ['role:moderator'] },
	supporter: { guid: 'sample-flair-supporter', badgeName: 'Supporter', badgeColor: '#d35656', permissions: [] },
	admin: { guid: 'sample-flair-admin', badgeName: 'Admin', badgeColor: '#9a6fd6', permissions: ['role:admin', 'role:pooler', 'role:moderator'] }
};

// flairs can be created and edited from the staff panel, so this list changes at runtime
export let sampleFlairs: Flair[] = Object.values(flairs);

export function setSampleFlairs(next: Flair[]) {
	sampleFlairs = next;
}

export interface SamplePlayer {
	profile: UserProfileFull;
	current: CompetitiveInfo;
}

function buildPlayers(count: number): SamplePlayer[] {
	const rand = random(1337);
	const now = Date.now();
	const day = 86_400_000;
	const used = new Set<string>();

	const players = Array.from({ length: count }, (_, index) => {
		let name = '';

		do {
			const a = first[Math.floor(rand() * first.length)]!;
			const b = second[Math.floor(rand() * second.length)]!;
			const style = rand();

			name = style < 0.35 ? `${a}${b}` : style < 0.7 ? `${a[0]!.toUpperCase()}${a.slice(1)}${b[0]!.toUpperCase()}${b.slice(1)}` : `${a}_${Math.floor(rand() * 99)}`;
		} while (used.has(name));

		used.add(name);

		// half steam ids, half meta pc ids
		const platformId = rand() < 0.55 ? String(76561198000000000n + BigInt(Math.floor(rand() * 900_000_000))) : String(3_000_000_000_000_000 + Math.floor(rand() * 900_000_000_000));

		const skill = Math.pow(rand(), 1.8);
		const elo = Math.round(600 + skill * 5200 + (rand() - 0.5) * 300);
		const totalGames = Math.floor(4 + rand() * 120);
		const wins = Math.min(totalGames, Math.max(0, Math.round(totalGames * (0.25 + skill * 0.55 + (rand() - 0.5) * 0.15))));
		const highestWinstreak = Math.max(1, Math.floor(rand() * 4 + skill * 10));

		const playerFlairs: Flair[] = [];

		if (index === 3) playerFlairs.push(flairs.dev!);
		if (index === 11 || index === 40) playerFlairs.push(flairs.pooler!);
		if (index === 25) playerFlairs.push(flairs.mod!);
		if (rand() < 0.06) playerFlairs.push(flairs.supporter!);

		const current: CompetitiveInfo = {
			season: SAMPLE_SEASON,
			elo,
			rank: 0,
			wins,
			totalGames,
			winstreak: Math.floor(rand() * Math.min(highestWinstreak, 5)),
			highestWinstreak
		};

		const competetiveData: CompetitiveInfo[] = [current];

		if (rand() < 0.6) {
			const pastGames = Math.floor(10 + rand() * 80);

			competetiveData.push({
				season: SAMPLE_SEASON - 1,
				elo: Math.max(0, Math.round(elo - 400 + rand() * 600)),
				rank: 0,
				wins: Math.floor(pastGames * (0.3 + rand() * 0.4)),
				totalGames: pastGames,
				winstreak: 0,
				highestWinstreak: Math.floor(1 + rand() * 8)
			});
		}

		const joined = now - (40 + rand() * 200) * day;

		const profile: UserProfileFull = {
			username: name,
			platformId,
			beatKhanaId: rand() < 0.7 ? `00000000-0000-4000-8000-${String(index).padStart(12, '0')}` : null,
			avatarUrl: `/sample/avatar/${platformId}`,
			flair: playerFlairs,
			permissions: [],
			banned: index === 57 || index === 102,
			competetiveData,
			lastPlayed: rand() < 0.95 ? new Date(now - rand() * 30 * day).toISOString() : null,
			lastUpdated: new Date(now - rand() * 5 * day).toISOString(),
			joinDate: new Date(joined).toISOString()
		};

		return { profile, current };
	});

	// ranks are computed per season like the server does, by mmr
	for (const season of [SAMPLE_SEASON, SAMPLE_SEASON - 1]) {
		const entries = players
			.map((player) => player.profile.competetiveData.find((data) => data.season === season))
			.filter((data): data is CompetitiveInfo => Boolean(data))
			.sort((a, b) => b.elo - a.elo);

		entries.forEach((entry, index) => {
			entry.rank = index + 1;
		});
	}

	return players.sort((a, b) => b.current.elo - a.current.elo);
}

export const samplePlayers = buildPlayers(140);

export function toUserProfile(player: SamplePlayer): UserProfile {
	return {
		guid: `sample-${player.profile.platformId}`,
		userName: player.profile.username,
		platformId: player.profile.platformId,
		avatarUrl: player.profile.avatarUrl,
		banned: player.profile.banned,
		flairs: player.profile.flair,
		competitiveStats: player.current
	};
}

export function findSamplePlayer(platformId: string): SamplePlayer | undefined {
	return samplePlayers.find((player) => player.profile.platformId === platformId);
}

// the player you become when logging in while sample data is on, with every staff role
export const sampleViewer = samplePlayers[17]!;

sampleViewer.profile.flair = [...sampleViewer.profile.flair, flairs.admin!];

/** example finished matches for the home page */
export function sampleMatches(count = 8): Match[] {
	const rand = random(99);
	const now = Date.now();

	return Array.from({ length: count }, (_, index) => {
		// matchmaking pairs players of similar rating, so pick someone a few ranks away
		const first = Math.floor(rand() * 60);
		const a = samplePlayers[first]!;
		const b = samplePlayers[first + 1 + Math.floor(rand() * 4)]!;

		// the higher rated player wins most of the time, upsets pay more
		const favourite = a.current.elo >= b.current.elo ? a : b;
		const underdog = favourite === a ? b : a;
		const upset = rand() < 0.3;
		const winner = upset ? underdog : favourite;
		const loser = upset ? favourite : underdog;
		const expected = 1 / (1 + Math.pow(10, (winner.current.elo - loser.current.elo) / 400));

		return {
			guid: rand.toString(),
			redUserProfile: winner.profile,
			blueUserProfile: loser.profile,
			unfinished: false,
			eloTransfer: expected,
			startTime: new Date(now - (index * 37 + rand() * 30) * 60_000).toISOString(),
			rounds: [{
				roundNumber: 1,
				isRedPick: true,
				isReplay: false,
				redScore: {
					points: 10000,
					relativeScore: .96,
					proMode: false,
					misses: 1,
					fullCombo: false
				},
				blueScore: {
					points: 15000,
					relativeScore: .97,
					proMode: true,
					misses: 0,
					fullCombo: true
				},
				redHealthPostRound: 1,
				blueHealthPostRound: 1,
				beatmap: {
					category: 5,
					songTitle: "Loansharks",
					songArtist: "underscores",
					mapper: "Voltage0",
					coverUrl: "https://cfcdn.beatsaver.com/705a83fa7e0e9b64ab58aa384a333fc6acbb31ea.jpg",
					guid: "0",
					hash: "705a83fa7e0e9b64ab58aa384a333fc6acbb31ea",
					difficulty: 4,
					maxScore: 887915,
					timeSeconds: 188
				},
				damageMultiplier: 1
			},
			]
		};
	});
}

export const sampleQueues: Queue[] = [
	{ guid: 'sample-queue-competitive', slug: 'standard_competitive_1v1', name: 'Standard Competitive 1v1', poolGuid: 'sample-pool', competitive: true, enabled: true },
	{ guid: 'sample-queue-casual', slug: 'standard_casual_1v1', name: 'Standard Casual 1v1', poolGuid: 'sample-pool', competitive: false, enabled: false }
];
