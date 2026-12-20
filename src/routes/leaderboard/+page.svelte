<script lang="ts">
	import { ArrowUp, Crosshair } from '@lucide/svelte';

	import { goto } from '$app/navigation';

	import Button from '$lib/components/Button.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import LeaderboardTable from '$lib/components/LeaderboardTable.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import PageBar from '$lib/components/PageBar.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Select from '$lib/components/Select.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { getI18n } from '$lib/i18n';
	import MultiSelect from "$lib/components/MultiSelect.svelte";
	import {allCountries, getCountryName} from "$lib/utils/country";

	let { data } = $props();

	const { t } = getI18n();

	const sizeOptions = [10, 25, 50].map((count) => ({ value: count, label: t('leaderboard.pageSizeOption', { count }) }));
	const countryOptions = allCountries.map((country: string) => ({ value: country, label: getCountryName(country) ?? '' }));

	// svelte-ignore state_referenced_locally
	let pageSize = $state(data.pageSize);
	// svelte-ignore state_referenced_locally
	let countryFilter: string[] = $state(data.countries);

	$effect(() => {
		pageSize = data.pageSize;
		countryFilter = data.countries;
	});

	const viewerId = $derived(data.viewer?.registered ? data.viewer.platformId : null);

	function leaderboardHref({
		page = 1,
		size = data.pageSize,
		countries = countryFilter
	}: {
		page?: number;
		size?: number;
		countries?: string[];
	} = {}): string {
		const params = new URLSearchParams();

		if (page > 1) {
			params.set('page', String(page));
		}

		if (size !== 50) {
			params.set('size', String(size));
		}

		if (countries.length) {
			params.set('countries', countries.join(','));
		}

		const query = params.toString().replaceAll('%2C', ',');

		return query ? `/leaderboard?${query}` : '/leaderboard';
	}

	function pageHref(page: number): string {
		return leaderboardHref({ page });
	}

	function changeSize(size: number) {
		goto(leaderboardHref({ page: 1, size }), { noScroll: true });
	}

	function changeCountryFilter(countries: string[]) {
		goto(leaderboardHref({ page: 1, countries }), { noScroll: true, keepFocus: true });
	}
</script>

<Seo title={t('leaderboard.title')} description={t('leaderboard.description')} />

<div class="container">
	<PageBar season={data.season}>
		{#snippet actions()}
			{#if data.mode === 'around'}
				<Button href="/leaderboard" variant="neutral" icon={ArrowUp}>{t('leaderboard.showTop')}</Button>
			{:else}
				<MultiSelect label={t('leaderboard.filterCountry')} options={countryOptions} bind:value={countryFilter} onchange={changeCountryFilter} />

				{#if viewerId}
					<Button href="/leaderboard?around={viewerId}" variant="blue" icon={Crosshair}>
						{t('leaderboard.aroundMe')}
					</Button>
				{/if}

				<Select label={t('leaderboard.pageSize')} hideLabel options={sizeOptions} bind:value={pageSize} onchange={changeSize} />
			{/if}
		{/snippet}
	</PageBar>

	{#if data.apiDown}
		<div class="notice">
			<Notice tone="red">{t('common.apiDown')}</Notice>
		</div>
	{/if}

	<Panel
		title={data.mode === 'around' ? t('leaderboard.aroundMeTitle', { name: data.aroundName ?? '' }) : undefined}
		padded={false}
	>
		{#if data.players.length}
			<LeaderboardTable
				players={data.players}
				highlight={data.mode === 'around' ? data.around : viewerId}
				youTag={data.mode === 'page' || data.around === viewerId}
			/>
		{:else}
			<EmptyState text={data.page > 1 ? t('leaderboard.empty') : t('home.leaderboardEmpty')} />
		{/if}
	</Panel>

	{#if data.mode === 'page' && (data.page > 1 || data.hasMore)}
		<div class="pagination">
			<Pagination page={data.page} totalPages={data.totalPages} hasMore={data.hasMore} href={pageHref} />
		</div>
	{/if}
</div>

<style>
	.notice {
		margin-bottom: var(--space-4);
	}

	.pagination {
		margin-top: var(--space-4);
	}
</style>
