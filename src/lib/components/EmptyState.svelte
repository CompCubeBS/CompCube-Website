<script lang="ts">
	import type { Snippet } from 'svelte';

	import Logo from '$lib/components/Logo.svelte';

	interface Props {
		text: string;
		children?: Snippet;
	}

	let { text, children }: Props = $props();
</script>

<div class="empty">
	<Logo variant="grey" size="40px" />
	<p>{text}</p>

	{#if children}
		<div class="extra">
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-10) var(--space-6);
		text-align: center;
		opacity: 0.9;
	}

	.empty :global(img) {
		opacity: 0.35;
	}

	p {
		max-width: 380px;
		font-size: var(--text-sm);
		color: var(--text-muted);
	}
</style>
