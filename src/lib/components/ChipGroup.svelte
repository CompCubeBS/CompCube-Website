<script lang="ts" generics="T extends string">
	interface Option {
		value: T;
		label: string;
	}

	interface Props {
		options: Option[];
		// null means everything is shown
		value: T | null;
		allLabel: string;
		label: string;
		onchange?: (value: T | null) => void;
	}

	let { options, value = $bindable(), allLabel, label, onchange }: Props = $props();

	function pick(next: T | null) {
		value = next;
		onchange?.(next);
	}
</script>

<div class="chips" role="radiogroup" aria-label={label}>
	<button type="button" role="radio" aria-checked={value === null} class:on={value === null} onclick={() => pick(null)}>
		{allLabel}
	</button>

	{#each options as option (option.value)}
		<button
			type="button"
			role="radio"
			aria-checked={value === option.value}
			class:on={value === option.value}
			onclick={() => pick(option.value)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style>
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	button {
		height: var(--control-height-sm);
		padding: 0 var(--space-3);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		color: var(--text-muted);
		cursor: pointer;
		transition:
			background-color var(--duration-fast) var(--ease),
			border-color var(--duration-fast) var(--ease),
			color var(--duration-fast) var(--ease);
	}

	button:hover {
		border-color: var(--border-strong);
		color: var(--text-strong);
	}

	button.on {
		background: var(--blue-tint);
		border-color: var(--blue-border);
		color: var(--blue-text);
	}
</style>
