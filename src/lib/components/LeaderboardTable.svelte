<script lang="ts">
	import type { UserProfile } from '$lib/client';

	import Avatar from '$lib/components/Avatar.svelte';
	import DivisionBadge from '$lib/components/DivisionBadge.svelte';
	import Flairs from '$lib/components/Flairs.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { getI18n } from '$lib/i18n';

	interface Props {
		players: UserProfile[];
		// platform id of the row to mark, usually the signed in player
		highlight?: string | null;
		// the you tag only makes sense when the highlight is the signed in player
		youTag?: boolean;
		compact?: boolean;
	}

	let { players, highlight = null, youTag = true, compact = false }: Props = $props();

	const { t, number, percent } = getI18n();

	function winRate(player: UserProfile): string {
		const { wins, totalGames } = player.competitiveStats;

		return totalGames > 0 ? percent(wins / totalGames) : '-';
	}

	function getPlayerCountryEmoji(user: UserProfile): string {
		const codePoints = user.country
				.split('')
				.map((char: string) => char.charCodeAt(0) + 127397);

		return String.fromCodePoint(...codePoints);
	}
</script>

<div class="table" class:compact role="table" aria-label={t('leaderboard.title')}>
	<div class="row head" role="row">
		<span role="columnheader" class="rank">{t('leaderboard.columns.rank')}</span>
		<span role="columnheader">{t('leaderboard.columns.player')}</span>
		<!-- <span role="columnheader" class="col-division">{t('leaderboard.columns.division')}</span> -->
		<span role="columnheader" class="num">{t('leaderboard.columns.mmr')}</span>
		<span role="columnheader" class="num col-wl">{t('leaderboard.columns.wins')}</span>
		<span role="columnheader" class="num col-wl">{t('leaderboard.columns.losses')}</span>
		<span role="columnheader" class="num col-rate">{t('leaderboard.columns.winRate')}</span>
		<span role="columnheader" class="num col-streak">{t('leaderboard.columns.streak')}</span>
	</div>

	{#each players as player (player.guid)}
		{@const stats = player.competitiveStats}
		{@const isYou = highlight !== null && player.platformId === highlight}

		<a class="row" class:you={isYou} role="row" href="/user/{player.platformId}">
			<span role="cell" class="rank tabular" class:top={stats.rank <= 3}>{stats.rank}</span>

			<span role="cell" class="player">
				<Avatar src={player.avatarUrl} name={player.username} size={compact ? 28 : 32} />
				<span class="name" style = "color:{player.flairs.find(_ => true)?.badgeColor}">{getPlayerCountryEmoji(player) + ' ' + player.username}</span>

				<!-- compact tables are too narrow for tags, the row highlight does the job there -->
				{#if !compact}
					{#if isYou && youTag}
						<!-- <Tag tone="blue">{t('leaderboard.you')}</Tag> -->
					{/if}

					{#if player.banned}
						<Tag tone="red">{t('leaderboard.banned')}</Tag>
					{/if}

					<!-- <Flairs flairs={player.flairs} max={2} /> -->
				{/if}
			</span>

			<!-- <span role="cell" class="col-division">
				<DivisionBadge mmr={stats.elo} />
			</span> -->

			<span role="cell" class="num mmr tabular">{number(stats.elo)}</span>
			<span role="cell" class="num col-wl tabular wins">{number(stats.wins)}</span>
			<span role="cell" class="num col-wl tabular losses">{number(stats.totalGames - stats.wins)}</span>
			<span role="cell" class="num col-rate tabular">{winRate(player)}</span>

			<span role="cell" class="num col-streak tabular">
				{stats.winstreak}
				<span class="best">/ {stats.highestWinstreak}</span>
			</span>
		</a>
	{/each}
</div>

<style>
	.table {
		--columns: 56px minmax(0, 1fr) 150px 80px 56px 56px 72px 76px;

		display: flex;
		flex-direction: column;
	}

	.compact {
		--columns: 36px minmax(0, 1fr) 64px 60px;
	}

	.compact .col-division,
	.compact .col-wl,
	.compact .col-streak {
		display: none;
	}

	.row {
		display: grid;
		grid-template-columns: var(--columns);
		align-items: center;
		gap: var(--space-3);
		min-height: 52px;
		padding: var(--space-2) var(--space-5);
		border-bottom: var(--border-width) solid var(--border-subtle);
		color: var(--text);
		text-decoration: none;
		transition: background-color var(--duration-fast) var(--ease);
	}

	.compact .row {
		min-height: 46px;
		padding: var(--space-2) var(--space-4);
	}

	.row:last-child {
		border-bottom: none;
	}

	a.row:hover {
		background: var(--surface-hover);
		text-decoration: none;
	}

	.row.you {
		background: var(--blue-tint);
	}

	.head {
		min-height: 40px;
		background: var(--surface-sunken);
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	.compact .head {
		min-height: 36px;
	}

	.rank {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 900;
		color: var(--text-muted);
	}

	.head .rank {
		font-family: var(--font-body);
		font-size: var(--text-xs);
	}

	.rank.top {
		color: var(--text-strong);
	}

	.player {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-width: 0;
	}

	.name {
		overflow: hidden;
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.num {
		text-align: right;
	}

	.mmr {
		font-weight: var(--weight-bold);
		color: var(--text-strong);
	}

	.wins {
		color: var(--blue-text);
	}

	.losses {
		color: var(--red-text);
	}

	.best {
		color: var(--text-faint);
	}

	@media (max-width: 900px) {
		.table:not(.compact) {
			--columns: 48px minmax(0, 1fr) 72px 56px 56px 68px;
		}

		.col-division,
		.col-streak {
			display: none;
		}
	}

	@media (max-width: 600px) {
		.table:not(.compact) {
			--columns: 40px minmax(0, 1fr) 64px 60px;
		}

		.row {
			padding: var(--space-2) var(--space-3);
		}

		.col-wl {
			display: none;
		}
	}
</style>
