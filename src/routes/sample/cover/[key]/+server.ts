import { error } from '@sveltejs/kit';

import { sampleMode } from '$lib/server/sample';

import type { RequestHandler } from './$types';

const palettes = [
	['#3a2f45', '#6a4c7d'],
	['#2f3d45', '#4c6f7d'],
	['#45362f', '#7d5c4c'],
	['#2f4536', '#4c7d5c'],
	['#40302f', '#7a4b48'],
	['#30344a', '#505c8a']
];

// flat placeholder covers for the sample maps
export const GET: RequestHandler = ({ params }) => {
	if (!sampleMode()) {
		error(404, { message: 'not_found' });
	}

	const seed = [...params.key].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 3);
	const [back, front] = palettes[seed % palettes.length]!;
	const tilt = (seed % 40) - 20;

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="${back}"/><g transform="rotate(${tilt} 128 128)"><rect x="58" y="58" width="140" height="140" rx="18" fill="none" stroke="${front}" stroke-width="16"/><path d="M92 104 L128 140 L164 104" fill="none" stroke="${front}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

	return new Response(svg, {
		headers: {
			'content-type': 'image/svg+xml',
			'cache-control': 'public, max-age=3600'
		}
	});
};
