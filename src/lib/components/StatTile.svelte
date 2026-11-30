<script lang="ts">
	interface Props {
		label: string;
		value: string | number;
		// optional small line under the value
		note?: string;
		tone?: 'neutral' | 'red' | 'blue';
	}

	let { label, value, note, tone = 'neutral' }: Props = $props();
</script>

<div class="tile {tone}">
	<span class="label">{label}</span>
	<span class="value tabular">{value}</span>

	{#if note}
		<span class="note">{note}</span>
	{/if}
</div>

<style>
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		padding: var(--space-4);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border-subtle);
		border-radius: var(--radius);
		min-width: 0;
	}

	.label {
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	.value {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 900;
		line-height: 1.1;
		color: var(--text-strong);
	}

	.red .value {
		color: var(--red-text);
	}

	.blue .value {
		color: var(--blue-text);
	}

	.note {
		font-size: var(--text-xs);
		color: var(--text-muted);
	}
</style>
