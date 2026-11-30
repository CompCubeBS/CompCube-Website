<script lang="ts">
	import { ListMusic, Search } from '@lucide/svelte';

	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';

	import { DIFFICULTY_NAMES, MAP_CATEGORY_NAMES, type DifficultyName, type MapCategoryName } from '$lib/client';
	import Button from '$lib/components/Button.svelte';
	import ChipGroup from '$lib/components/ChipGroup.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import MapCard from '$lib/components/MapCard.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import PageBar from '$lib/components/PageBar.svelte';
	import Select from '$lib/components/Select.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import TextInput from '$lib/components/TextInput.svelte';
	import { getI18n } from '$lib/i18n';
	import type { PoolMap } from '$lib/types';

	let { data } = $props();

	const { t, number } = getI18n();

	type Sort = 'title' | 'length' | 'bpm' | 'nps' | 'difficulty';

	const sorts: Sort[] = ['title', 'difficulty', 'length', 'bpm', 'nps'];

	function param<T extends string>(name: string, allowed: readonly T[]): T | null {
		const value = page.url.searchParams.get(name);

		return value && (allowed as readonly string[]).includes(value) ? (value as T) : null;
	}

	// filters start from the url so links can be shared
	let query = $state(page.url.searchParams.get('q') ?? '');
	let category = $state<MapCategoryName | null>(param('category', MAP_CATEGORY_NAMES));
	let difficulty = $state<DifficultyName | 'all'>(param('difficulty', DIFFICULTY_NAMES) ?? 'all');
	let sort = $state<Sort>(param('sort', sorts) ?? 'title');

	// categories only show when the data has them
	const categories = $derived(MAP_CATEGORY_NAMES.filter((name) => data.maps.some((map) => map.category === name)));

	const difficultyOptions = $derived([
		{ value: 'all' as const, label: t('pool.allDifficulties') },
		...DIFFICULTY_NAMES.filter((name) => data.maps.some((map) => map.difficulty === name)).map((name) => ({
			value: name,
			label: t(`difficulties.${name}`)
		}))
	]);

	const sortOptions = sorts.map((value) => ({ value, label: t(`pool.sort.${value}`) }));

	function matches(map: PoolMap, needle: string): boolean {
		if (!needle) {
			return true;
		}

		return [map.title, map.subTitle, map.artist, map.mapper, map.key ?? '', map.hash].some((field) => field.toLowerCase().includes(needle));
	}

	const compare: Record<Sort, (a: PoolMap, b: PoolMap) => number> = {
		title: (a, b) => a.title.localeCompare(b.title),
		difficulty: (a, b) => DIFFICULTY_NAMES.indexOf(b.difficulty) - DIFFICULTY_NAMES.indexOf(a.difficulty) || a.title.localeCompare(b.title),
		length: (a, b) => (b.seconds ?? 0) - (a.seconds ?? 0),
		bpm: (a, b) => (b.bpm ?? 0) - (a.bpm ?? 0),
		nps: (a, b) => (b.nps ?? 0) - (a.nps ?? 0)
	};

	const visible = $derived.by(() => {
		const needle = query.trim().toLowerCase();

		return data.maps
			.filter((map) => matches(map, needle))
			.filter((map) => !category || map.category === category)
			.filter((map) => difficulty === 'all' || map.difficulty === difficulty)
			.sort(compare[sort]);
	});

	const filtered = $derived(Boolean(query.trim()) || category !== null || difficulty !== 'all');

	// keep the url in step without a navigation
	$effect(() => {
		const params = new URLSearchParams();

		if (query.trim()) params.set('q', query.trim());
		if (category) params.set('category', category);
		if (difficulty !== 'all') params.set('difficulty', difficulty);
		if (sort !== 'title') params.set('sort', sort);

		const next = params.toString() ? `/pool?${params}` : '/pool';

		if (next !== page.url.pathname + page.url.search) {
			replaceState(next, page.state);
		}
	});

	function clear() {
		query = '';
		category = null;
		difficulty = 'all';
	}
</script>

<Seo title={t('pool.title')} description={t('pool.description')} />

<div class="container">
	<PageBar season={data.season}>
		{#snippet actions()}
			<Tag>{t('pool.count', { count: number(data.maps.length) })}</Tag>

			<Button href="/pool/playlist" variant="neutral" size="sm" icon={ListMusic} reload download="CompCube.bplist">
				{t('pool.downloadPlaylist')}
			</Button>
		{/snippet}
	</PageBar>

	{#if data.apiDown}
		<div class="notice">
			<Notice tone="red">{t('common.apiDown')}</Notice>
		</div>
	{/if}

	<div class="filters">
		<div class="row">
			<div class="search">
				<TextInput label={t('pool.search')} hideLabel placeholder={t('pool.search')} icon={Search} autocomplete="off" bind:value={query} />
			</div>

			<Select label={t('pool.difficulty')} hideLabel options={difficultyOptions} bind:value={difficulty} />
			<Select label={t('pool.sortLabel')} hideLabel options={sortOptions} bind:value={sort} />
		</div>

		{#if categories.length}
			<ChipGroup
				label={t('pool.category')}
				allLabel={t('pool.allCategories')}
				options={categories.map((name) => ({ value: name, label: t(`categories.${name}`) }))}
				bind:value={category}
			/>
		{/if}
	</div>

	{#if visible.length}
		<div class="grid">
			{#each visible as map (map.id)}
				<MapCard {map} />
			{/each}
		</div>
	{:else}
		<div class="empty">
			<EmptyState text={data.maps.length ? t('pool.empty') : t('pool.emptyPool')}>
				{#if filtered}
					<Button variant="neutral" size="sm" onclick={clear}>{t('pool.clear')}</Button>
				{/if}
			</EmptyState>
		</div>
	{/if}
</div>

<style>
	.notice {
		margin-bottom: var(--space-4);
	}

	.filters {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin-bottom: var(--space-5);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.search {
		flex: 1 1 320px;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
		gap: var(--space-3);
	}

	.empty {
		background: var(--surface);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-lg);
	}

	@media (max-width: 520px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
