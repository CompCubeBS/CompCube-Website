import { randomBytes, timingSafeEqual } from 'node:crypto';

import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

import { createClient, type TokenResponse } from '$lib/client';
import { tokenExpiresSoon } from '$lib/utils/jwt';

// cookie names match what the api sets on its callback, so both login paths share them
export const ACCESS_COOKIE = 'cc_auth_token';
export const REFRESH_COOKIE = 'cc_refresh_token';
export const STATE_COOKIE = 'cc_oauth_state';

const REFRESH_MAX_AGE = 60 * 60 * 24 * 365;

export const beatKhana = {
	get clientId() {
		return env.BEATKHANA_CLIENT_ID?.trim() ?? '';
	},
	get clientSecret() {
		return env.BEATKHANA_CLIENT_SECRET?.trim() ?? '';
	},
	get redirectUri() {
		return env.BEATKHANA_REDIRECT_URI?.trim() ?? '';
	},
	get apiUrl() {
		return (env.BEATKHANA_API_URL?.trim() || 'https://api.beatkhana.com/api').replace(/\/+$/, '');
	},
	get scope() {
		return env.BEATKHANA_SCOPE?.trim() || 'compcube';
	}
};

/** when beatkhana credentials are set the website runs the oauth flow itself, otherwise the api does */
export function usesDirectLogin(): boolean {
	return Boolean(beatKhana.clientId && beatKhana.clientSecret && beatKhana.redirectUri);
}

export function apiBaseUrl(): string | undefined {
	return env.API_INTERNAL_URL?.trim() || undefined;
}

function cookieDomain(): string | undefined {
	return env.AUTH_COOKIE_DOMAIN?.trim() || undefined;
}

function cookieOptions(secure: boolean, maxAge: number) {
	return {
		path: '/',
		httpOnly: true,
		secure,
		sameSite: 'lax' as const,
		maxAge,
		domain: cookieDomain()
	};
}

export function storeTokens(cookies: Cookies, tokens: TokenResponse, secure: boolean): void {
	cookies.set(ACCESS_COOKIE, tokens.access_token, cookieOptions(secure, Math.max(60, Math.floor(tokens.expires_in))));

	if (tokens.refresh_token) {
		cookies.set(REFRESH_COOKIE, tokens.refresh_token, cookieOptions(secure, REFRESH_MAX_AGE));
	}
}

export function clearTokens(cookies: Cookies): void {
	const domain = cookieDomain();

	for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
		cookies.delete(name, { path: '/' });

		// the api may have set them on the shared parent domain
		if (domain) {
			cookies.delete(name, { path: '/', domain });
		}
	}
}

async function beatKhanaToken(body: Record<string, string>): Promise<TokenResponse> {
	const basic = Buffer.from(`${beatKhana.clientId}:${beatKhana.clientSecret}`).toString('base64');

	const response = await fetch(`${beatKhana.apiUrl}/oauth/token`, {
		method: 'POST',
		headers: {
			authorization: `Basic ${basic}`,
			'content-type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams(body),
		signal: AbortSignal.timeout(10_000)
	});

	if (!response.ok) {
		throw new Error(`BeatKhana token request failed with ${response.status}`);
	}

	return (await response.json()) as TokenResponse;
}

export function exchangeCode(code: string): Promise<TokenResponse> {
	return beatKhanaToken({
		grant_type: 'authorization_code',
		code,
		redirect_uri: beatKhana.redirectUri
	});
}

async function refreshTokens(refreshToken: string): Promise<TokenResponse> {
	if (usesDirectLogin()) {
		return beatKhanaToken({ grant_type: 'refresh_token', refresh_token: refreshToken });
	}

	return createClient({ baseUrl: apiBaseUrl() }).rest.refreshToken(refreshToken);
}

/** returns a usable access token, refreshing it when it is missing or about to expire */
export async function resolveAccessToken(cookies: Cookies, secure: boolean): Promise<string | null> {
	const access = cookies.get(ACCESS_COOKIE) ?? null;

	if (access && !tokenExpiresSoon(access)) {
		return access;
	}

	const refresh = cookies.get(REFRESH_COOKIE);

	if (!refresh) {
		return access;
	}

	try {
		const tokens = await refreshTokens(refresh);

		storeTokens(cookies, tokens, secure);

		return tokens.access_token;
	} catch {
		// a dead refresh token means the session is over
		clearTokens(cookies);

		return null;
	}
}

// oauth state for the direct flow, stored with the return path

export function createLoginState(cookies: Cookies, returnTo: string, secure: boolean): string {
	const state = randomBytes(32).toString('base64url');

	cookies.set(STATE_COOKIE, JSON.stringify({ state, returnTo }), {
		path: '/',
		httpOnly: true,
		secure,
		sameSite: 'lax',
		maxAge: 600
	});

	return state;
}

export function consumeLoginState(cookies: Cookies, state: string): string | null {
	const raw = cookies.get(STATE_COOKIE);

	cookies.delete(STATE_COOKIE, { path: '/' });

	if (!raw || !state) {
		return null;
	}

	try {
		const saved = JSON.parse(raw) as { state: string; returnTo: string };
		const a = Buffer.from(saved.state);
		const b = Buffer.from(state);

		if (a.length !== b.length || !timingSafeEqual(a, b)) {
			return null;
		}

		return safeReturnPath(saved.returnTo);
	} catch {
		return null;
	}
}

export function beatKhanaAuthorizeUrl(state: string): string {
	const url = new URL(`${beatKhana.apiUrl}/oauth/authorize`);

	url.searchParams.set('response_type', 'code');
	url.searchParams.set('client_id', beatKhana.clientId);
	url.searchParams.set('redirect_uri', beatKhana.redirectUri);
	url.searchParams.set('scope', beatKhana.scope);
	url.searchParams.set('state', state);

	return url.toString();
}

/** only allow local paths so the login flow cannot be used as an open redirect */
export function safeReturnPath(value: string | null | undefined): string {
	if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
		return '/';
	}

	return value;
}
