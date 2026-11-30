<script lang="ts">
	import { Search } from '@lucide/svelte';

	import { goto } from '$app/navigation';

	import Avatar from '$lib/components/Avatar.svelte';
	import { getI18n } from '$lib/i18n';

	interface Result {
		platformId: string;
		username: string;
		avatarUrl: string;
		rank: number | null;
		mmr: number | null;
	}

	const { t, number } = getI18n();

	const uid = $props.id();

	let query = $state('');
	let results = $state<Result[]>([]);
	let open = $state(false);
	let highlighted = $state(-1);
	let root: HTMLFormElement | undefined = $state();
	let input: HTMLInputElement | undefined = $state();

	let timer: ReturnType<typeof setTimeout> | undefined;
	let controller: AbortController | undefined;

	function onInput() {
		clearTimeout(timer);
		highlighted = -1;

		const q = query.trim();

		if (q.length < 2) {
			results = [];
			open = false;
			return;
		}

		// small delay so we do not search on every keystroke
		timer = setTimeout(async () => {
			controller?.abort();
			controller = new AbortController();

			try {
				const response = await fetch(`/search/players?q=${encodeURIComponent(q)}`, { signal: controller.signal });

				results = response.ok ? await response.json() : [];
				open = true;
			} catch {
				// aborted by a newer search
			}
		}, 180);
	}

	function reset() {
		query = '';
		results = [];
		open = false;
		highlighted = -1;
		input?.blur();
	}

	function onKey(event: KeyboardEvent) {
		if (!open || !results.length) {
			return;
		}

		if (event.key === 'ArrowDown') {
			event.preventDefault();
			highlighted = (highlighted + 1) % results.length;
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			highlighted = (highlighted - 1 + results.length) % results.length;
		} else if (event.key === 'Escape') {
			open = false;
		}
	}

	function onSubmit(event: SubmitEvent) {
		const chosen = results[highlighted];

		event.preventDefault();

		if (chosen) {
			goto(`/user/${chosen.platformId}`);
		} else if (query.trim()) {
			goto(`/search?q=${encodeURIComponent(query.trim())}`);
		}

		reset();
	}

	function onWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) {
			open = false;
		}
	}
</script>

<svelte:window onclick={onWindowClick} />

<form class="search" method="GET" action="/search" role="search" bind:this={root} onsubmit={onSubmit}>
	<label for="{uid}-input" class="visually-hidden">{t('search.title')}</label>

	<span class="icon">
		<Search size={16} strokeWidth={2.2} />
	</span>

	<input
		bind:this={input}
		id="{uid}-input"
		name="q"
		type="search"
		autocomplete="off"
		spellcheck="false"
		placeholder={t('search.placeholder')}
		role="combobox"
		aria-expanded={open}
		aria-controls="{uid}-list"
		aria-autocomplete="list"
		aria-activedescendant={highlighted >= 0 ? `${uid}-option-${highlighted}` : undefined}
		bind:value={query}
		oninput={onInput}
		onkeydown={onKey}
		onfocus={() => (open = results.length > 0)}
	/>

	{#if open}
		<div class="panel" id="{uid}-list" role="listbox">
			{#each results as result, index (result.platformId)}
				<a
					id="{uid}-option-{index}"
					role="option"
					aria-selected={index === highlighted}
					class:highlighted={index === highlighted}
					href="/user/{result.platformId}"
					onclick={reset}
					onpointermove={() => (highlighted = index)}
				>
					<Avatar src={result.avatarUrl} name={result.username} size={28} />
					<span class="name">{result.username}</span>

					{#if result.rank !== null}
						<span class="rank tabular">#{number(result.rank)}</span>
					{/if}
				</a>
			{:else}
				<p class="empty">{t('search.empty')}</p>
			{/each}

			<a class="all" href="/search?q={encodeURIComponent(query.trim())}" onclick={reset}>
				{t('search.allResults')}
			</a>
		</div>
	{/if}
</form>

<style>
	.search {
		position: relative;
		width: 260px;
		margin: 0;
	}

	.icon {
		position: absolute;
		top: 50%;
		left: var(--space-3);
		display: inline-flex;
		color: var(--text-faint);
		transform: translateY(-50%);
		pointer-events: none;
	}

	input {
		width: 100%;
		height: 34px;
		padding: 0 var(--space-3) 0 calc(var(--space-3) + 16px + var(--space-2));
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		color: var(--text-strong);
		font-size: var(--text-sm);
		transition:
			border-color var(--duration-fast) var(--ease),
			background-color var(--duration-fast) var(--ease);
	}

	input::placeholder {
		color: var(--text-faint);
	}

	input::-webkit-search-cancel-button {
		display: none;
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

	.panel {
		position: absolute;
		top: calc(100% + var(--space-2));
		left: 0;
		right: 0;
		z-index: var(--z-dropdown);
		padding: var(--space-1);
		background: var(--surface-solid);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius);
		box-shadow: var(--shadow-raised);
	}

	.panel a {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2);
		border-radius: var(--radius-sm);
		color: var(--text);
		text-decoration: none;
	}

	.panel a.highlighted,
	.panel a:hover {
		background: var(--surface-hover);
		text-decoration: none;
	}

	.name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rank {
		font-size: var(--text-xs);
		color: var(--text-muted);
	}

	.empty {
		padding: var(--space-3) var(--space-2);
		font-size: var(--text-sm);
		color: var(--text-muted);
	}

	.panel a.all {
		justify-content: center;
		margin-top: var(--space-1);
		border-top: var(--border-width) solid var(--border);
		border-radius: 0 0 var(--radius-sm) var(--radius-sm);
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		color: var(--blue-text);
	}

	@media (max-width: 1100px) {
		.search {
			width: 200px;
		}
	}
</style>
