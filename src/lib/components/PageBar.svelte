<script lang="ts">
	import type { Snippet } from 'svelte';

	import BetaBadge from '$lib/components/BetaBadge.svelte';
	import { getI18n } from '$lib/i18n';

	interface Props {
		season?: number | null;
		// controls on the right, like filters or buttons
		actions?: Snippet;
	}

	let { season, actions }: Props = $props();

	const { t } = getI18n();
</script>

<div class="page-bar">
	<div class="label">
		{#if season !== undefined && season !== null}
			<span class="leaderboard">{t('nav.leaderboard')}</span>
			<span class="season">{t('common.season', { season })}</span>
		{/if}

		<BetaBadge />
	</div>

	{#if actions}
		<div class="actions">
			{@render actions()}
		</div>
	{/if}
</div>

<style>
	.page-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		min-height: 40px;
		margin: var(--space-6) 0 var(--space-4);
	}

	.label {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.season{
		font-family: var(--font-body);
		font-size: var(--text-base);
		font-weight: 900;
		color: var(--text-muted);
	}

	.leaderboard {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 900;
		line-height: 1;
		color: var(--text-strong);
		/* the condensed face sits a little high */
		transform: translateY(2px);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}
</style>
