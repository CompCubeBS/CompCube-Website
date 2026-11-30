<script lang="ts">
	import { Plus } from '@lucide/svelte';
	import { slide } from 'svelte/transition';

	interface Item {
		q: string;
		a: string;
	}

	interface Props {
		items: Item[];
	}

	let { items }: Props = $props();

	const uid = $props.id();

	let openIndex = $state<number | null>(null);

	function toggle(index: number) {
		openIndex = openIndex === index ? null : index;
	}
</script>

<div class="accordion">
	{#each items as item, index (item.q)}
		{@const open = openIndex === index}

		<div class="item" class:open>
			<h3>
				<button
					type="button"
					id="{uid}-q-{index}"
					aria-expanded={open}
					aria-controls="{uid}-a-{index}"
					onclick={() => toggle(index)}
				>
					<span>{item.q}</span>
					<Plus size={18} strokeWidth={2.2} />
				</button>
			</h3>

			{#if open}
				<div id="{uid}-a-{index}" class="answer" role="region" aria-labelledby="{uid}-q-{index}" transition:slide={{ duration: 180 }}>
					<p>{item.a}</p>
				</div>
			{/if}
		</div>
	{/each}
</div>

<style>
	.accordion {
		display: flex;
		flex-direction: column;
	}

	.item {
		border-bottom: var(--border-width) solid var(--border);
	}

	.item:last-child {
		border-bottom: none;
	}

	h3 {
		font-family: var(--font-body);
		font-size: var(--text-base);
		font-weight: var(--weight-semibold);
		letter-spacing: 0;
	}

	button {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		width: 100%;
		padding: var(--space-4) var(--space-5);
		background: none;
		border: none;
		color: var(--text-strong);
		text-align: left;
		cursor: pointer;
		transition: background-color var(--duration-fast) var(--ease);
	}

	button:hover {
		background: var(--surface-hover);
	}

	button :global(svg) {
		flex-shrink: 0;
		color: var(--text-muted);
		transition: transform var(--duration) var(--ease);
	}

	.open button :global(svg) {
		transform: rotate(45deg);
		color: var(--blue-text);
	}

	.answer p {
		padding: 0 var(--space-5) var(--space-5);
		color: var(--text-muted);
		font-size: var(--text-sm);
	}
</style>
