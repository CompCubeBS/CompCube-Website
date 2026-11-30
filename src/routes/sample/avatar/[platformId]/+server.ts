import { error } from '@sveltejs/kit';

import { sampleMode } from '$lib/server/sample';
import { findSamplePlayer } from '$lib/server/sample/data';

import type { RequestHandler } from './$types';

const colors = ['#5a3a3d', '#363d5c', '#3d4a3f', '#4a4038', '#41394f', '#33474d'];

// flat placeholder avatars for the sample players
export const GET: RequestHandler = ({ params }) => {
	const player = sampleMode() ? findSamplePlayer(params.platformId) : undefined;

	if (!player) {
		error(404, { message: 'not_found' });
	}

	const name = player.profile.username;
	const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
	const background = colors[sum % colors.length];
	const letter = name.charAt(0).toUpperCase().replace(/[<>&]/g, '');

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${background}"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="system-ui, sans-serif" font-size="30" font-weight="700" fill="#dbdee1">${letter}</text></svg>`;

	return new Response(svg, {
		headers: {
			'content-type': 'image/svg+xml',
			'cache-control': 'public, max-age=3600'
		}
	});
};
