<script lang="ts">
	interface Props {
		label: string;
		value: string | number;
		tone?: 'neutral' | 'red' | 'blue';
	}

	let { label, value, tone = 'neutral' }: Props = $props();
</script>

<div class="tile {tone}">
	<span class="label">{label}</span>
	<span class="seperator">|</span>
	<span class="value tabular">{value}</span>
</div>

<style>
	.tile {
		display: inline;
		flex-direction: row;
		gap: var(--space-2);
		padding: 0;
		padding-left: var(--space-2);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border-subtle);
		border-radius: var(--radius);
		min-width: 0;
	}

	.label {
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	.value {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		color: var(--text-strong);
		letter-spacing: 0.06em;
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
