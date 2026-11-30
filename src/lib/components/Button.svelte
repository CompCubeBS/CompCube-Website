<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Variant = 'red' | 'blue' | 'neutral' | 'ghost';

	interface Props extends Omit<HTMLButtonAttributes, 'children'> {
		variant?: Variant;
		size?: 'sm' | 'md';
		href?: string;
		external?: boolean;
		download?: boolean | string;
		// full page load, for links to server routes like login
		reload?: boolean;
		icon?: Component<{ size?: number | string; strokeWidth?: number | string }>;
		iconAfter?: boolean;
		full?: boolean;
		children?: Snippet;
	}

	let {
		variant = 'neutral',
		size = 'md',
		href,
		external = false,
		download,
		reload = false,
		icon: Icon,
		iconAfter = false,
		full = false,
		type = 'button',
		children,
		...rest
	}: Props = $props();
</script>

{#snippet content()}
	{#if Icon && !iconAfter}
		<Icon size={size === 'sm' ? 14 : 16} strokeWidth={2.2} />
	{/if}

	{#if children}
		<span>{@render children()}</span>
	{/if}

	{#if Icon && iconAfter}
		<Icon size={size === 'sm' ? 14 : 16} strokeWidth={2.2} />
	{/if}
{/snippet}

{#if href}
	<a
		{href}
		class="button {variant} {size}"
		class:full
		download={download === true ? '' : download || undefined}
		data-sveltekit-reload={reload || undefined}
		target={external ? '_blank' : undefined}
		rel={external ? 'noopener noreferrer' : undefined}
	>
		{@render content()}
	</a>
{:else}
	<button {type} class="button {variant} {size}" class:full {...rest}>
		{@render content()}
	</button>
{/if}

<style>
	.button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		height: var(--control-height);
		padding: 0 var(--space-4);
		border: var(--border-width) solid transparent;
		border-radius: var(--radius);
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		line-height: 1;
		white-space: nowrap;
		text-decoration: none;
		cursor: pointer;
		user-select: none;
		transition:
			background-color var(--duration-fast) var(--ease),
			border-color var(--duration-fast) var(--ease),
			color var(--duration-fast) var(--ease),
			transform var(--duration-fast) var(--ease);
	}

	.button:hover {
		text-decoration: none;
	}

	.button:active:not(:disabled) {
		transform: translateY(1px);
	}

	.button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.sm {
		height: var(--control-height-sm);
		padding: 0 var(--space-3);
		font-size: var(--text-xs);
	}

	.full {
		width: 100%;
	}

	.neutral {
		background: var(--surface-raised);
		border-color: var(--border-strong);
		color: var(--text-strong);
	}

	.neutral:hover:not(:disabled) {
		background: var(--surface-hover);
	}

	.red {
		background: var(--red-tint);
		border-color: var(--red-border);
		color: var(--red-text);
	}

	.red:hover:not(:disabled) {
		background: rgba(255, 40, 40, 0.2);
		color: #ffb0b0;
	}

	.blue {
		background: var(--blue-tint);
		border-color: var(--blue-border);
		color: var(--blue-text);
	}

	.blue:hover:not(:disabled) {
		background: rgba(39, 78, 255, 0.24);
		color: #c0cbff;
	}

	.ghost {
		background: transparent;
		color: var(--text-muted);
	}

	.ghost:hover:not(:disabled) {
		background: var(--surface-hover);
		color: var(--text-strong);
	}
</style>
