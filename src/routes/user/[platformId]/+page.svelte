<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';

	import { seasonStats } from '$lib/client';
	import Avatar from '$lib/components/Avatar.svelte';
	import Button from '$lib/components/Button.svelte';
	import DivisionBadge from '$lib/components/DivisionBadge.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Flairs from '$lib/components/Flairs.svelte';
	import LeaderboardTable from '$lib/components/LeaderboardTable.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import SeasonChart from '$lib/components/SeasonChart.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import StatTile from '$lib/components/StatTile.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { getI18n } from '$lib/i18n';
	import { profileLinks } from '$lib/utils/links';
	import MatchTable from "$lib/components/MatchTable.svelte";
	import {getCountryEmoji} from "$lib/utils/country";

	let { data } = $props();

	const { t, number, percent, date, relative } = getI18n();

	const profile = $derived(data.profile);
	const current = $derived(seasonStats(profile));
	const links = $derived(profileLinks(profile));
	const history = $derived([...profile.competetiveData].sort((a, b) => b.season - a.season));

	const losses = $derived(current ? current.totalGames - current.wins : 0);
	const winRate = $derived(current && current.totalGames > 0 ? percent(current.wins / current.totalGames) : '-');
	const isYou = $derived(data.viewer?.platformId === profile.platformId);

	const matches = $derived(data.recents)

	const seoDescription = $derived(
		current && current.totalGames > 0
			? t('profile.description', { name: profile.username, rank: current.rank, mmr: number(current.elo) })
			: t('profile.descriptionUnranked', { name: profile.username })
	);
</script>

<Seo
	title={profile.username}
	description={seoDescription}
	image={profile.avatarUrl || undefined}
	card={profile.avatarUrl ? 'small' : 'large'}
	type="profile"
/>

