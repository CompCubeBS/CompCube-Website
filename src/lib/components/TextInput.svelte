<script lang="ts">
	import type { Component } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'value'> {
		value?: string;
		label?: string;
		hint?: string;
		error?: string;
		icon?: Component<{ size?: number | string; strokeWidth?: number | string }>;
		hideLabel?: boolean;
	}

	let { value = $bindable(''), label, hint, error, icon: Icon, hideLabel = false, id, ...rest }: Props = $props();

	const fallbackId = $props.id();
	const inputId = $derived(id ?? `input-${fallbackId}`);
</script>

<div class="field" class:invalid={Boolean(error)}>
	{#if label}
		<label for={inputId} class:visually-hidden={hideLabel}>{label}</label>
	{/if}

	<div class="control">
		{#if Icon}
			<span class="icon">
				<Icon size={16} strokeWidth={2.2} />
			</span>
		{/if}

		<input
			id={inputId}
			class:with-icon={Boolean(Icon)}
			bind:value
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={hint || error ? `${inputId}-hint` : undefined}
			{...rest}
		/>
	</div>

	{#if error || hint}
		<p id="{inputId}-hint" class="hint">{error ?? hint}</p>
	{/if}
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
	}

	label {
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.control {
		position: relative;
		display: flex;
		align-items: center;
	}

	.icon {
		position: absolute;
		left: var(--space-3);
		display: inline-flex;
		color: var(--text-faint);
		pointer-events: none;
	}

	input {
		width: 100%;
		height: var(--control-height);
		padding: 0 var(--space-3);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		color: var(--text-strong);
		font-size: var(--text-sm);
		transition:
			border-color var(--duration-fast) var(--ease),
			background-color var(--duration-fast) var(--ease);
	}

	input.with-icon {
		padding-left: calc(var(--space-3) + 16px + var(--space-2));
	}

	input::placeholder {
		color: var(--text-faint);
	}

	input:hover {
		border-color: var(--border-strong);
	}

	input:focus {
		outline: none;
		border-color: var(--blue-border);
		background: var(--bg-deepest);
	}

	input:focus-visible {
		box-shadow: none;
	}

	.invalid input {
		border-color: var(--red-border);
	}

	.hint {
		font-size: var(--text-xs);
		color: var(--text-faint);
	}

	.invalid .hint {
		color: var(--red-text);
	}
</style>
