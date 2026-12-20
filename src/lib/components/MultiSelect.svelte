<script lang="ts" generics="T extends string | number">
	import { Check, ChevronDown, X } from '@lucide/svelte';

	interface Option {
		value: T;
		label: string;
	}

	interface Props {
		options: Option[];
		value?: T[];
		label?: string;
		// renders hidden inputs so the select works inside plain forms
		name?: string;
		onchange?: (value: T[]) => void;
	}

	let { options, value = $bindable<T[]>([]), label, name, onchange }: Props = $props();

	const uid = $props.id();

	let open = $state(false);
	let query = $state('');
	let highlighted = $state(0);
	let root: HTMLDivElement | undefined = $state();
	let input: HTMLInputElement | undefined = $state();
	let list: HTMLUListElement | undefined = $state();

	const selectedSet = $derived(new Set(value));
	const selectedOptions = $derived(options.filter((option) => selectedSet.has(option.value)));
	const filteredOptions = $derived.by(() => {
		const trimmed = query.trim().toLowerCase();

		if (!trimmed) {
			return options;
		}

		return options.filter((option) => option.label.toLowerCase().includes(trimmed));
	});

	function setHighlighted(index: number) {
		highlighted = index;
		list?.children[index]?.scrollIntoView({ block: 'nearest' });
	}

	function show() {
		if (!open) {
			open = true;
			highlighted = Math.max(0, filteredOptions.findIndex((option) => selectedSet.has(option.value)));
			queueMicrotask(() => {
				list?.children[highlighted]?.scrollIntoView({ block: 'nearest' });
			});
		}

		input?.focus();
	}

	function hide(refocus = false) {
		open = false;
		query = '';

		if (refocus) {
			input?.focus();
		}
	}

	function toggle(option: Option) {
		const next = selectedSet.has(option.value)
			? value.filter((item) => item !== option.value)
			: [...value, option.value];

		value = next;
		onchange?.(next);
	}

	function remove(optionValue: T) {
		const next = value.filter((item) => item !== optionValue);
		value = next;
		onchange?.(next);
	}

	function onInput() {
		open = true;
		highlighted = 0;
	}

	function onInputKey(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				if (!open) {
					show();
				} else if (filteredOptions.length) {
					setHighlighted((highlighted + 1) % filteredOptions.length);
				}
				break;
			case 'ArrowUp':
				event.preventDefault();
				if (!open) {
					show();
				} else if (filteredOptions.length) {
					setHighlighted((highlighted - 1 + filteredOptions.length) % filteredOptions.length);
				}
				break;
			case 'Home':
				if (open && filteredOptions.length) {
					event.preventDefault();
					setHighlighted(0);
				}
				break;
			case 'End':
				if (open && filteredOptions.length) {
					event.preventDefault();
					setHighlighted(filteredOptions.length - 1);
				}
				break;
			case 'Enter': {
				if (!open) {
					event.preventDefault();
					show();
					break;
				}

				const option = filteredOptions[highlighted];
				if (option) {
					event.preventDefault();
					toggle(option);
				}
				break;
			}
			case 'Backspace':
				if (!query && value.length) {
					remove(value[value.length - 1]!);
				}
				break;
			case 'Escape':
				if (open) {
					event.preventDefault();
					hide(true);
				}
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
		<span id="{uid}-label" class="visually-hidden">{label}</span>
	{/if}

	{#if name}
		{#each value as item (item)}
			<input type="hidden" {name} value={String(item)} />
		{/each}
	{/if}

	<div class="anchor" class:open>
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="trigger" class:open onclick={() => show()}>
			<div class="value">
				{#each selectedOptions as option (option.value)}
					<span class="pill">
						<span class="pill-label">{option.label}</span>
						<button
							type="button"
							class="pill-remove"
							aria-label="Remove {option.label}"
							onmousedown={(event) => event.preventDefault()}
							onclick={(event) => {
								event.stopPropagation();
								remove(option.value);
							}}
						>
							<X size={12} strokeWidth={2.5} />
						</button>
					</span>
				{/each}

				<input
					bind:this={input}
					type="text"
					class="search"
					role="combobox"
					autocomplete="off"
					placeholder={selectedOptions.length ? '' : label}
					aria-autocomplete="list"
					aria-expanded={open}
					aria-controls="{uid}-list"
					aria-labelledby={label ? `${uid}-label` : undefined}
					aria-activedescendant={open && filteredOptions.length ? `${uid}-option-${highlighted}` : undefined}
					bind:value={query}
					onfocus={() => show()}
					oninput={onInput}
					onkeydown={onInputKey}
				/>
			</div>

			<button
				type="button"
				class="toggle"
				tabindex="-1"
				aria-label={open ? 'Close options' : 'Open options'}
				onmousedown={(event) => event.preventDefault()}
				onclick={(event) => {
					event.stopPropagation();
					if (open) {
						hide(true);
					} else {
						show();
					}
				}}
			>
				<ChevronDown class="chevron" size={16} strokeWidth={2.2} />
			</button>
		</div>

		{#if open}
			<ul
				bind:this={list}
				id="{uid}-list"
				class="options"
				role="listbox"
				aria-multiselectable="true"
				aria-labelledby={label ? `${uid}-label` : undefined}
			>
				{#each filteredOptions as option, index (option.value)}
					{@const isSelected = selectedSet.has(option.value)}
					<li
						id="{uid}-option-{index}"
						role="option"
						class:highlighted={index === highlighted}
						aria-selected={isSelected}
						onmousedown={(event) => event.preventDefault()}
						onclick={() => toggle(option)}
						onkeydown={() => {}}
						onpointermove={() => (highlighted = index)}
					>
						<span>{option.label}</span>

						{#if isSelected}
							<Check size={14} strokeWidth={2.5} />
						{/if}
					</li>
				{:else}
					<li class="empty" role="presentation">No matches</li>
				{/each}
			</ul>
		{/if}
	</div>
</div>

<style>
	.select {
		position: relative;
		width: 240px;
		max-width: 100%;
		height: var(--control-height);
	}

	.anchor {
		position: relative;
		width: 100%;
	}

	.anchor.open {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: var(--z-dropdown);
	}

	.trigger {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		min-height: var(--control-height);
		padding: var(--space-1) var(--space-2) var(--space-1) var(--space-3);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		color: var(--text-strong);
		font-size: var(--text-sm);
		cursor: text;
		transition: border-color var(--duration-fast) var(--ease);
	}

	.trigger:hover {
		border-color: var(--border-strong);
	}

	.trigger.open,
	.trigger:focus-within {
		border-color: var(--blue-border);
	}

	.trigger.open {
		align-items: flex-start;
		padding-top: 7px;
		padding-bottom: 7px;
		box-shadow: var(--shadow-raised);
	}

	.value {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		align-items: center;
		align-content: flex-start;
		gap: var(--space-1);
		min-width: 0;
		max-height: 22px;
		overflow: hidden;
	}

	.trigger.open .value {
		max-height: calc(22px * 3 + var(--space-1) * 2);
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.search {
		flex: 1;
		min-width: 48px;
		height: 22px;
		padding: 0;
		background: transparent;
		border: none;
		color: var(--text-strong);
		font-size: var(--text-sm);
		outline: none;
	}

	.search:focus-visible {
		box-shadow: none;
	}

	.search::placeholder {
		color: var(--text-muted);
	}

	.pill {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		max-width: 100%;
		height: 22px;
		padding: 0 4px 0 var(--space-2);
		background: var(--blue-tint);
		border: var(--border-width) solid var(--blue-border);
		border-radius: 999px;
		color: var(--blue-text);
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		line-height: 1;
		white-space: nowrap;
	}

	.pill-label {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.pill-remove {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 16px;
		height: 16px;
		padding: 0;
		background: none;
		border: none;
		border-radius: 999px;
		color: inherit;
		cursor: pointer;
		opacity: 0.75;
		transition: opacity var(--duration-fast) var(--ease);
	}

	.pill-remove:hover {
		opacity: 1;
	}

	.toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		height: 22px;
		padding: 2px;
		background: none;
		border: none;
		color: var(--text-muted);
		cursor: pointer;
	}

	.trigger :global(.chevron) {
		color: var(--text-muted);
		transition: transform var(--duration) var(--ease);
	}

	.trigger.open :global(.chevron) {
		transform: rotate(180deg);
	}

	.options {
		max-height: 240px;
		overflow-y: auto;
		overscroll-behavior: contain;
		margin: var(--space-1) 0 0;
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

	li.empty {
		color: var(--text-muted);
		cursor: default;
	}
</style>
