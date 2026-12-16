<script lang="ts">
	import '@fontsource-variable/exo-2';
	import '../app.css';

	import { page } from '$app/state';

	import Background from '$lib/components/Background.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Navbar from '$lib/components/Navbar.svelte';
	import Notice from '$lib/components/Notice.svelte';
	import { createTranslator, setI18n } from '$lib/i18n';
	import type { BackgroundVariant } from '$lib/types';

	let { data, children } = $props();

	// locale only changes on a full reload, so reading it once is fine
	// svelte-ignore state_referenced_locally
	const { t } = setI18n(createTranslator(data.locale));

	const backgrounds: [string, BackgroundVariant][] = [
		['/leaderboard', 'leaderboard'],
		['/pool', 'pool'],
		['/staff', 'staff'],
		['/download', 'download'],
		['/user', 'profile']
	];

	const variant = $derived.by<BackgroundVariant>(() => {
		const path = page.url.pathname;

		if (path === '/') {
			return 'home';
		}

		return backgrounds.find(([prefix]) => path.startsWith(prefix))?.[1] ?? 'plain';
	});

	let bgImage = $derived(page.data.bgImage);

	// the c# api adds linkRequired after login when the account is banned
	let linkNoticeDismissed = $state(false);
	const showLinkNotice = $derived(page.url.searchParams.get('linkRequired') === 'true' && !linkNoticeDismissed);
</script>

<Background {bgImage}/>

<div class="shell">
<!--	<Navbar viewer={data.viewer} />-->

	<!-- {#if data.sample}
		<div class="container notice">
			<Notice tone="blue">{t('notices.sample')}</Notice>
		</div>
	{/if} -->

	{#if showLinkNotice}
		<div class="container notice">
			<Notice tone="red" onDismiss={() => (linkNoticeDismissed = true)}>
				{t('notices.banned')}
			</Notice>
		</div>
	{/if}

	<main>
		{@render children()}
	</main>

<!--	<Footer />-->
</div>

<style>
	.shell {
		position: relative;
		z-index: var(--z-content);
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	main {
		flex: 1;
	}

	.notice {
		margin-top: var(--space-4);
	}
</style>
