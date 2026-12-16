<script lang="ts">
	import { Plus } from '@lucide/svelte';

	import { enhance } from '$app/forms';

	import ActionNotice from '$lib/components/ActionNotice.svelte';
	import Button from '$lib/components/Button.svelte';
	import DifficultyBadge from '$lib/components/DifficultyBadge.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import TextInput from '$lib/components/TextInput.svelte';
	import { getI18n } from '$lib/i18n';
	import { duration } from '$lib/utils/format';

	let { data, form } = $props();

	const { t, number } = getI18n();
</script>

<Seo title={t('staff.sections.pooling')} noindex />

<ActionNotice result={form} />

{#if data.failed}
	<div class="notice">
		<Notice tone="red">{t('staff.messages.failed')}</Notice>
	</div>
{/if}

<Panel title={t('staff.pooling.qualified')} padded={false}>
	{#snippet actions()}
		<Tag>{number(data.qualified.length)}</Tag>
	{/snippet}

	{#if data.qualified.length}
		<ul class="list">
			{#each data.qualified as map (map.guid)}
				<li>
					<div class="cover">
						{#if map.coverUrl}
							<img src={map.coverUrl} alt="" loading="lazy" />
						{/if}
					</div>

					<div class="info">
						<span class="title">{map.title}</span>
						<span class="meta">{map.artist}{map.mapper ? `, ${map.mapper}` : ''}</span>

						<div class="tags">
							<DifficultyBadge difficulty={map.difficulty} />
							<Tag>{t(`categories.${map.category}`)}</Tag>
							<Tag>{duration(map.seconds)}</Tag>
						</div>
					</div>

					<form method="POST" action="?/assign" class="assign" use:enhance>
						<input type="hidden" name="guid" value={map.guid} />
						<input type="hidden" name="title" value={map.title} />

						<TextInput name="pool" label={t('staff.pooling.pool')} hideLabel placeholder={t('staff.pooling.pool')} inputmode="numeric" required />
						<Button type="submit" variant="blue" size="sm" icon={Plus}>{t('staff.pooling.assign')}</Button>
					</form>

					<form method="POST" action="?/discard" class="discard" use:enhance>
						<input type="hidden" name="guid" value={map.guid} />
						<input type="hidden" name="title" value={map.title} />

						<Button type="submit" variant="red" size="sm">Discard</Button>
					</form>
				</li>
			{/each}
		</ul>
	{:else}
		<EmptyState text={t('staff.pooling.empty')} />
	{/if}
</Panel>

<style>
	.notice {
		margin-bottom: var(--space-4);
	}

	.list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 64px minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-4);
		padding: var(--space-3) var(--space-5);
	}

	li + li {
		border-top: var(--border-width) solid var(--border-subtle);
	}

	.cover {
		width: 64px;
		height: 64px;
		overflow: hidden;
		background: var(--surface-raised);
		border-radius: var(--radius);
	}

	.cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.title {
		overflow: hidden;
		font-weight: var(--weight-bold);
		color: var(--text-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.meta {
		overflow: hidden;
		font-size: var(--text-sm);
		color: var(--text-muted);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-1);
	}

	.assign {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.assign :global(.field) {
		width: 90px;
	}

	@media (max-width: 720px) {
		li {
			grid-template-columns: 56px minmax(0, 1fr);
		}

		.assign {
			grid-column: 1 / -1;
		}
	}
</style>
