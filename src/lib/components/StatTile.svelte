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
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border-subtle);
		border-radius: var(--radius);
		display: flex;
		flex-direction: row;
		justify-content: flex-start;
		gap: var(--space-2);
		align-items: center;
		height: 25px;
		padding: var(--space-3);
		width: fit-content;
		max-width: 100%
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

		transform: translateY(1px);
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
