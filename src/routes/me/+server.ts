import { redirect } from '@sveltejs/kit';

import { readClaims } from '$lib/utils/jwt';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.token) {
		redirect(303, '/auth/login?returnTo=/me');
	}

	let platformId: string | null = null;

	try {
		platformId = (await locals.client.rest.getSelf()).platformId;
	} catch {
		platformId = readClaims(locals.token)?.platformId ?? null;
	}

	redirect(303, platformId ? `/user/${platformId}` : '/');
};
