<script lang="ts">
	import type { Match } from '$lib/client';
	import Avatar from '$lib/components/Avatar.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { getI18n } from '$lib/i18n';

	interface Props {
		matches: Match[];
	}

	let { matches }: Props = $props();

	const { t, relative } = getI18n();
</script>

<ul class="matches">
	{#each matches as match (match.guid)}
		{@const lastRound = match.rounds.findLast(_ => true)!}
		{@const winner = lastRound.redHealthPostRound > lastRound.blueHealthPostRound ? match.redUserProfile : match.blueUserProfile}
		{@const loser = lastRound.redHealthPostRound <= lastRound.blueHealthPostRound ? match.redUserProfile : match.blueUserProfile}

		{#if winner && loser}
			<li>
				<a class="side win" href="/user/{winner.platformId}">
					<Avatar src={winner.avatarUrl} name={winner.username} size={32} />

					<span class="who">
						<span class="name">{winner.username}</span>
						<span class="change up tabular">+{match.eloTransfer}</span>
					</span>
				</a>

				<span class="versus">{t('matches.vs')}</span>

				<a class="side lose" href="/user/{loser.platformId}">
					<span class="who right">
						<span class="name">{loser.username}</span>
						<span class="change down tabular">-{match.eloTransfer}</span>
					</span>

					<Avatar src={loser.avatarUrl} name={loser.username} size={32} />
				</a>

				<span class="meta">
					{#if match.unfinished}
						<Tag tone="yellow">{t('matches.forfeit')}</Tag>
					{/if}

					<time datetime={match.startTime}>{relative(match.startTime)}</time>
				</span>
			</li>
		{/if}
	{/each}
</ul>

<style>
	.matches {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) 104px;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
	}

	li + li {
		border-top: var(--border-width) solid var(--border-subtle);
	}

	.side {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-width: 0;
		color: var(--text);
		text-decoration: none;
	}

	.side:hover .name {
		text-decoration: underline;
	}

	.lose {
		justify-content: flex-end;
	}

	.who {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.who.right {
		align-items: flex-end;
	}

	.name {
		max-width: 100%;
		overflow: hidden;
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.change {
		font-size: var(--text-xs);
		font-weight: var(--weight-bold);
	}

	.up {
		color: var(--blue-text);
	}

	.down {
		color: var(--red-text);
	}

	.versus {
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 900;
		color: var(--text-faint);
	}

	.meta {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--space-1);
		font-size: var(--text-xs);
		color: var(--text-faint);
		white-space: nowrap;
	}

	@media (max-width: 600px) {
		li {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			padding: var(--space-3);
		}

		.meta {
			grid-column: 1 / -1;
			flex-direction: row;
			justify-content: center;
		}
	}
</style>
