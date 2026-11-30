import { env } from '$env/dynamic/public';

function trimmed(value: string | undefined, fallback = ''): string {
	return (value?.trim() || fallback).replace(/\/+$/, '');
}

// read at runtime so the same docker image works for every environment
export const site = {
	get url() {
		return trimmed(env.PUBLIC_SITE_URL, 'http://localhost:5173');
	},
	get apiUrl() {
		return trimmed(env.PUBLIC_API_URL, 'https://api.compcube.net');
	},
	get githubUrl() {
		return trimmed(env.PUBLIC_GITHUB_URL, 'https://github.com/CompCubeBS');
	},
	get discordUrl() {
		return trimmed(env.PUBLIC_DISCORD_URL);
	},
	get modReleasesUrl() {
		return trimmed(env.PUBLIC_MOD_RELEASES_URL, 'https://github.com/CompCubeBS/CompCube-Plugin/releases');
	},
	beatKhanaUrl: 'https://beatkhana.com',
	themeColor: '#ff2828'
};

/** turns a site relative path into an absolute url, needed for embeds */
export function absoluteUrl(path: string): string {
	if (/^https?:\/\//.test(path)) {
		return path;
	}

	return `${site.url}${path.startsWith('/') ? '' : '/'}${path}`;
}
