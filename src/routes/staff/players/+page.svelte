<script lang="ts">
	import { Ban, ExternalLink, Save, Search, ShieldCheck } from '@lucide/svelte';

	import { enhance } from '$app/forms';

	import ActionNotice from '$lib/components/ActionNotice.svelte';
	import Avatar from '$lib/components/Avatar.svelte';
	import Button from '$lib/components/Button.svelte';
	import CheckChips from '$lib/components/CheckChips.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Flairs from '$lib/components/Flairs.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import TextInput from '$lib/components/TextInput.svelte';
	import { getI18n } from '$lib/i18n';

	let { data, form } = $props();

	const { t, number } = getI18n();

	// svelte-ignore state_referenced_locally
	let query = $state(data.query);
	let chosenFlairs = $state<string[]>([]);

	// load the picked player's current flairs into the editor
	$effect(() => {
		chosenFlairs = data.player?.flair.map((flair) => flair.guid) ?? [];
	});

	const flairOptions = $derived(data.flairs.map((flair) => ({ value: flair.guid, label: flair.badgeName, color: flair.badgeColor })));

	function selectHref(platformId: string): string {
		const params = new URLSearchParams();

		if (data.query) params.set('q', data.query);
		params.set('id', platformId);

		return `?${params}`;
	}
</script>

<Seo title={t('staff.sections.players')} noindex />

<ActionNotice result={form} />

<div class="layout">
	<Panel title={t('staff.players.find')}>
		<form method="GET" class="find">
			<TextInput name="q" label={t('search.title')} hideLabel placeholder={t('search.placeholder')} icon={Search} autocomplete="off" bind:value={query} />
			<Button type="submit" variant="neutral">{t('search.submit')}</Button>
		</form>

		{#if data.query}
			{#if data.results.length}
				<ul class="results">
					{#each data.results as result (result.platformId)}
						<li>
							<a href={selectHref(result.platformId)} class:on={data.player?.platformId === result.platformId}>
								<Avatar src={result.avatarUrl} name={result.username} size={28} />
								<span class="name">{result.username}</span>
								<span class="id tabular">{result.platformId}</span>
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<EmptyState text={t('search.empty')} />
			{/if}
		{/if}
	</Panel>

	<Panel title={data.player?.username ?? t('staff.players.selected')}>
		{#if data.player}
			{@const player = data.player}

			<div class="player">
				<Avatar src={player.avatarUrl} name={player.username} size={64} />

				<div class="identity">
					<div class="name-row">
						<span class="big-name">{player.username}</span>

						{#if player.banned}
							<Tag tone="red">{t('profile.banned')}</Tag>
						{/if}
					</div>

					<span class="id tabular">{player.platformId}</span>
					<Flairs flairs={player.flair} max={8} />
				</div>

				<Button href="/user/{player.platformId}" variant="ghost" size="sm" icon={ExternalLink} iconAfter>{t('nav.profile')}</Button>
			</div>

			{#if data.canBan}
				<form method="POST" action="?/ban" class="section" use:enhance>
					<input type="hidden" name="platformId" value={player.platformId} />
					<input type="hidden" name="name" value={player.username} />
					<input type="hidden" name="banned" value={player.banned ? 'false' : 'true'} />

					<span class="label">{t('staff.players.status')}</span>

					{#if player.banned}
						<Button type="submit" variant="blue" icon={ShieldCheck}>{t('staff.players.unban')}</Button>
					{:else}
						<Button type="submit" variant="red" icon={Ban}>{t('staff.players.ban')}</Button>
					{/if}
				</form>
			{/if}

			{#if data.canSetFlairs}
				<form method="POST" action="?/flairs" class="section" use:enhance>
					<input type="hidden" name="platformId" value={player.platformId} />
					<input type="hidden" name="name" value={player.username} />

					<CheckChips name="flairs" label={t('staff.players.flairs')} options={flairOptions} bind:value={chosenFlairs} />

					<div class="end">
						<Button type="submit" variant="blue" icon={Save}>{t('staff.players.saveFlairs')}</Button>
					</div>
				</form>
			{/if}

			<p class="stats tabular">
				{#each player.competetiveData as season (season.season)}
					<span>{t('common.season', { season: season.season })}: #{number(season.rank)}, {number(season.elo)} {t('common.mmr')}</span>
				{/each}
			</p>
		{:else}
			<EmptyState text={t('staff.players.none')} />
		{/if}
	</Panel>
</div>

<style>
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
		gap: var(--space-4);
		align-items: start;
	}

	.find {
		display: flex;
		align-items: flex-end;
		gap: var(--space-2);
	}

	.find :global(.field) {
		flex: 1;
	}

	.results {
		margin: var(--space-4) 0 0;
		padding: 0;
		list-style: none;
	}

	.results a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2);
		border-radius: var(--radius);
		color: var(--text);
		text-decoration: none;
	}

	.results a:hover {
		background: var(--surface-hover);
	}

	.results a.on {
		background: var(--blue-tint);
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

	.id {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--text-faint);
	}

	.player {
		display: flex;
		align-items: flex-start;
		gap: var(--space-4);
	}

	.identity {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
	}

	.name-row {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.big-name {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 900;
		color: var(--text-strong);
	}

	.section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
		margin-top: var(--space-5);
		padding-top: var(--space-5);
		border-top: var(--border-width) solid var(--border);
	}

	.label {
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.end {
		display: flex;
		justify-content: flex-end;
		width: 100%;
	}

	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-top: var(--space-5);
		font-size: var(--text-xs);
		color: var(--text-faint);
	}

	@media (max-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
