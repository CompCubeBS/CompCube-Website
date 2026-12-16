import { difficultyName, mapCategoryName } from '$lib/client';
import { requireSection, runAction, invalid } from '$lib/server/staff';

import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, locals, url }) => {
	const { viewer } = await parent();

	requireSection(viewer, 'pooling', url.pathname);

	// maps accepted through pooling that are not in any pool yet
	const qualified = await locals.client.rest.getQualifiedMaps().catch(() => null);

	return {
		qualified: (qualified ?? []).map((map) => ({
			guid: map.guid,
			hash: map.hash,
			title: map.songTitle ?? map.hash.slice(0, 10),
			artist: map.songArtist ?? '',
			mapper: map.mapper ?? '',
			coverUrl: map.coverUrl,
			difficulty: difficultyName(map.difficulty),
			category: mapCategoryName(map.category),
			seconds: map.timeSeconds,
			maxScore: map.maxScore
		})),
		failed: qualified === null
	};
};

export const actions: Actions = {
	assign: async ({ request, locals }) => {
		const form = await request.formData();
		const guid = String(form.get('guid') ?? '');
		const title = String(form.get('title') ?? '');
		const pool = Number(form.get('pool'));

		if (!guid || !Number.isInteger(pool) || pool < 0) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.assignPool(guid, pool);

			return { ok: true, message: 'assigned', params: { title, pool } };
		});
	},

	discard: async ({ request, locals }) => {
		const form = await request.formData();

		const guid = String(form.get('guid') ?? '');
		const title = String(form.get('title') ?? '');

		if (!guid)
			return invalid();

		return runAction(async () => {
			await locals.client.rest.deleteMapFromPools(guid);

			return { ok: true, message: 'assigned', params: { title, pool: -1 } };
		})
	}
};
