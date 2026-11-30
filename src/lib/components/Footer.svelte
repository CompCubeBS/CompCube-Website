<script lang="ts">
	import { site } from '$lib/config/site';
	import { getI18n } from '$lib/i18n';

	import BetaBadge from '$lib/components/BetaBadge.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import NavLink from '$lib/components/NavLink.svelte';

	const { t } = getI18n();

	const year = new Date().getFullYear();
</script>

<footer class="footer">
	<div class="inner">
		<nav class="links" aria-label="Footer">
			<NavLink tone="footer" href={site.githubUrl} label={t('footer.github')} external />

			{#if site.discordUrl}
				<NavLink tone="footer" href={site.discordUrl} label={t('footer.discord')} external />
			{/if}

			<NavLink tone="footer" href="/download" label={t('footer.download')} />
			<NavLink tone="footer" href="/privacy" label={t('footer.privacy')} />
			<NavLink tone="footer" href="/terms" label={t('footer.terms')} />
		</nav>

		<div class="meta">
			<span class="mark">
				<Logo variant="grey" size="16px" />
				<span>{t('footer.copyright', { year })}</span>
			</span>

			<BetaBadge />
		</div>

		<p class="disclaimer">{t('footer.disclaimer')}</p>
	</div>
</footer>

<style>
	.footer {
		position: relative;
		z-index: var(--z-content);
		margin-top: var(--space-16);
		background: var(--surface-nav);
		border-top: var(--border-width) solid var(--border-subtle);
	}

	.inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		max-width: var(--content-width);
		margin: 0 auto;
		padding: var(--space-6) var(--gutter) var(--space-8);
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-1);
	}

	.meta {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-xs);
		color: var(--text-faint);
	}

	.mark {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}

	.disclaimer {
		max-width: 520px;
		font-size: var(--text-xs);
		color: var(--text-faint);
		text-align: center;
	}
</style>
