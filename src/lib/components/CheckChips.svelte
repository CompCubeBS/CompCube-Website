<script lang="ts">
	import { Check } from '@lucide/svelte';

	interface Option {
		value: string;
		label: string;
		// optional swatch, used for flairs
		color?: string;
	}

	interface Props {
		options: Option[];
		value: string[];
		label: string;
		// hidden inputs with this name carry the picks in a plain form
		name?: string;
	}

	let { options, value = $bindable([]), label, name }: Props = $props();

	function toggle(option: string) {
		value = value.includes(option) ? value.filter((entry) => entry !== option) : [...value, option];
	}
</script>

<fieldset class="check-chips">
	<legend>{label}</legend>

	<div class="chips">
		{#each options as option (option.value)}
			{@const on = value.includes(option.value)}

			<button type="button" role="checkbox" aria-checked={on} class:on onclick={() => toggle(option.value)}>
				<span class="box" aria-hidden="true">
					{#if on}
						<Check size={12} strokeWidth={3} />
					{/if}
				</span>

				{#if option.color}
					<span class="swatch" style:background={option.color}></span>
				{/if}

				{option.label}
			</button>
		{/each}
	</div>

	{#if name}
		{#each value as entry (entry)}
			<input type="hidden" {name} value={entry} />
		{/each}
	{/if}
</fieldset>

<style>
	.check-chips {
		margin: 0;
		padding: 0;
		border: none;
		min-width: 0;
	}

	legend {
		margin-bottom: var(--space-1);
		padding: 0;
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		height: var(--control-height-sm);
		padding: 0 var(--space-3) 0 var(--space-2);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		color: var(--text-muted);
		cursor: pointer;
	}

	button:hover {
		border-color: var(--border-strong);
		color: var(--text-strong);
	}

	button.on {
		border-color: var(--blue-border);
		color: var(--text-strong);
	}

	.box {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 16px;
		height: 16px;
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius-sm);
		color: var(--text-strong);
	}

	.on .box {
		background: var(--blue);
		border-color: var(--blue);
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
	}
</style>
