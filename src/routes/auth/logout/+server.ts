import { redirect } from '@sveltejs/kit';

import { clearTokens, safeReturnPath } from '$lib/server/session';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies, request }) => {
	clearTokens(cookies);

	const form = await request.formData().catch(() => null);
	const returnTo = safeReturnPath(form?.get('returnTo')?.toString());

	redirect(303, returnTo);
};
