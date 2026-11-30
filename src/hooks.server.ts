import type { Handle } from '@sveltejs/kit';

import { createClient } from '$lib/client';
import { isLocale, matchLocale } from '$lib/i18n';
import { sampleFetch, sampleMode } from '$lib/server/sample';
import { ACCESS_COOKIE, apiBaseUrl, resolveAccessToken } from '$lib/server/session';

export const handle: Handle = async ({ event, resolve }) => {
	const secure = event.url.protocol === 'https:';

	const sample = sampleMode();

	// sample tokens never expire early and have nothing to refresh against
	const token = sample ? (event.cookies.get(ACCESS_COOKIE) ?? null) : await resolveAccessToken(event.cookies, secure);

	const saved = event.cookies.get('cc_locale');
	const locale = isLocale(saved) ? saved : matchLocale(event.request.headers.get('accept-language'));

	event.locals.token = token;
	event.locals.locale = locale;
	event.locals.sample = sample;
	event.locals.client = createClient({ token, baseUrl: apiBaseUrl(), fetch: sample ? sampleFetch : undefined });

	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', locale)
	});

	response.headers.set('x-content-type-options', 'nosniff');
	response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
	response.headers.set('x-frame-options', 'SAMEORIGIN');

	return response;
};
