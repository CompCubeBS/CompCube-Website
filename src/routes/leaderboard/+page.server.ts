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

function normalizeCountry(country: string | null | undefined): string {
	const value = country?.trim().toLowerCase();
	return value || 'not set';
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

	// the cached index knows the total, so pagination can show every page
	const index = await settle(getPlayerIndex(locals.client, locals.sample ? 'sample' : 'live'));

	if (index.value) {
		const countrySet = countries.length ? new Set(countries) : null;
		const filtered = countrySet
			? index.value.filter((player) => countrySet.has(normalizeCountry(player.country)))
			: index.value;
		const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

		return {
			mode: 'page' as const,
			around: null,
			aroundName: null,
			players: filtered.slice((page - 1) * pageSize, page * pageSize),
			page,
			pageSize,
			countries,
			totalPages,
			hasMore: page < totalPages,
			apiDown: false
		};
	}

	const result = await settle(locals.client.rest.getLeaderboard(page, pageSize));
	const countrySet = countries.length ? new Set(countries) : null;
	const fallbackPlayers = result.value?.players ?? [];

	return {
		mode: 'page' as const,
		around: null,
		aroundName: null,
		players: countrySet
			? fallbackPlayers.filter((player) => countrySet.has(normalizeCountry(player.country)))
			: fallbackPlayers,
		page,
		pageSize,
		countries,
		totalPages: null,
		hasMore: result.value?.hasMore ?? false,
		apiDown: result.failed
	};
};
