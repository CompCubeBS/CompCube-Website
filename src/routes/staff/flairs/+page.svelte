<script lang="ts">
	import { Pencil, Plus, Save, Trash2, X } from '@lucide/svelte';

	import { enhance } from '$app/forms';

	import type { Flair } from '$lib/client';
	import ActionNotice from '$lib/components/ActionNotice.svelte';
	import Button from '$lib/components/Button.svelte';
	import CheckChips from '$lib/components/CheckChips.svelte';
	import ColorField from '$lib/components/ColorField.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import TextInput from '$lib/components/TextInput.svelte';
	import { getI18n } from '$lib/i18n';

	let { data, form } = $props();

	const { t } = getI18n();

	const permissionOptions = $derived(data.permissions.map((permission) => ({ value: permission, label: permission })));

	// the form on the right creates a flair, or edits the one picked from the list
	let editing = $state<Flair | null>(null);
	let name = $state('');
	let color = $state('#5468d4');
	let permissions = $state<string[]>([]);
	let confirmDelete = $state<string | null>(null);

	function edit(flair: Flair) {
		editing = flair;
		name = flair.badgeName;
		color = flair.badgeColor;
		permissions = [...flair.permissions];
	}

	function reset() {
		editing = null;
		name = '';
		color = '#5468d4';
		permissions = [];
	}

	// clear the form once the server accepted it
	$effect(() => {
		if (form?.ok) {
			reset();
			confirmDelete = null;
		}
	});
</script>

<Seo title={t('staff.sections.flairs')} noindex />

<ActionNotice result={form} />

{#if data.failed}
	<div class="notice">
		<Notice tone="red">{t('staff.messages.failed')}</Notice>
	</div>
{/if}

<div class="layout">
	<Panel title={t('staff.flairs.list')} padded={false}>
		{#if data.flairs.length}
			<ul class="list">
				{#each data.flairs as flair (flair.guid)}
					<li class:editing={editing?.guid === flair.guid}>
						<div class="flair">
							<Tag color={flair.badgeColor}>{flair.badgeName}</Tag>

							<div class="permissions">
								{#each flair.permissions as permission (permission)}
									<span class="permission">{permission}</span>
								{:else}
									<span class="permission faint">{t('staff.flairs.noPermissions')}</span>
								{/each}
							</div>
						</div>

						<div class="row-actions">
							<Button variant="ghost" size="sm" icon={Pencil} onclick={() => edit(flair)}>{t('staff.flairs.edit')}</Button>

							{#if confirmDelete === flair.guid}
								<form method="POST" action="?/delete" use:enhance>
									<input type="hidden" name="guid" value={flair.guid} />
									<input type="hidden" name="name" value={flair.badgeName} />
									<Button type="submit" variant="red" size="sm" icon={Trash2}>{t('staff.flairs.confirmDelete')}</Button>
								</form>
							{:else}
								<Button variant="ghost" size="sm" icon={Trash2} onclick={() => (confirmDelete = flair.guid)}>{t('staff.flairs.delete')}</Button>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<EmptyState text={t('staff.flairs.empty')} />
		{/if}
	</Panel>

	<Panel title={editing ? t('staff.flairs.editTitle', { name: editing.badgeName }) : t('staff.flairs.create')}>
		<form method="POST" action={editing ? '?/update' : '?/create'} class="form" use:enhance>
			{#if editing}
				<input type="hidden" name="guid" value={editing.guid} />
			{/if}

			<TextInput name="name" label={t('staff.flairs.name')} maxlength={32} autocomplete="off" required bind:value={name} />
			<ColorField name="color" label={t('staff.flairs.color')} bind:value={color} />
			<CheckChips name="permissions" label={t('staff.flairs.permissions')} options={permissionOptions} bind:value={permissions} />

			<div class="preview">
				<Tag color={/^#[0-9a-f]{6}$/i.test(color) ? color : undefined}>{name || t('staff.flairs.name')}</Tag>
			</div>

			<div class="buttons">
				{#if editing}
					<Button variant="ghost" icon={X} onclick={reset}>{t('staff.flairs.cancel')}</Button>
					<Button type="submit" variant="blue" icon={Save}>{t('staff.flairs.save')}</Button>
				{:else}
					<Button type="submit" variant="blue" icon={Plus}>{t('staff.flairs.createButton')}</Button>
				{/if}
			</div>
		</form>
	</Panel>
</div>

<style>
	.notice {
		margin-bottom: var(--space-4);
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 380px;
		gap: var(--space-4);
		align-items: start;
	}

	.list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
	}

	li + li {
		border-top: var(--border-width) solid var(--border-subtle);
	}

	li.editing {
		background: var(--blue-tint);
	}

	.flair {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
		min-width: 0;
	}

	.permissions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.permission {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--text-muted);
	}

	.faint {
		color: var(--text-faint);
	}

	.row-actions {
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}

	.row-actions form {
		margin: 0;
	}

	.form {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.preview {
		padding: var(--space-3);
		background: var(--surface-sunken);
		border-radius: var(--radius);
	}

	.buttons {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-2);
	}

	@media (max-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
