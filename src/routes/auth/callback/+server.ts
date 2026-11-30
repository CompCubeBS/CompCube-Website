import { redirect } from '@sveltejs/kit';

import { consumeLoginState, exchangeCode, storeTokens, usesDirectLogin } from '$lib/server/session';

import type { RequestHandler } from './$types';

// only used when the website talks to beatkhana itself, see .env.example
export const GET: RequestHandler = async ({ url, cookies }) => {
	if (!usesDirectLogin()) {
		redirect(302, '/');
	}

	if (url.searchParams.get('error')) {
		redirect(302, '/auth/error?reason=denied');
	}

	const code = url.searchParams.get('code') ?? '';
	const returnTo = consumeLoginState(cookies, url.searchParams.get('state') ?? '');

	if (!code || !returnTo) {
		redirect(302, '/auth/error?reason=invalid_state');
	}

	let ok = false;

	try {
		storeTokens(cookies, await exchangeCode(code), url.protocol === 'https:');
		ok = true;
	} catch (error) {
		console.error('[auth] beatkhana code exchange failed', error);
	}

	redirect(302, ok ? returnTo : '/auth/error?reason=beatkhana_unavailable');
};
