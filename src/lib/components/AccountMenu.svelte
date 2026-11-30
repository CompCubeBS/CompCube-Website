<script lang="ts">
	import { LogOut, Shield, User } from '@lucide/svelte';

	import { page } from '$app/state';

	import Avatar from '$lib/components/Avatar.svelte';
	import { getI18n } from '$lib/i18n';
	import type { Viewer } from '$lib/types';

	interface Props {
		viewer: Viewer;
	}

	let { viewer }: Props = $props();

	const { t } = getI18n();

	let open = $state(false);
	let root: HTMLDivElement | undefined = $state();

	function onWindowClick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) {
			open = false;
		}
	}

	function onKey(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			open = false;
		}
	}
</script>

<svelte:window onclick={onWindowClick} onkeydown={onKey} />

<div class="menu" bind:this={root}>
	<button
		type="button"
		class="trigger"
		class:open
		aria-haspopup="menu"
		aria-expanded={open}
		aria-label={t('nav.account')}
		onclick={() => (open = !open)}
	>
		<Avatar src={viewer.avatarUrl} name={viewer.username} size={34} />
	</button>

	{#if open}
		<div class="panel" role="menu">
			<div class="who">
				<span class="name">{viewer.username}</span>
			</div>

			{#if viewer.platformId}
				<a role="menuitem" class="item" href="/user/{viewer.platformId}" onclick={() => (open = false)}>
					<User size={16} strokeWidth={2.2} />
					{t('nav.profile')}
				</a>
			{/if}

			{#if viewer.roles.length}
				<a role="menuitem" class="item" href="/staff" onclick={() => (open = false)}>
					<Shield size={16} strokeWidth={2.2} />
					{t('nav.staff')}
				</a>
			{/if}

			<form method="POST" action="/auth/logout">
				<input type="hidden" name="returnTo" value={page.url.pathname} />

				<button role="menuitem" type="submit" class="item danger">
					<LogOut size={16} strokeWidth={2.2} />
					{t('nav.logout')}
				</button>
			</form>
		</div>
	{/if}
</div>

<style>
	.menu {
		position: relative;
	}

	.trigger {
		display: flex;
		padding: 2px;
		background: none;
		border: var(--border-width) solid transparent;
		border-radius: var(--radius-lg);
		cursor: pointer;
		transition: border-color var(--duration-fast) var(--ease);
	}

	.trigger:hover,
	.trigger.open {
		border-color: var(--border-strong);
	}

	.panel {
		position: absolute;
		top: calc(100% + var(--space-2));
		right: 0;
		z-index: var(--z-dropdown);
		width: 220px;
		padding: var(--space-1);
		background: var(--surface-solid);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius);
		box-shadow: var(--shadow-raised);
	}

	.who {
		padding: var(--space-2) var(--space-3) var(--space-3);
		margin-bottom: var(--space-1);
		border-bottom: var(--border-width) solid var(--border);
	}

	.name {
		display: block;
		overflow: hidden;
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	form {
		margin: 0;
	}

	.item {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		width: 100%;
		padding: var(--space-2) var(--space-3);
		background: none;
		border: none;
		border-radius: var(--radius-sm);
		color: var(--text);
		font-size: var(--text-sm);
		text-align: left;
		text-decoration: none;
		cursor: pointer;
	}

	.item:hover {
		background: var(--surface-hover);
		color: var(--text-strong);
		text-decoration: none;
	}

	.danger:hover {
		color: var(--red-text);
	}
</style>
