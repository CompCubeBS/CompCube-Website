import {
	DIFFICULTY_NAMES,
	MAP_CATEGORY_NAMES,
	beatSaverVersion,
	standardDifficulties,
	type DifficultyName,
	type MapCategoryName
} from '$lib/client';
import { invalid, parseIds, requireSection, runAction } from '$lib/server/staff';

import type { Actions, PageServerLoad } from './$types';

const HASH = /^[0-9a-f]{40}$/i;
const KEY = /^[0-9a-z]{1,8}$/i;

export const load: PageServerLoad = async ({ parent, locals, url }) => {
	const { viewer } = await parent();

	requireSection(viewer, 'maps', url.pathname);

	const lookup = (url.searchParams.get('lookup') ?? '').trim();

	if (!lookup) {
		return { lookup, preview: null, lookupFailed: false };
	}

	const byHash = HASH.test(lookup);

	if (!byHash && !KEY.test(lookup)) {
		return { lookup, preview: null, lookupFailed: true };
	}

	const map = await (byHash ? locals.client.beatsaver.getMapByHash(lookup) : locals.client.beatsaver.getMapByKey(lookup)).catch(() => null);

	if (!map) {
		return { lookup, preview: null, lookupFailed: true };
	}

	const version = beatSaverVersion(map, byHash ? lookup : undefined);

	return {
		lookup,
		lookupFailed: false,
		preview: {
			// a key lookup lets the server fetch beatsaver itself, a hash lookup sends the numbers along
			mode: byHash ? ('hash' as const) : ('key' as const),
			key: map.id,
			hash: version?.hash ?? lookup,
			title: map.metadata.songName || map.name,
			artist: map.metadata.songAuthorName,
			mapper: map.metadata.levelAuthorName,
			coverUrl: version?.coverURL ?? null,
			bpm: map.metadata.bpm,
			difficulties: standardDifficulties(version).map((diff) => ({
				difficulty: diff.difficulty,
				seconds: Math.ceil(diff.seconds),
				maxScore: diff.maxScore,
				nps: diff.nps
			}))
		}
	};
};

function readMapFields(form: FormData) {
	const difficulty = String(form.get('difficulty') ?? '') as DifficultyName;
	const category = String(form.get('category') ?? '') as MapCategoryName;
	const poolIds = parseIds(form.get('poolIds'));

	if (!DIFFICULTY_NAMES.includes(difficulty) || !MAP_CATEGORY_NAMES.includes(category) || !poolIds) {
		return null;
	}

	return { difficulty, category, poolIds, title: String(form.get('title') ?? '') };
}

export const actions: Actions = {
	addByKey: async ({ request, locals }) => {
		const form = await request.formData();
		const key = String(form.get('key') ?? '').trim();
		const fields = readMapFields(form);

		if (!KEY.test(key) || !fields) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.forceAddMapByKey(key, fields.difficulty, fields.category, fields.poolIds);

			return { ok: true, message: 'mapAdded', params: { title: fields.title, pools: fields.poolIds.join(', ') } };
		});
	},

	addByHash: async ({ request, locals }) => {
		const form = await request.formData();
		const hash = String(form.get('hash') ?? '').trim();
		const maxScore = Number(form.get('maxScore'));
		const durationSeconds = Number(form.get('durationSeconds'));
		const fields = readMapFields(form);

		if (!HASH.test(hash) || !fields || !Number.isInteger(maxScore) || maxScore <= 0 || !Number.isInteger(durationSeconds) || durationSeconds <= 0) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.forceAddMap({
				hash,
				difficulty: fields.difficulty,
				category: fields.category,
				maxScore,
				durationSeconds,
				poolIds: fields.poolIds
			});

			return { ok: true, message: 'mapAdded', params: { title: fields.title, pools: fields.poolIds.join(', ') } };
		});
	},

	setPool: async ({ request, locals }) => {
		const form = await request.formData();
		const id = Number(form.get('poolId'));
		const active = form.get('active') === 'true';

		if (!Number.isInteger(id) || id < 0) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.setPoolActive(id, active);

			return { ok: true, message: active ? 'poolActivated' : 'poolDeactivated', params: { pool: id } };
		}, { 400: 'poolMissing' });
	}
};
