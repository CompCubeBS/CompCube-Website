import { redirect } from '@sveltejs/kit';

import { client } from '$lib/client';
import { createSampleToken } from '$lib/server/sample';
import { beatKhanaAuthorizeUrl, createLoginState, safeReturnPath, storeTokens, usesDirectLogin } from '$lib/server/session';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url, cookies, locals }) => {
	const returnTo = safeReturnPath(url.searchParams.get('returnTo'));

	// with sample data on you are logged in as one of the sample players
	if (locals.sample) {
		storeTokens(
			cookies,
			{ access_token: createSampleToken(), token_type: 'Bearer', expires_in: 2_592_000, refresh_token: '', scope: 'compcube' },
			url.protocol === 'https:'
		);

		redirect(302, returnTo);
	}

	if (usesDirectLogin()) {
		const state = createLoginState(cookies, returnTo, url.protocol === 'https:');

		redirect(302, beatKhanaAuthorizeUrl(state));
	}

	// the api runs the beatkhana flow, sets the shared cookies and sends the browser back here
	redirect(302, client.rest.getLoginUrl(returnTo));
};
