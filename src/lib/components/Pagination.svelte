<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';

	import { getI18n } from '$lib/i18n';

	interface Props {
		page: number;
		// when known, the bar shows first, last and a window around the current page
		totalPages?: number | null;
		hasMore: boolean;
		// builds the link for a page so navigation works without javascript
		href: (page: number) => string;
	}

	let { page, totalPages = null, hasMore, href }: Props = $props();

	const { t } = getI18n();

	const WINDOW = 2;

	// numbers to show, null marks a gap
	const items = $derived.by<(number | null)[]>(() => {
		if (!totalPages) {
			const list: number[] = [];

			for (let p = Math.max(1, page - WINDOW * 2); p <= page; p++) {
				list.push(p);
			}

			if (hasMore) {
				list.push(page + 1);
			}

			return list;
		}

		const wanted = new Set<number>([1, totalPages]);

		for (let p = page - WINDOW; p <= page + WINDOW; p++) {
			if (p >= 1 && p <= totalPages) {
				wanted.add(p);
			}
		}

		// show a full run near the edges instead of a gap of one page
		if (page <= WINDOW + 3) {
			for (let p = 1; p <= Math.min(totalPages, WINDOW * 2 + 3); p++) wanted.add(p);
		}

		if (page >= totalPages - WINDOW - 2) {
			for (let p = Math.max(1, totalPages - WINDOW * 2 - 2); p <= totalPages; p++) wanted.add(p);
		}

		const sorted = [...wanted].sort((a, b) => a - b);
		const list: (number | null)[] = [];

		sorted.forEach((p, index) => {
			const previous = sorted[index - 1];

			if (previous !== undefined && p - previous > 1) {
				list.push(null);
			}

			list.push(p);
		});

		return list;
	});

	const hasNext = $derived(totalPages ? page < totalPages : hasMore);
</script>

<nav class="pagination" aria-label={t('common.page', { page })}>
	{#if page > 1}
		<a class="step" href={href(page - 1)} rel="prev">
			<ChevronLeft size={16} strokeWidth={2.2} />
			<span>{t('common.previous')}</span>
		</a>
	{:else}
		<span class="step disabled" aria-hidden="true">
			<ChevronLeft size={16} strokeWidth={2.2} />
			<span>{t('common.previous')}</span>
		</span>
	{/if}

	<div class="pages">
		{#each items as p, index (p ?? `gap-${index}`)}
			{#if p === null}
				<span class="more" aria-hidden="true">...</span>
			{:else}
				<a class="number tabular" class:current={p === page} href={href(p)} aria-current={p === page ? 'page' : undefined}>
					{p}
				</a>
			{/if}
		{/each}

		{#if !totalPages && hasMore}
			<span class="more" aria-hidden="true">...</span>
		{/if}
	</div>

	{#if hasNext}
		<a class="step" href={href(page + 1)} rel="next">
			<span>{t('common.next')}</span>
			<ChevronRight size={16} strokeWidth={2.2} />
		</a>
	{:else}
		<span class="step disabled" aria-hidden="true">
			<span>{t('common.next')}</span>
			<ChevronRight size={16} strokeWidth={2.2} />
		</span>
	{/if}
</nav>

<style>
	.pagination {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
	}

	.pages {
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}

	.step,
	.number {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		height: var(--control-height-sm);
		padding: 0 var(--space-3);
		background: var(--surface-raised);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		color: var(--text);
		text-decoration: none;
		transition:
			background-color var(--duration-fast) var(--ease),
			border-color var(--duration-fast) var(--ease);
	}

	.number {
		min-width: var(--control-height-sm);
		padding: 0 var(--space-2);
	}

	.step:hover:not(.disabled),
	.number:hover {
		background: var(--surface-hover);
		text-decoration: none;
	}

	.number.current {
		background: var(--blue-tint);
		border-color: var(--blue-border);
		color: var(--blue-text);
	}

	.disabled {
		opacity: 0.4;
	}

	.more {
		padding: 0 var(--space-1);
		color: var(--text-faint);
	}

	@media (max-width: 640px) {
		.step span {
			display: none;
		}

		.pages {
			flex-wrap: wrap;
			justify-content: center;
		}
	}
</style>
