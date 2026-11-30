import { CompCubeClient, type FetchLike } from 'compcube-client';

import { site } from '$lib/config/site';

export * from 'compcube-client';

interface ClientOptions {
	token?: string | null;
	fetch?: FetchLike;
	// server side requests can use a private address for the api
	baseUrl?: string;
}

/** a client pointed at the configured api, safe to use in the browser */
export function createClient(options: ClientOptions = {}): CompCubeClient {
	return new CompCubeClient({
		baseUrl: options.baseUrl || site.apiUrl,
		token: options.token ?? null,
		fetch: options.fetch,
		timeoutMs: 8_000
	});
}

/** the shared anonymous client for links and public calls */
export const client = createClient();
