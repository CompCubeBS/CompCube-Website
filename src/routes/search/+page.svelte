<script lang="ts">
	import { Search } from '@lucide/svelte';

	import Avatar from '$lib/components/Avatar.svelte';
	import Button from '$lib/components/Button.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import PageBar from '$lib/components/PageBar.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import TextInput from '$lib/components/TextInput.svelte';
	import { getI18n } from '$lib/i18n';

	let { data } = $props();

	const { t, number } = getI18n();

	// svelte-ignore state_referenced_locally
	let query = $state(data.query);

	$effect(() => {
		query = data.query;
	});
</script>

<Seo title={t('search.title')} noindex />

<div class="container narrow">
	<PageBar season={data.season} />

	<form class="form" method="GET" action="/search">
		<TextInput name="q" label={t('search.title')} hideLabel placeholder={t('search.placeholder')} icon={Search} autocomplete="off" bind:value={query} />
		<Button type="submit" variant="blue">{t('search.submit')}</Button>
	</form>

	{#if data.query}
		<Panel title={t('search.resultsFor', { query: data.query })} padded={false}>
			{#if data.results.length}
				<ul class="results">
					{#each data.results as result (result.platformId)}
						<li>
							<a href="/user/{result.platformId}">
								<Avatar src={result.avatarUrl} name={result.username} size={36} />
								<span class="name">{result.username}</span>

								{#if result.rank !== null}
									<span class="rank tabular">#{number(result.rank)}</span>
								{/if}

								{#if result.mmr !== null}
									<span class="mmr tabular">{number(result.mmr)} {t('common.mmr')}</span>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<EmptyState text={t('search.empty')} />
			{/if}
		</Panel>
	{/if}
</div>

<style>
	.form {
		display: flex;
		align-items: flex-end;
		gap: var(--space-2);
		margin-bottom: var(--space-4);
	}

	.form :global(.field) {
		flex: 1;
	}

	.results {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li + li {
		border-top: var(--border-width) solid var(--border-subtle);
	}

	a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		color: var(--text);
		text-decoration: none;
		transition: background-color var(--duration-fast) var(--ease);
	}

	a:hover {
		background: var(--surface-hover);
		text-decoration: none;
	}

	.name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rank {
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 900;
		color: var(--text-muted);
	}

	.mmr {
		min-width: 90px;
		font-size: var(--text-sm);
		color: var(--text-muted);
		text-align: right;
	}
</style>
