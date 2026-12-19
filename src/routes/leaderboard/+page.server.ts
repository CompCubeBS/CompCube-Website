import { getPlayerIndex } from '$lib/server/players';
import { settle } from '$lib/server/load';
import { allCountries } from '$lib/utils/country';

import type { PageServerLoad } from './$types';

const PAGE_SIZES = [10, 25, 50] as const;

const DEFAULT_SIZE = 50;

const VALID_COUNTRIES = new Set(allCountries);

function parseCountries(raw: string | null): string[] {
	if (!raw) {
		return [];
	}

	const seen = new Set<string>();
	const result: string[] = [];

	for (const part of raw.split(',')) {
		const code = part.trim().toLowerCase();

		if (code && VALID_COUNTRIES.has(code) && !seen.has(code)) {
			seen.add(code);
			result.push(code);
		}
	}

	return result;
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const around = url.searchParams.get('around');

	const requestedSize = Number(url.searchParams.get('size'));
	const pageSize = (PAGE_SIZES as readonly number[]).includes(requestedSize) ? requestedSize : DEFAULT_SIZE;
	const page = Math.max(1, Number.parseInt(url.searchParams.get('page') ?? '1', 10) || 1);
	const countries = parseCountries(url.searchParams.get('countries'));

	if (around) {
		const nearby = await settle(locals.client.rest.getLeaderboardAroundUser(around));
		const players = nearby.value ?? [];

		return {
			mode: 'around' as const,
			around,
			aroundName: players.find((player) => player.platformId === around)?.userName ?? around,
			players,
			page: 1,
			pageSize,
			countries,
			totalPages: null,
			hasMore: false,
			apiDown: nearby.failed
		};
	}

	if (countries.length) {
		const result = await settle(locals.client.rest.getLeaderboard(page, pageSize, countries));

		return {
			mode: 'page' as const,
			around: null,
			aroundName: null,
			players: result.value?.players ?? [],
			page,
			pageSize,
			countries,
			totalPages: null,
			hasMore: result.value?.hasMore ?? false,
			apiDown: result.failed
		};
	}

	// the cached index knows the total, so pagination can show every page
	const index = await settle(getPlayerIndex(locals.client, locals.sample ? 'sample' : 'live'));

	if (index.value) {
		const totalPages = Math.max(1, Math.ceil(index.value.length / pageSize));

		return {
			mode: 'page' as const,
			around: null,
			aroundName: null,
			players: index.value.slice((page - 1) * pageSize, page * pageSize),
			page,
			pageSize,
			countries,
			totalPages,
			hasMore: page < totalPages,
			apiDown: false
		};
	}

	const result = await settle(locals.client.rest.getLeaderboard(page, pageSize));

	return {
		mode: 'page' as const,
		around: null,
		aroundName: null,
		players: result.value?.players ?? [],
		page,
		pageSize,
		countries,
		totalPages: null,
		hasMore: result.value?.hasMore ?? false,
		apiDown: result.failed
	};
};
