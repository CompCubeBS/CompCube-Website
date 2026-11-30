<script lang="ts">
	import { Plus, Power, PowerOff, Search } from '@lucide/svelte';

	import { enhance } from '$app/forms';

	import { MAP_CATEGORY_NAMES, type DifficultyName, type MapCategoryName } from '$lib/client';
	import ActionNotice from '$lib/components/ActionNotice.svelte';
	import Button from '$lib/components/Button.svelte';
	import DifficultyBadge from '$lib/components/DifficultyBadge.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Select from '$lib/components/Select.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import TextInput from '$lib/components/TextInput.svelte';
	import { getI18n } from '$lib/i18n';
	import { duration } from '$lib/utils/format';

	let { data, form } = $props();

	const { t, number } = getI18n();

	// svelte-ignore state_referenced_locally
	let lookup = $state(data.lookup);
	let difficulty = $state<DifficultyName>('ExpertPlus');
	let category = $state<MapCategoryName>('Accuracy');
	let poolIds = $state('');
	let maxScore = $state('');
	let durationSeconds = $state('');

	const preview = $derived(data.preview);

	const difficultyOptions = $derived(
		(preview?.difficulties ?? []).map((diff) => ({ value: diff.difficulty, label: t(`difficulties.${diff.difficulty}`) }))
	);

	const categoryOptions = MAP_CATEGORY_NAMES.map((name) => ({ value: name, label: t(`categories.${name}`) }));

	// a new preview starts on its hardest difficulty
	$effect(() => {
		const diffs = preview?.difficulties ?? [];

		if (diffs.length && !diffs.some((diff) => diff.difficulty === difficulty)) {
			difficulty = diffs[diffs.length - 1]!.difficulty;
		}
	});

	// hash mode needs the score and length, filled from beatsaver but still editable
	$effect(() => {
		const chosen = preview?.difficulties.find((diff) => diff.difficulty === difficulty);

		if (chosen) {
			maxScore = String(chosen.maxScore);
			durationSeconds = String(chosen.seconds);
		}
	});
</script>

<Seo title={t('staff.sections.maps')} noindex />

<ActionNotice result={form} />

<div class="layout">
	<Panel title={t('staff.maps.add')}>
		<form method="GET" class="lookup">
			<TextInput
				name="lookup"
				label={t('staff.maps.lookup')}
				placeholder={t('staff.maps.lookupPlaceholder')}
				icon={Search}
				autocomplete="off"
				spellcheck="false"
				bind:value={lookup}
			/>

			<Button type="submit" variant="neutral">{t('staff.maps.lookupButton')}</Button>
		</form>

		{#if data.lookupFailed}
			<div class="spaced">
				<Notice tone="red">{t('staff.messages.mapNotFound')}</Notice>
			</div>
		{/if}

		{#if preview}
			<div class="preview">
				<div class="cover">
					{#if preview.coverUrl}
						<img src={preview.coverUrl} alt="" />
					{/if}
				</div>

				<div class="info">
					<span class="title">{preview.title}</span>
					<span class="meta">{preview.artist}</span>
					<span class="meta faint">{preview.mapper}</span>

					<div class="tags">
						<Tag tone="blue">{preview.key}</Tag>
						<Tag>{number(Math.round(preview.bpm))} {t('pool.bpm')}</Tag>
					</div>
				</div>
			</div>

			{#if preview.difficulties.length}
				<ul class="diffs">
					{#each preview.difficulties as diff (diff.difficulty)}
						<li class:chosen={diff.difficulty === difficulty}>
							<DifficultyBadge difficulty={diff.difficulty} />
							<span class="tabular">{duration(diff.seconds)}</span>
							<span class="tabular">{number(diff.nps, { maximumFractionDigits: 2 })} {t('pool.nps')}</span>
							<span class="tabular faint">{number(diff.maxScore)}</span>
						</li>
					{/each}
				</ul>

				<form method="POST" action={preview.mode === 'key' ? '?/addByKey' : '?/addByHash'} class="add" use:enhance>
					<input type="hidden" name="key" value={preview.key} />
					<input type="hidden" name="hash" value={preview.hash} />
					<input type="hidden" name="title" value={preview.title} />

					<div class="fields">
						<Select label={t('staff.maps.difficulty')} name="difficulty" options={difficultyOptions} bind:value={difficulty} />
						<Select label={t('staff.maps.category')} name="category" options={categoryOptions} bind:value={category} />
						<TextInput name="poolIds" label={t('staff.maps.pools')} placeholder="1, 2" autocomplete="off" required bind:value={poolIds} />
					</div>

					{#if preview.mode === 'hash'}
						<div class="fields">
							<TextInput name="maxScore" label={t('staff.maps.maxScore')} inputmode="numeric" required bind:value={maxScore} />
							<TextInput name="durationSeconds" label={t('staff.maps.duration')} inputmode="numeric" required bind:value={durationSeconds} />
						</div>
					{/if}

					<div class="submit">
						<Button type="submit" variant="blue" icon={Plus}>{t('staff.maps.addButton')}</Button>
					</div>
				</form>
			{:else}
				<div class="spaced">
					<Notice tone="red">{t('staff.messages.noStandard')}</Notice>
				</div>
			{/if}
		{/if}
	</Panel>

	<Panel title={t('staff.maps.pools')}>
		<form method="POST" action="?/setPool" class="pool" use:enhance>
			<TextInput name="poolId" label={t('staff.maps.poolId')} inputmode="numeric" autocomplete="off" required />

			<div class="pool-buttons">
				<Button type="submit" name="active" value="true" variant="blue" icon={Power}>{t('staff.maps.activate')}</Button>
				<Button type="submit" name="active" value="false" variant="red" icon={PowerOff}>{t('staff.maps.deactivate')}</Button>
			</div>
		</form>
	</Panel>
</div>

<style>
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		gap: var(--space-4);
		align-items: start;
	}

	.lookup {
		display: flex;
		align-items: flex-end;
		gap: var(--space-2);
	}

	.lookup :global(.field) {
		flex: 1;
	}

	.spaced {
		margin-top: var(--space-4);
	}

	.preview {
		display: flex;
		gap: var(--space-4);
		margin-top: var(--space-5);
		padding-top: var(--space-5);
		border-top: var(--border-width) solid var(--border);
	}

	.cover {
		flex-shrink: 0;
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

	.info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.title {
		font-weight: var(--weight-bold);
		color: var(--text-strong);
	}

	.meta {
		font-size: var(--text-sm);
		color: var(--text);
	}

	.faint {
		color: var(--text-faint);
	}

	.tags {
		display: flex;
		gap: var(--space-1);
		margin-top: var(--space-2);
	}

	.diffs {
		display: grid;
		gap: var(--space-1);
		margin: var(--space-4) 0 0;
		padding: 0;
		list-style: none;
	}

	.diffs li {
		display: grid;
		grid-template-columns: 90px 70px 90px 1fr;
		align-items: center;
		justify-items: start;
		gap: var(--space-3);
		padding: var(--space-2) var(--space-3);
		border: var(--border-width) solid var(--border-subtle);
		border-radius: var(--radius);
		font-size: var(--text-sm);
	}

	.diffs li.chosen {
		border-color: var(--blue-border);
		background: var(--blue-tint);
	}

	.add {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin-top: var(--space-5);
	}

	.fields {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-3);
	}

	.submit {
		display: flex;
		justify-content: flex-end;
	}

	.pool {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.pool-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	@media (max-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}

		.fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
