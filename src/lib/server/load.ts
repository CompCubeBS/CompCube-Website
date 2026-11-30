import { CompCubeError } from '$lib/client';

export interface Settled<T> {
	value: T | null;
	// true when the api could not be reached or answered with a server error
	failed: boolean;
}

/** runs an api call without letting it take the whole page down */
export async function settle<T>(promise: Promise<T>): Promise<Settled<T>> {
	try {
		return { value: await promise, failed: false };
	} catch (error) {
		const clientError = error instanceof CompCubeError && error.status < 500;

		if (!clientError) {
			console.warn('[api]', error instanceof Error ? error.message : error);
		}

		return { value: null, failed: !clientError };
	}
}
