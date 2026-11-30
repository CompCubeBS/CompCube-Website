<script lang="ts">
	import { House, RotateCcw } from '@lucide/svelte';

	import { page } from '$app/state';

	import Button from '$lib/components/Button.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { getI18n } from '$lib/i18n';

	const { t, tm } = getI18n();

	const reasons = tm('auth.errorReasons') as Record<string, string>;
	const reason = $derived(reasons[page.url.searchParams.get('reason') ?? ''] ?? t('auth.errorText'));
</script>

<Seo title={t('auth.errorTitle')} noindex />

<div class="container narrow">
	<div class="wrap">
		<Panel>
			<div class="content">
				<Logo variant="grey" size="56px" />
				<h1>{t('auth.errorTitle')}</h1>
				<p>{reason}</p>

				<div class="actions">
					<Button href="/auth/login" variant="blue" icon={RotateCcw} reload>{t('auth.tryAgain')}</Button>
					<Button href="/" variant="neutral" icon={House}>{t('auth.home')}</Button>
				</div>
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

	h1 {
		font-size: var(--text-3xl);
	}

	p {
		max-width: 440px;
		color: var(--text-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
		margin-top: var(--space-3);
	}
</style>
