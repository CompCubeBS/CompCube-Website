<script lang="ts">
	import { Download, House, ListOrdered, LogIn, Map as MapIcon, Search } from '@lucide/svelte';

	import { page } from '$app/state';

	import AccountMenu from '$lib/components/AccountMenu.svelte';
	import Button from '$lib/components/Button.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import NavLink from '$lib/components/NavLink.svelte';
	import PlayerSearch from '$lib/components/PlayerSearch.svelte';
	import { getI18n } from '$lib/i18n';
	import type { Viewer } from '$lib/types';

	interface Props {
		viewer: Viewer | null;
	}

	let { viewer }: Props = $props();

	const { t } = getI18n();

	let links = $state([
		{ href: '/', label: 'nav.home', icon: House },
	]);

	if (page.data.canViewStagingContent){
		links = links.concat([{ href: '/leaderboard', label: 'nav.leaderboard', icon: ListOrdered },
			{ href: '/pool', label: 'nav.pool', icon: MapIcon },
			{ href: '/download', label: 'nav.download', icon: Download }]);
	}

	function isActive(href: string): boolean {
		const path = page.url.pathname;

		return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
	}

	const loginHref = $derived(`/auth/login?returnTo=${encodeURIComponent(page.url.pathname + page.url.search)}`);
</script>

<header class="navbar">
	<a class="brand" href="/" aria-label="CompCube">
		<Logo size="34px" />
		<span class="wordmark">COMPCUBE</span>
	</a>

	<nav aria-label={t('nav.mainNavigation')}>
		{#each links as link (link.href)}
			<NavLink href={link.href} label={t(link.label)} icon={link.icon} active={isActive(link.href)} hideLabelOnMobile />
		{/each}
	</nav>

	<div class="account">
		<div class="search-field">
			<PlayerSearch />
		</div>

		<a class="search-link" href="/search" aria-label={t('search.title')}>
			<Search size={18} strokeWidth={2.2} />
		</a>

		{#if viewer}
			<AccountMenu {viewer} />
		{:else}
			<Button href={loginHref} variant="blue" size="sm" icon={LogIn} reload>
				{t('nav.login')}
			</Button>
		{/if}
	</div>
</header>

<style>
	.navbar {
		position: sticky;
		top: 0;
		z-index: var(--z-nav);
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--space-6);
		height: var(--nav-height);
		padding: 0 var(--nav-padding);
		background: var(--surface-nav);
		border-bottom: var(--border-width) solid var(--border-subtle);
		backdrop-filter: blur(10px);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		justify-self: start;
		color: var(--text-strong);
		text-decoration: none;
	}

	.wordmark {
		font-family: var(--font-beatsaber);
		font-size: 2rem;
		font-weight: 300;
		line-height: 1;
		letter-spacing: 0.01em;
		/* the condensed face sits a little high */
		transform: translateY(2px);
	}

	nav {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: var(--space-1);
	}

	.account {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-3);
		justify-self: end;
	}

	.search-link {
		display: none;
		align-items: center;
		justify-content: center;
		width: 34px;
		height: 34px;
		border-radius: var(--radius);
		color: var(--text-muted);
	}

	.search-link:hover {
		background: var(--surface-hover);
		color: var(--text-strong);
	}

	@media (max-width: 1240px) {
		.wordmark {
			display: none;
		}
	}

	@media (max-width: 1000px) {
		.search-field {
			display: none;
		}

		.search-link {
			display: inline-flex;
		}
	}

	@media (max-width: 720px) {
		.navbar {
			gap: var(--space-2);
		}

		nav {
			gap: 0;
		}
	}
</style>
