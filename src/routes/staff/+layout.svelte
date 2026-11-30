<script lang="ts">
	import { page } from '$app/state';

	import PageBar from '$lib/components/PageBar.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { getI18n } from '$lib/i18n';

	let { data, children } = $props();

	const { t } = getI18n();
</script>

<div class="container">
	<PageBar season={data.season}>
		{#snippet actions()}
			{#each data.viewer?.roles ?? [] as role (role)}
				<Tag tone="blue">{t(`staff.roles.${role}`)}</Tag>
			{/each}
		{/snippet}
	</PageBar>

	<nav class="tabs" aria-label={t('nav.staff')}>
		{#each data.sections as section (section)}
			{@const active = page.url.pathname.startsWith(`/staff/${section}`)}

			<a href="/staff/{section}" class:active aria-current={active ? 'page' : undefined}>
				{t(`staff.sections.${section}`)}
			</a>
		{/each}
	</nav>

	{@render children()}
</div>

<style>
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-bottom: var(--space-5);
		padding: var(--space-1);
		background: var(--surface);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-lg);
	}

	.tabs a {
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		color: var(--text-muted);
		text-decoration: none;
	}

	.tabs a:hover {
		background: var(--surface-hover);
		color: var(--text-strong);
	}

	.tabs a.active {
		background: var(--blue-tint);
		color: var(--blue-text);
	}
</style>