<div class="container">
	<section class="hero">
		<Avatar src={profile.avatarUrl} name={profile.username} size={112} />

		<div class="identity">
			<div class="name-row">
				<h1>{profile.username}</h1>

				{#if profile.banned}
					<Tag tone="red">{t('profile.banned')}</Tag>
				{/if}

				<Flairs flairs={profile.flair} max={6} />
			</div>

			<div class="ranking-info">
				<span>#{current && current?.totalGames > 0 ? current.rank : "--"} (#{current && current?.totalGames > 0 ? current.countryRank : "--"} {getCountryEmoji(profile.country)})</span>
				<span class="ranking-info-elo">{current ? current.elo : "----"} ELO</span>
			</div>
		</div>

		<div class="links">
			{#each links as link (link.kind)}
				<Button href={link.url} external size="sm" variant="neutral" icon={ExternalLink} iconAfter>
					{t(`profile.${link.kind}`)}
				</Button>
			{:else}
				<span class="muted">{t('profile.noLinks')}</span>
			{/each}
		</div>
	</section>

	<section class="tiles">
		<StatTile label={t('profile.matches')} value={number(current?.totalGames ?? 0)} />
		<StatTile label={t('common.wins')} value={number(current?.wins ?? 0)} tone="blue" />
		<StatTile label={t('common.losses')} value={number(losses)} tone="red" />
		<StatTile label={t('common.winRate')} value={winRate} />
		<StatTile label={t('common.streak')} value={number(current?.winstreak ?? 0)} />
		<StatTile label={t('common.bestStreak')} value={number(current?.highestWinstreak ?? 0)} />
		<StatTile label={t('profile.joined')} value={date(profile.joinDate)} />
		<StatTile
				label={t('profile.lastPlayed')}
				value={profile.lastPlayed ? relative(profile.lastPlayed) : t('common.never')}
		/>
	</section>

	<div class="layout">
		<div class="main">
			<Panel title={t('profile.history')}>
				{#if history.length}
					{#if history.length > 1}
						<div class="chart">
							<SeasonChart seasons={history} />
						</div>
					{/if}

					<table class="seasons">
						<thead>
							<tr>
								<th>{t('profile.seasonColumn')}</th>
								<th class="num">{t('common.rank')}</th>
								<th class="num">{t('common.mmr')}</th>
								<th class="num">{t('common.wins')}</th>
								<th class="num">{t('common.losses')}</th>
								<th class="num hide-sm">{t('common.bestStreak')}</th>
							</tr>
						</thead>

						<tbody>
							{#each history as entry (entry.season)}
								<tr>
									<td>{t('common.season', { season: entry.season })}</td>
									<td class="num tabular">#{number(entry.rank)}</td>
									<td class="num tabular strong">{number(entry.elo)}</td>
									<td class="num tabular">{number(entry.wins)}</td>
									<td class="num tabular">{number(entry.totalGames - entry.wins)}</td>
									<td class="num tabular hide-sm">{number(entry.highestWinstreak)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{:else}
					<EmptyState text={t('profile.historyEmpty')} />
				{/if}
			</Panel>

			<Panel title={t('profile.matchesColumn')}>
				{#if matches.length > 0}
					<MatchTable matches={matches.filter(i => i.rounds.length > 0)} />
				{:else}
					<EmptyState text={t(`profile.historyEmpty`)} />
				{/if}
			</Panel>
		</div>

		<aside class="side">
			<Panel title={t('profile.nearby')} padded={false}>
				{#if data.nearby.length}
					<LeaderboardTable players={data.nearby} highlight={profile.platformId} youTag={isYou} compact />
				{:else}
					<EmptyState text={t('profile.nearbyEmpty')} />
				{/if}
			</Panel>
		</aside>
	</div>
</div>

<style>
	.hero {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-6);
		margin: var(--space-10) 0 var(--space-1);
		padding: var(--space-6);
		background: var(--surface);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-lg);
	}

	.tiles {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: flex-start;
		background: var(--surface);
		border-radius: var(--radius-lg);
		border: var(--border-width) solid var(--border);
		padding: var(--space-2);
		margin-bottom: var(--space-6);
		gap: var(--space-2);
	}

	.ranking-info {
		display: flex;
		flex-direction: row;
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		line-height: 1;
		color: var(--text-strong);
		gap: var(--space-3);
		align-items: center;
	}

	.ranking-info-elo {
		font-family: var(--font-body);
		font-weight: var(--weight-semibold);
		font-size: var(--text-sm);
		color: var(--text-muted);
	}

	.identity {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		min-width: 0;
	}

	.name-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}

	h1 {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.links {
		display: flex;
		flex-direction: column;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.standing {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--space-1);
	}

	.rank {
		font-family: var(--font-display);
		font-size: var(--text-4xl);
		font-weight: 900;
		line-height: 1;
		color: var(--text-strong);
	}

	.rank.muted {
		font-size: var(--text-2xl);
	}

	.mmr {
		font-weight: var(--weight-semibold);
		color: var(--text-muted);
	}

	.muted {
		color: var(--text-muted);
		font-size: var(--text-sm);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 380px;
		gap: var(--space-4);
		align-items: start;
	}

	.main {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}


	.chart {
		margin-bottom: var(--space-5);
	}

	.seasons {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-sm);
	}

	th {
		padding: var(--space-2) var(--space-3);
		border-bottom: var(--border-width) solid var(--border);
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		letter-spacing: 0.06em;
		text-align: left;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	td {
		padding: var(--space-3);
		border-bottom: var(--border-width) solid var(--border-subtle);
	}

	tr:last-child td {
		border-bottom: none;
	}

	.num {
		text-align: right;
	}

	.strong {
		font-weight: var(--weight-bold);
		color: var(--text-strong);
	}

	@media (max-width: 1000px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}

		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 720px) {
		.hero {
			grid-template-columns: auto minmax(0, 1fr);
			gap: var(--space-4);
			padding: var(--space-4);
		}

		.hero :global(.avatar) {
			width: 72px !important;
			height: 72px !important;
		}

		.standing {
			grid-column: 1 / -1;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: baseline;
			gap: var(--space-3);
		}

		.rank {
			font-size: var(--text-3xl);
		}

		.hide-sm {
			display: none;
		}
	}
</style>
