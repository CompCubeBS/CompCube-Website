<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';

	import Button from '$lib/components/Button.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import HomeCard from '$lib/components/HomeCard.svelte';
	import LeaderboardTable from '$lib/components/LeaderboardTable.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import MatchTable from '$lib/components/MatchTable.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ServerStatusTag from '$lib/components/ServerStatusTag.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { homeCardMedia } from '$lib/config/home';
	import { getI18n } from '$lib/i18n';
	import { latestVersion } from '$lib/utils/version';
	import {absoluteUrl} from "$lib/config/site";
	import Logo from "$lib/components/Logo.svelte";

	let { data } = $props();

	const { t } = getI18n();

	const modVersion = $derived(latestVersion(data.status?.allowedModVersions));
</script>

<Seo />

{#if data.apiDown}
	<div class="container wide notice">
		<Notice tone="red">{t('common.apiDown')}</Notice>
	</div>
{/if}

<!-- the home page uses a wider band so the cards can be big -->
<!-- the cards are GONE -->
<div class="container wide">
	<section class="header">
		<Logo size="90px" />
		<span class="cc-text">COMPCUBE</span>
	</section>

	<div class="status-row">
		<ServerStatusTag status={data.status} />

		{#if modVersion}
			<Tag>{t('home.modVersion', { version: modVersion })}</Tag>
		{/if}

		{#if data.season !== null}
			<Tag tone="blue">{t('common.season', { season: data.season })}</Tag>
		{/if}
	</div>

	<div class="columns">
		<Panel title={t('home.recentMatches')} padded={!data.recentMatches!.length}>
			{#if data.recentMatches!.length}
				<MatchTable matches={data.recentMatches!.filter(i => i.rounds.length > 0)} />
			{:else}
				<EmptyState text={t('home.recentMatchesEmpty')} />
			{/if}
		</Panel>

		<Panel title={t('home.topPlayers')} padded={false}>
			{#snippet actions()}
				<Button href="/leaderboard" variant="ghost" size="sm" icon={ArrowRight} iconAfter>
					{t('home.fullLeaderboard')}
				</Button>
			{/snippet}

			{#if data.topPlayers.length}
				<LeaderboardTable players={data.topPlayers} highlight={data.viewer?.platformId} compact />
			{:else}
				<EmptyState text={t('home.leaderboardEmpty')} />
			{/if}
		</Panel>
	</div>
</div>

<style>
	.notice {
		margin-top: var(--space-6);
	}

	.header {
		margin-top: var(--space-8);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-direction: row;
		gap: var(--space-4);
		font-size: var(--text-4xl);
		font-family: var(--font-beatsaber);
	}

	.cc-text {
		transform: translateY(4px);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-5);
		padding-top: var(--space-8);
	}

	.status-row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: var(--space-4) 0 var(--space-8);
	}

	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
		gap: var(--space-4);
		align-items: start;
	}

	@media (max-width: 960px) {
		.cards {
			grid-template-columns: minmax(0, 1fr);
		}

		.columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
