import { forgetRoles } from '$lib/server/roles';
import { invalid, requireSection, runAction } from '$lib/server/staff';

import type { Actions, PageServerLoad } from './$types';

const COLOR = /^#[0-9a-f]{6}$/i;

// permissions the server knows about, roles gate the staff tools
const KNOWN_PERMISSIONS = ['role:admin', 'role:pooler', 'role:moderator', 'role:dev', 'perk:supporter', 'role:staging'];

export const load: PageServerLoad = async ({ parent, locals, url }) => {
	const { viewer } = await parent();

	requireSection(viewer, 'flairs', url.pathname);

	const flairs = await locals.client.rest.getFlairs().catch(() => null);

	return {
		flairs: flairs ?? [],
		failed: flairs === null,
		permissions: KNOWN_PERMISSIONS
	};
};

function readFlair(form: FormData) {
	const name = String(form.get('name') ?? '').trim();
	const color = String(form.get('color') ?? '').trim();
	const permissions = form.getAll('permissions').map(String).filter(Boolean);

	if (!name || name.length > 32 || !COLOR.test(color)) {
		return null;
	}

	return { name, color, permissions };
}

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const flair = readFlair(await request.formData());

		if (!flair) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.createFlair(flair.name, flair.color, flair.permissions);
			forgetRoles();

			return { ok: true, message: 'flairCreated', params: { name: flair.name } };
		});
	},

	update: async ({ request, locals }) => {
		const form = await request.formData();
		const guid = String(form.get('guid') ?? '');
		const flair = readFlair(form);

		if (!guid || !flair) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.updateFlair(guid, flair);
			forgetRoles();

			return { ok: true, message: 'flairUpdated', params: { name: flair.name } };
		});
	},

	delete: async ({ request, locals }) => {
		const form = await request.formData();
		const guid = String(form.get('guid') ?? '');
		const name = String(form.get('name') ?? '');

		if (!guid) {
			return invalid();
		}

		return runAction(async () => {
			await locals.client.rest.deleteFlair(guid);
			forgetRoles();

			return { ok: true, message: 'flairDeleted', params: { name } };
		});
	}
};
