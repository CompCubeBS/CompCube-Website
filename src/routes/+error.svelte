<script lang="ts">
	import { House } from '@lucide/svelte';

	import { page } from '$app/state';

	import Button from '$lib/components/Button.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { getI18n } from '$lib/i18n';

	const { t } = getI18n();

	const copy = $derived.by(() => {
		if (page.error?.message === 'player_not_found') {
			return { title: t('profile.notFoundTitle'), text: t('profile.notFound') };
		}

		if (page.error?.message === 'staff_only') {
			return { title: t('errors.staffOnlyTitle'), text: t('errors.staffOnly') };
		}

		if (page.error?.message === 'api_unavailable') {
			return { title: t('errors.genericTitle'), text: t('common.apiDown') };
		}

		if (page.status === 404) {
			return { title: t('errors.notFoundTitle'), text: t('errors.notFound') };
		}

		return { title: t('errors.genericTitle'), text: t('errors.generic') };
	});
</script>

<Seo title={copy.title} description={copy.text} noindex />

<div class="container narrow">
	<div class="wrap">
		<Panel>
			<div class="content">
				<span class="code tabular">{page.status}</span>
				<Logo variant="grey" size="48px" />
				<h1>{copy.title}</h1>
				<p>{copy.text}</p>
				<Button href="/" variant="neutral" icon={House}>{t('errors.home')}</Button>
			</div>
		</Panel>
	</div>
</div>

<style>
	.wrap {
		padding-top: var(--space-16);
	}

	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-6) 0;
		text-align: center;
	}

	.code {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 900;
		color: var(--text-faint);
	}

	h1 {
		font-size: var(--text-3xl);
	}

	p {
		max-width: 440px;
		margin-bottom: var(--space-3);
		color: var(--text-muted);
	}
</style>
