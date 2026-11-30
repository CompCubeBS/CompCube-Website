import { redirect } from '@sveltejs/kit';

import type { RequestHandler } from './$types';

// target of the find player form, /user?id=123 becomes /user/123
export const GET: RequestHandler = ({ url }) => {
	const id = url.searchParams.get('id')?.trim().replace(/\D/g, '');

	redirect(303, id ? `/user/${id}` : '/leaderboard');
};
