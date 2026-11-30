import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

// the client lives in its own repo, mounted here as a submodule.
export const clientSource = existsSync('./CompCube-Client/src')
	? resolve('./CompCube-Client/src')
	: resolve('../CompCube-Client/src');

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),

	kit: {
		adapter: adapter(),

		alias: {
			'compcube-client': clientSource
		}
	}
};

export default config;
