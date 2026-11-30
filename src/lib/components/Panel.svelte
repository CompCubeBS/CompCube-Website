<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title?: string;
		// small content shown to the right of the title, like a link or tag
		actions?: Snippet;
		padded?: boolean;
		tag?: 'section' | 'div' | 'article';
		children: Snippet;
	}

	let { title, actions, padded = true, tag = 'section', children }: Props = $props();
</script>

<svelte:element this={tag} class="panel">
	{#if title || actions}
		<header>
			{#if title}
				<h2>{title}</h2>
			{/if}

			{#if actions}
				<div class="actions">
					{@render actions()}
				</div>
			{/if}
		</header>
	{/if}

	<div class="body" class:padded>
		{@render children()}
	</div>
</svelte:element>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--surface);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-flat);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		min-height: 52px;
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--border-width) solid var(--border);
	}

	h2 {
		font-size: var(--text-xl);
	}

	.actions {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.body {
		flex: 1;
		min-width: 0;
	}

	.body.padded {
		padding: var(--space-5);
	}
</style>
