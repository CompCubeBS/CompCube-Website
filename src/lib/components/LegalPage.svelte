<script lang="ts">
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import { getI18n } from '$lib/i18n';

	interface Props {
		document: 'privacy' | 'terms';
		// bump this when the text changes
		updated: string;
	}

	let { document, updated }: Props = $props();

	const { t, tm, date } = getI18n();

	// svelte-ignore state_referenced_locally
	const content = tm(`legal.${document}`);
</script>

<Seo title={content.title} description={content.description} />

<div class="container narrow">
	<div class="spacer"></div>

	<Panel tag="article" title={content.title}>
		<p class="updated">{t('legal.updated', { date: date(updated) })}</p>
		<p class="intro">{content.intro}</p>

		{#each content.sections as section (section.title)}
			<section>
				<h2>{section.title}</h2>

				<ul>
					{#each section.items as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			</section>
		{/each}

		<p class="contact">{t('legal.contact')}</p>
	</Panel>
</div>

<style>
	.spacer {
		height: var(--space-6);
	}

	.updated {
		margin-bottom: var(--space-4);
		font-size: var(--text-xs);
		color: var(--text-faint);
	}

	.intro {
		color: var(--text);
	}

	section {
		margin-top: var(--space-8);
	}

	h2 {
		font-size: var(--text-xl);
	}

	ul {
		display: grid;
		gap: var(--space-2);
		margin: var(--space-3) 0 0;
		padding-left: var(--space-5);
		color: var(--text-muted);
	}

	li::marker {
		color: var(--text-faint);
	}

	.contact {
		margin-top: var(--space-8);
		padding-top: var(--space-5);
		border-top: var(--border-width) solid var(--border);
		font-size: var(--text-sm);
		color: var(--text-muted);
	}
</style>
