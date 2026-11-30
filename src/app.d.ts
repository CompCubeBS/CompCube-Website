import type { CompCubeClient } from 'compcube-client';

import type { Locale } from '$lib/i18n';

declare global {
	namespace App {
		interface Locals {
			client: CompCubeClient;
			token: string | null;
			locale: Locale;
			// true when SAMPLE_DATA is on and the api is replaced by made up data
			sample: boolean;
		}

		interface Error {
			message: string;
		}
	}
}

export {};
