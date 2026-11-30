<script lang="ts">
	import type { CompetitiveInfo } from '$lib/client';

	import { getI18n } from '$lib/i18n';

	interface Props {
		seasons: CompetitiveInfo[];
	}

	let { seasons }: Props = $props();

	const { t, number } = getI18n();

	const width = 640;
	const height = 220;
	const pad = { top: 20, right: 24, bottom: 32, left: 52 };

	const sorted = $derived([...seasons].sort((a, b) => a.season - b.season));

	// a little headroom so the line never touches the frame
	const range = $derived.by(() => {
		const values = sorted.map((entry) => entry.elo);
		const min = Math.min(...values);
		const max = Math.max(...values);
		const spread = Math.max(100, max - min);

		return {
			min: Math.max(0, Math.floor((min - spread * 0.2) / 50) * 50),
			max: Math.ceil((max + spread * 0.2) / 50) * 50
		};
	});

	const ticks = $derived.by(() => {
		const step = (range.max - range.min) / 3;

		return [0, 1, 2, 3].map((i) => Math.round(range.min + step * i));
	});

	function x(index: number): number {
		const inner = width - pad.left - pad.right;

		return sorted.length === 1 ? pad.left + inner / 2 : pad.left + (inner * index) / (sorted.length - 1);
	}

	function y(value: number): number {
		const inner = height - pad.top - pad.bottom;

		return pad.top + inner - ((value - range.min) / (range.max - range.min || 1)) * inner;
	}

	const path = $derived(sorted.map((entry, index) => `${index === 0 ? 'M' : 'L'}${x(index)},${y(entry.elo)}`).join(' '));

	let hovered = $state<number | null>(null);

	const active = $derived(hovered === null ? null : sorted[hovered]);
</script>

<figure class="chart">
	<svg viewBox="0 0 {width} {height}" role="img" aria-label={t('profile.chartLabel')}>
		{#each ticks as tick (tick)}
			<line class="grid" x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} />
			<text class="axis" x={pad.left - 10} y={y(tick)} text-anchor="end" dominant-baseline="middle">{number(tick)}</text>
		{/each}

		{#each sorted as entry, index (entry.season)}
			<text class="axis" x={x(index)} y={height - 10} text-anchor="middle">{t('common.season', { season: entry.season })}</text>
		{/each}

		{#if active && hovered !== null}
			<line class="crosshair" x1={x(hovered)} x2={x(hovered)} y1={pad.top} y2={height - pad.bottom} />
		{/if}

		<path class="line" d={path} />

		{#each sorted as entry, index (entry.season)}
			<g
				class="point"
				class:active={hovered === index}
				role="button"
				tabindex="0"
				aria-label="{t('common.season', { season: entry.season })}: {number(entry.elo)} {t('common.mmr')}, #{entry.rank}"
				onpointerenter={() => (hovered = index)}
				onpointerleave={() => (hovered = null)}
				onfocus={() => (hovered = index)}
				onblur={() => (hovered = null)}
			>
				<!-- larger invisible target than the mark -->
				<circle class="hit" cx={x(index)} cy={y(entry.elo)} r="16" />
				<circle class="dot" cx={x(index)} cy={y(entry.elo)} r="5" />
			</g>
		{/each}
	</svg>

	{#if active && hovered !== null}
		<div
			class="tooltip"
			style:left="{(x(hovered) / width) * 100}%"
			style:top="{(y(active.elo) / height) * 100}%"
		>
			<strong>{t('common.season', { season: active.season })}</strong>
			<span class="tabular">{number(active.elo)} {t('common.mmr')}</span>
			<span class="tabular muted">{t('common.rank')} #{active.rank}</span>
		</div>
	{/if}
</figure>

<style>
	.chart {
		position: relative;
		margin: 0;
	}

	svg {
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.grid {
		stroke: var(--border-subtle);
		stroke-width: 1;
	}

	.axis {
		fill: var(--text-faint);
		font-size: 12px;
		font-family: var(--font-body);
	}

	.crosshair {
		stroke: var(--border-strong);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}

	.line {
		fill: none;
		stroke: var(--blue-text);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	.point {
		cursor: default;
		outline: none;
	}

	.hit {
		fill: transparent;
	}

	.dot {
		fill: var(--blue-text);
		stroke: var(--surface-solid);
		stroke-width: 2;
		transition: r var(--duration-fast) var(--ease);
	}

	.point.active .dot {
		r: 7;
	}

	.tooltip {
		position: absolute;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: var(--space-2) var(--space-3);
		background: var(--bg-deepest);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius);
		font-size: var(--text-xs);
		color: var(--text);
		white-space: nowrap;
		pointer-events: none;
		transform: translate(-50%, calc(-100% - 12px));
	}

	strong {
		color: var(--text-strong);
	}

	.muted {
		color: var(--text-muted);
	}
</style>
