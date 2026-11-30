<script lang="ts" generics="T extends string | number">
	import { Check, ChevronDown } from '@lucide/svelte';

	interface Option {
		value: T;
		label: string;
	}

	interface Props {
		options: Option[];
		value: T;
		label?: string;
		hideLabel?: boolean;
		// renders a hidden input so the select works inside plain forms
		name?: string;
		onchange?: (value: T) => void;
	}

	let { options, value = $bindable(), label, hideLabel = false, name, onchange }: Props = $props();

	const uid = $props.id();

	let open = $state(false);
	let highlighted = $state(0);
	let root: HTMLDivElement | undefined = $state();
	let trigger: HTMLButtonElement | undefined = $state();
	let list: HTMLUListElement | undefined = $state();

	const selected = $derived(options.find((option) => option.value === value) ?? options[0]);

	function show() {
		open = true;
		highlighted = Math.max(0, options.findIndex((option) => option.value === value));
		queueMicrotask(() => list?.focus());
	}

	function hide(refocus = true) {
		open = false;

		if (refocus) {
			trigger?.focus();
		}
	}

	function choose(option: Option) {
		value = option.value;
		onchange?.(option.value);
		hide();
	}

	function onTriggerKey(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			show();
		}
	}

	function onListKey(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				highlighted = (highlighted + 1) % options.length;
				break;
			case 'ArrowUp':
				event.preventDefault();
				highlighted = (highlighted - 1 + options.length) % options.length;
				break;
			case 'Home':
				event.preventDefault();
				highlighted = 0;
				break;
			case 'End':
				event.preventDefault();
				highlighted = options.length - 1;
				break;
			case 'Enter':
			case ' ': {
				event.preventDefault();
				const option = options[highlighted];

				if (option) {
					choose(option);
				}

				break;
			}
			case 'Escape':
				event.preventDefault();
				hide();
				break;
			case 'Tab':
				hide(false);
				break;
		}
	}

	function onWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) {
			hide(false);
		}
	}
</script>

<svelte:window onclick={onWindowClick} />

<div class="select" bind:this={root}>
	{#if label}
		<span id="{uid}-label" class="label" class:visually-hidden={hideLabel}>{label}</span>
	{/if}

	{#if name}
		<input type="hidden" {name} value={String(value)} />
	{/if}

	<button
		bind:this={trigger}
		type="button"
		class="trigger"
		class:open
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-labelledby={label ? `${uid}-label ${uid}-value` : undefined}
		onclick={() => (open ? hide() : show())}
		onkeydown={onTriggerKey}
	>
		<span id="{uid}-value">{selected?.label}</span>
		<ChevronDown size={16} strokeWidth={2.2} />
	</button>

	{#if open}
		<ul
			bind:this={list}
			class="options"
			role="listbox"
			tabindex="-1"
			aria-labelledby={label ? `${uid}-label` : undefined}
			aria-activedescendant="{uid}-option-{highlighted}"
			onkeydown={onListKey}
		>
			{#each options as option, index (option.value)}
				<li
					id="{uid}-option-{index}"
					role="option"
					class:highlighted={index === highlighted}
					aria-selected={option.value === value}
					onclick={() => choose(option)}
					onkeydown={() => {}}
					onpointermove={() => (highlighted = index)}
				>
					<span>{option.label}</span>

					{#if option.value === value}
						<Check size={14} strokeWidth={2.5} />
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.select {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 140px;
	}

	.label {
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}

	.trigger {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		height: var(--control-height);
		padding: 0 var(--space-3);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		color: var(--text-strong);
		font-size: var(--text-sm);
		cursor: pointer;
		transition: border-color var(--duration-fast) var(--ease);
	}

	.trigger:hover {
		border-color: var(--border-strong);
	}

	.trigger :global(svg) {
		color: var(--text-muted);
		transition: transform var(--duration) var(--ease);
	}

	.trigger.open {
		border-color: var(--blue-border);
	}

	.trigger.open :global(svg) {
		transform: rotate(180deg);
	}

	.options {
		position: absolute;
		top: calc(100% + var(--space-1));
		left: 0;
		right: 0;
		z-index: var(--z-dropdown);
		margin: 0;
		padding: var(--space-1);
		list-style: none;
		background: var(--surface-solid);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius);
		box-shadow: var(--shadow-raised);
		outline: none;
	}

	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-sm);
		font-size: var(--text-sm);
		color: var(--text);
		cursor: pointer;
	}

	li.highlighted {
		background: var(--surface-hover);
		color: var(--text-strong);
	}

	li[aria-selected='true'] {
		color: var(--blue-text);
	}
</style>
