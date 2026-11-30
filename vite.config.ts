import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

import { clientSource } from './svelte.config.js';

export default defineConfig({
	plugins: [sveltekit()],

	server: {
		fs: {
			allow: [clientSource]
		}
	}
});
