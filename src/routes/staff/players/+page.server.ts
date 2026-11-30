import { searchPlayers } from '$lib/server/players';
import { forgetRoles } from '$lib/server/roles';
import { invalid, requireSection, runAction } from '$lib/server/staff';

import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, locals, url }) => {
	const { viewer } = await parent();

	requireSection(viewer, 'players', url.pathname);

	const roles = viewer?.roles ?? [];
	const query = (url.searchParams.get('q') ?? '').trim().slice(0, 64);
	const selectedId = url.searchParams.get('id');
	const key = locals.sample ? 'sample' : 'live';

	const [results, player, flairs] = await Promise.all([
		query ? searchPlayers(locals.client, key, query, 20) : Promise.resolve([]),
		selectedId ? locals.client.rest.getUser(selectedId).catch(() => null) : Promise.resolve(null),
		roles.includes('admin') ? locals.client.rest.getFlairs().catch(() => []) : Promise.resolve([])
	]);

	return {
		query,
		results,
		player,
		flairs,
		canBan: roles.includes('moderator'),
		canSetFlairs: roles.includes('admin')
	};
};

export const actions: Actions = {
	ban: async ({ request, locals }) => {
		const form = await request.formData();
		const platformId = String(form.get('platformId') ?? '');
		const name = String(form.get('name') ?? '');
		const banned = form.get('banned') === 'true';

		if (!/^\d+$/.test(platformId)) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.setUserBanned(platformId, banned);

			return { ok: true, message: banned ? 'playerBanned' : 'playerUnbanned', params: { name } };
		});
	},

	flairs: async ({ request, locals }) => {
		const form = await request.formData();
		const platformId = String(form.get('platformId') ?? '');
		const name = String(form.get('name') ?? '');
		const guids = form.getAll('flairs').map(String).filter(Boolean);

		if (!/^\d+$/.test(platformId)) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.setUserFlairs(platformId, guids);
			forgetRoles();

			return { ok: true, message: 'flairsSaved', params: { name } };
		});
	}
};
