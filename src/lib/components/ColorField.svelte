<script lang="ts">
	interface Props {
		value: string;
		label: string;
		name?: string;
	}

	let { value = $bindable('#5468d4'), label, name }: Props = $props();

	const uid = $props.id();

	// muted picks that sit well on the dark theme
	const presets = ['#d35656', '#d68a45', '#d4a447', '#4fae7b', '#45a8a8', '#5a9fd6', '#5468d4', '#9a6fd6', '#c46aa5', '#949ba4'];

	const valid = $derived(/^#[0-9a-f]{6}$/i.test(value));
</script>

<div class="color-field">
	<label for="{uid}-hex">{label}</label>

	<div class="row">
		<span class="preview" style:background={valid ? value : 'transparent'} aria-hidden="true"></span>
		<input id="{uid}-hex" {name} bind:value maxlength="7" spellcheck="false" autocomplete="off" class:invalid={!valid} />
	</div>

	<div class="presets">
		{#each presets as preset (preset)}
			<button
				type="button"
				class:on={preset.toLowerCase() === value.toLowerCase()}
				style:background={preset}
				aria-label={preset}
				onclick={() => (value = preset)}
			></button>
		{/each}
	</div>
</div>

<style>
	.color-field {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	label {
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.row {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.preview {
		flex-shrink: 0;
		width: var(--control-height);
		height: var(--control-height);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius);
	}

	input {
		width: 120px;
		height: var(--control-height);
		padding: 0 var(--space-3);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		color: var(--text-strong);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
	}

	input:focus {
		outline: none;
		border-color: var(--blue-border);
	}

	input.invalid {
		border-color: var(--red-border);
	}

	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-1);
	}

	.presets button {
		width: 22px;
		height: 22px;
		border: 2px solid transparent;
		border-radius: var(--radius-sm);
		cursor: pointer;
	}

	.presets button.on {
		border-color: var(--text-strong);
	}
</style>
