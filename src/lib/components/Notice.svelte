<script lang="ts">
	import { CircleAlert, Info, X } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	import { getI18n } from '$lib/i18n';

	interface Props {
		tone?: 'neutral' | 'red' | 'blue';
		onDismiss?: () => void;
		children: Snippet;
	}

	let { tone = 'neutral', onDismiss, children }: Props = $props();

	const { t } = getI18n();
</script>

<div class="notice {tone}" role={tone === 'red' ? 'alert' : 'status'}>
	<span class="icon">
		{#if tone === 'red'}
			<CircleAlert size={18} strokeWidth={2.2} />
		{:else}
			<Info size={18} strokeWidth={2.2} />
		{/if}
	</span>

	<div class="text">
		{@render children()}
	</div>

	{#if onDismiss}
		<button type="button" class="close" aria-label={t('notices.dismiss')} onclick={onDismiss}>
			<X size={16} strokeWidth={2.2} />
		</button>
	{/if}
</div>

<style>
	.notice {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-4);
		background: var(--surface);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		font-size: var(--text-sm);
	}

	.red {
		background: rgba(60, 38, 40, 0.94);
		border-color: var(--red-border);
	}

	.red .icon {
		color: var(--red-text);
	}

	.blue {
		background: rgba(38, 43, 66, 0.94);
		border-color: var(--blue-border);
	}

	.blue .icon {
		color: var(--blue-text);
	}

	.icon {
		display: inline-flex;
		padding-top: 2px;
		color: var(--text-muted);
	}

	.text {
		flex: 1;
	}

	.text :global(a) {
		margin-left: var(--space-1);
		font-weight: var(--weight-semibold);
	}

	.close {
		display: inline-flex;
		padding: var(--space-1);
		background: none;
		border: none;
		border-radius: var(--radius-sm);
		color: var(--text-muted);
		cursor: pointer;
	}

	.close:hover {
		background: var(--surface-hover);
		color: var(--text-strong);
	}
</style>
