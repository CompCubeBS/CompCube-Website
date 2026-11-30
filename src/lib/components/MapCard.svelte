<script lang="ts">
	import { Download, ExternalLink } from '@lucide/svelte';

	import DifficultyBadge from '$lib/components/DifficultyBadge.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { getI18n } from '$lib/i18n';
	import type { PoolMap } from '$lib/types';
	import { duration } from '$lib/utils/format';

	interface Props {
		map: PoolMap;
	}

	let { map }: Props = $props();

	const { t, number } = getI18n();
</script>

<article class="map">
	<div class="cover">
		{#if map.coverUrl}
			<img src={map.coverUrl} alt="" loading="lazy" decoding="async" />
		{/if}
	</div>

	<div class="body">
		<div class="heading">
			<h3 title={map.title}>{map.title}</h3>

			{#if map.subTitle}
				<span class="sub">{map.subTitle}</span>
			{/if}
		</div>

		<p class="artist">{map.artist}</p>

		{#if map.mapper}
			<p class="mapper">{t('pool.mappedBy', { mapper: map.mapper })}</p>
		{/if}

		<div class="tags">
			<DifficultyBadge difficulty={map.difficulty} />

			{#if map.category}
				<Tag>{t(`categories.${map.category}`)}</Tag>
			{/if}
		</div>

		<dl class="stats">
			{#if map.seconds}
				<div>
					<dt>{t('pool.length')}</dt>
					<dd class="tabular">{duration(map.seconds)}</dd>
				</div>
			{/if}

			{#if map.bpm}
				<div>
					<dt>{t('pool.bpm')}</dt>
					<dd class="tabular">{number(Math.round(map.bpm))}</dd>
				</div>
			{/if}

			{#if map.nps}
				<div>
					<dt>{t('pool.nps')}</dt>
					<dd class="tabular">{number(map.nps, { maximumFractionDigits: 2 })}</dd>
				</div>
			{/if}

			{#if map.njs}
				<div>
					<dt>{t('pool.njs')}</dt>
					<dd class="tabular">{number(map.njs)}</dd>
				</div>
			{/if}
		</dl>
	</div>

	{#if map.key}
		<div class="links">
			<a href="https://beatsaver.com/maps/{map.key}" target="_blank" rel="noopener noreferrer" aria-label={t('pool.beatsaver')} title={t('pool.beatsaver')}>
				<ExternalLink size={16} strokeWidth={2.2} />
			</a>

			<a href="beatsaver://{map.key}" aria-label={t('pool.oneClick')} title={t('pool.oneClick')}>
				<Download size={16} strokeWidth={2.2} />
			</a>
		</div>
	{/if}
</article>

<style>
	.map {
		position: relative;
		display: grid;
		grid-template-columns: 96px minmax(0, 1fr);
		gap: var(--space-4);
		padding: var(--space-4);
		background: var(--surface);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-lg);
		transition: border-color var(--duration-fast) var(--ease);
	}

	.map:hover {
		border-color: var(--border-strong);
	}

	.cover {
		width: 96px;
		height: 96px;
		overflow: hidden;
		background: var(--surface-raised);
		border-radius: var(--radius);
	}

	.cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		padding-right: 36px;
	}

	.heading {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
		min-width: 0;
	}

	h3 {
		overflow: hidden;
		font-family: var(--font-body);
		font-size: var(--text-base);
		font-weight: var(--weight-bold);
		letter-spacing: 0;
		line-height: 1.3;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.sub {
		overflow: hidden;
		font-size: var(--text-xs);
		color: var(--text-faint);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.artist {
		overflow: hidden;
		font-size: var(--text-sm);
		color: var(--text);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.mapper {
		overflow: hidden;
		font-size: var(--text-xs);
		color: var(--text-muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-2);
	}

	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4);
		margin: var(--space-3) 0 0;
	}

	.stats div {
		display: flex;
		flex-direction: column;
	}

	dt {
		font-size: 0.6875rem;
		font-weight: var(--weight-semibold);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	dd {
		margin: 0;
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
	}

	.links {
		position: absolute;
		top: var(--space-3);
		right: var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.links a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 30px;
		height: 30px;
		border-radius: var(--radius);
		color: var(--text-muted);
	}

	.links a:hover {
		background: var(--surface-hover);
		color: var(--text-strong);
	}
</style>
