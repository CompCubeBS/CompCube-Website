<script lang="ts">
	import { page } from '$app/state';

	import { absoluteUrl, site } from '$lib/config/site';
	import { getI18n } from '$lib/i18n';

	interface Props {
		title?: string;
		description?: string;
		image?: string;
		// large for the og banner, small for square images like avatars
		card?: 'large' | 'small';
		type?: 'website' | 'profile';
		noindex?: boolean;
	}

	let { title, description, image = '/og.png', card = 'large', type = 'website', noindex = false }: Props = $props();

	const { t } = getI18n();

	const fullTitle = $derived(title ? t('meta.titleTemplate', { title }) : t('meta.homeTitle'));
	const text = $derived(description ?? t('meta.description'));
	const canonical = $derived(absoluteUrl(page.url.pathname));
	const imageUrl = $derived(absoluteUrl(image));
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={text} />
	<link rel="canonical" href={canonical} />
	<meta name="theme-color" content={site.themeColor} />

	{#if noindex}
		<meta name="robots" content="noindex" />
	{/if}

	<meta property="og:site_name" content={t('meta.siteName')} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title ?? t('meta.homeTitle')} />
	<meta property="og:description" content={text} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:locale" content="en_US" />

	{#if card === 'large'}
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
	{/if}

	<meta name="twitter:card" content={card === 'large' ? 'summary_large_image' : 'summary'} />
	<meta name="twitter:title" content={title ?? t('meta.homeTitle')} />
	<meta name="twitter:description" content={text} />
	<meta name="twitter:image" content={imageUrl} />
</svelte:head>
