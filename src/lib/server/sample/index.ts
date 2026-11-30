import { env } from '$env/dynamic/private';

import type { FetchLike } from '$lib/client';

import { findSamplePlayer, sampleFlairs, sampleQueues, samplePlayers, sampleViewer, setSampleFlairs, toUserProfile } from './data';
import { assignQualified, getQualified, sampleBeatSaverMap, samplePools, sampleSongs } from './maps';

/** SAMPLE_DATA=true swaps the api for made up data, handy for working on the ui */
export function sampleMode(): boolean {
	return ['1', 'true', 'yes', 'on'].includes((env.SAMPLE_DATA ?? '').trim().toLowerCase());
}

function encode(value: object): string {
	return Buffer.from(JSON.stringify(value)).toString('base64url');
}

/** an unsigned token shaped like a beatkhana one, only accepted by the sample api */
export function createSampleToken(): string {
	const claims = {
		username: sampleViewer.profile.username,
		platformId: sampleViewer.profile.platformId,
		avatarUrl: sampleViewer.profile.avatarUrl,
		exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30,
		sample: true
	};

	return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.sample`;
}

function json(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});
}

const notFound = () => new Response(null, { status: 404 });
const ok = () => new Response(null, { status: 200 });
const forbidden = () => new Response(null, { status: 403 });

const viewerPermissions = () => new Set(sampleViewer.profile.flair.flatMap((flair) => flair.permissions));

/** mirrors the server policies, only the logged in sample player has roles */
function allowed(auth: string, permission?: string): boolean {
	if (!auth.endsWith('.sample')) {
		return false;
	}

	return !permission || viewerPermissions().has(permission);
}

function beatSaver(url: URL): Response {
	const match = url.pathname.match(/^\/maps\/(id|hash)\/([^/]+)$/);

	if (!match) {
		return notFound();
	}

	const values = decodeURIComponent(match[2]!).split(',').filter(Boolean);

	if (match[1] === 'hash' && values.length > 1) {
		return json(Object.fromEntries(values.map((hash) => [hash, sampleBeatSaverMap(hash)])));
	}

	return json(sampleBeatSaverMap(values[0] ?? ''));
}

function staff(url: URL, method: string, auth: string): Response | null {
	const path = url.pathname;
	const query = url.searchParams;

	if (path === '/api/queue/qualified') {
		return allowed(auth, 'role:pooler') ? json(getQualified()) : forbidden();
	}

	if (path === '/api/maps/assignPool' && method === 'POST') {
		if (!allowed(auth, 'role:pooler')) return forbidden();

		return assignQualified(query.get('guid') ?? '', Number(query.get('poolNum'))) ? ok() : notFound();
	}

	if ((path === '/api/maps/forceAddByKey' || path === '/api/maps/forceadd') && method === 'POST') {
		if (!allowed(auth, 'role:admin')) return forbidden();

		for (const id of (query.get('poolIds') ?? '').split(',').map(Number).filter(Number.isInteger)) {
			if (!samplePools.has(id)) samplePools.set(id, false);
		}

		return ok();
	}

	if (path === '/api/maps/setPoolActive' && method === 'PATCH') {
		if (!allowed(auth, 'role:admin')) return forbidden();

		const id = Number(query.get('id'));

		if (!samplePools.has(id)) return new Response(null, { status: 400 });

		samplePools.set(id, query.get('active') === 'true');

		return ok();
	}

	if (path === '/api/flairs') {
		return allowed(auth, 'role:admin') ? json(sampleFlairs) : forbidden();
	}

	if (path === '/api/flair/create' && method === 'POST') {
		if (!allowed(auth, 'role:admin')) return forbidden();

		const flair = {
			guid: `sample-flair-${Date.now()}`,
			badgeName: query.get('name') ?? '',
			badgeColor: query.get('color') ?? '#949ba4',
			permissions: (query.get('permissions') ?? '').split(',').filter(Boolean)
		};

		setSampleFlairs([...sampleFlairs, flair]);

		return json(flair);
	}

	if (path === '/api/flair/update' && method === 'PATCH') {
		if (!allowed(auth, 'role:admin')) return forbidden();

		const flair = sampleFlairs.find((entry) => entry.guid === query.get('guid'));

		if (!flair) return notFound();

		if (query.has('name')) flair.badgeName = query.get('name')!;
		if (query.has('color')) flair.badgeColor = query.get('color')!;
		if (query.has('permissions')) flair.permissions = query.get('permissions')!.split(',').filter(Boolean);

		return ok();
	}

	if (path === '/api/flair/delete' && method === 'DELETE') {
		if (!allowed(auth, 'role:admin')) return forbidden();

		const guid = query.get('guid');

		if (!sampleFlairs.some((entry) => entry.guid === guid)) return notFound();

		setSampleFlairs(sampleFlairs.filter((entry) => entry.guid !== guid));

		for (const player of samplePlayers) {
			player.profile.flair = player.profile.flair.filter((entry) => entry.guid !== guid);
		}

		return ok();
	}

	const userMatch = path.match(/^\/api\/user\/id\/([^/]+)\/(ban|flairs)$/);

	if (userMatch && method === 'PATCH') {
		const player = findSamplePlayer(decodeURIComponent(userMatch[1]!));

		if (userMatch[2] === 'ban') {
			if (!allowed(auth, 'role:moderator')) return forbidden();
			if (!player) return notFound();

			player.profile.banned = query.get('banned') !== 'false';

			return ok();
		}

		if (!allowed(auth, 'role:admin')) return forbidden();
		if (!player) return notFound();

		const guids = (query.get('flairGuids') ?? '').split(',').filter(Boolean);
		const chosen = sampleFlairs.filter((flair) => guids.includes(flair.guid));

		// the server refuses unknown flair guids
		if (chosen.length !== guids.length) return notFound();

		player.profile.flair = chosen;

		return ok();
	}

	return null;
}

/** answers the same routes as the c# server, so the real client code runs unchanged */
export const sampleFetch: FetchLike = async (input, init) => {
	const url = new URL(input);
	const path = url.pathname;
	const auth = new Headers(init?.headers).get('authorization') ?? '';
	const method = init?.method ?? 'GET';

	if (url.hostname.includes('beatsaver')) {
		return beatSaver(url);
	}

	const staffResponse = staff(url, method, auth);

	if (staffResponse) {
		return staffResponse;
	}

	if (path === '/api/leaderboard/range/' || path === '/api/leaderboard/range') {
		const start = Math.max(0, Number(url.searchParams.get('start')) || 0);
		const range = Math.min(10, Math.max(0, Number(url.searchParams.get('range')) || 0));

		return json(samplePlayers.slice(start, start + range).map(toUserProfile));
	}

	let match = path.match(/^\/api\/leaderboard\/aroundUser\/([^/]+)$/);

	if (match) {
		const index = samplePlayers.findIndex((player) => player.profile.platformId === decodeURIComponent(match![1]!));

		if (index < 0) {
			return notFound();
		}

		// same window the server uses, five above and up to ten rows
		const start = Math.max(0, index - 5);

		return json(samplePlayers.slice(start, start + 10).map(toUserProfile));
	}

	if (path === '/api/user/@me') {
		return auth.endsWith('.sample') ? json(sampleViewer.profile) : new Response(null, { status: 401 });
	}

	match = path.match(/^\/api\/user\/id\/([^/]+)$/);

	if (match) {
		const player = findSamplePlayer(decodeURIComponent(match[1]!));

		return player ? json(player.profile) : notFound();
	}

	switch (path) {
		case '/api/server/status':
			// the real server sends this as a json string, keep that quirk
			return json(JSON.stringify({ allowedModVersions: ['0.3.1', '0.3.2'], state: 0 }));

		case '/api/queues':
			return json(sampleQueues);

		case '/api/contributors': {
			const permission = url.searchParams.get('permissionFilter') ?? '';

			return json(
				samplePlayers
					.filter((player) => player.profile.flair.some((flair) => flair.permissions.includes(permission)))
					.map((player) => player.profile)
			);
		}

		case '/api/maps/hashes':
			return json(sampleSongs.map((song) => song.hash));

		case '/api/maps/playlist':
			return json(
				JSON.stringify({
					playlistTitle: 'CompCube Maps',
					playlistAuthor: 'CompCube Team',
					songs: sampleSongs.map((song) => ({
						hash: song.hash,
						difficulties: song.charts.map((chart) => ({ characteristic: 'Standard', name: chart.difficulty }))
					}))
				})
			);

		case '/oauth/refresh':
			return json({ access_token: createSampleToken(), token_type: 'Bearer', expires_in: 2_592_000, refresh_token: 'sample', scope: 'compcube' });
	}

	return notFound();
};
