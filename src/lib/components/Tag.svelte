<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		tone?: 'neutral' | 'red' | 'blue' | 'green' | 'yellow';
		// custom colour, used for flairs and divisions that come from the server
		color?: string;
		children: Snippet;
	}

	let { tone = 'neutral', color, children }: Props = $props();
</script>

<span class="tag {tone}" class:custom={Boolean(color)} style:--tag-color={color}>
	{@render children()}
</span>

<style>
	.tag {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		height: 22px;
		padding: 0 var(--space-2);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius-sm);
		background: var(--surface-raised);
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		line-height: 1;
		color: var(--text-muted);
		white-space: nowrap;
	}

	.red {
		background: var(--red-tint);
		border-color: var(--red-border);
		color: var(--red-text);
	}

	.blue {
		background: var(--blue-tint);
		border-color: var(--blue-border);
		color: var(--blue-text);
	}

	.green {
		background: var(--green-tint);
		border-color: rgba(79, 174, 123, 0.4);
		color: #7fd0a4;
	}

	.yellow {
		background: var(--yellow-tint);
		border-color: rgba(212, 164, 71, 0.4);
		color: #e7c57f;
	}

	.custom {
		background: color-mix(in srgb, var(--tag-color) 14%, transparent);
		border-color: color-mix(in srgb, var(--tag-color) 45%, transparent);
		color: color-mix(in srgb, var(--tag-color) 70%, white);
	}
</style>
