<script lang="ts">
	import { Download, ExternalLink } from '@lucide/svelte';

	import Accordion from '$lib/components/Accordion.svelte';
	import Button from '$lib/components/Button.svelte';
	import PageBar from '$lib/components/PageBar.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Tag from '$lib/components/Tag.svelte';
	import { ServerState } from '$lib/client';
	import { dependencies, gameVersions } from '$lib/config/mod';
	import { site } from '$lib/config/site';
	import { getI18n } from '$lib/i18n';
	import { compareVersions, latestVersion } from '$lib/utils/version';

	let { data } = $props();

	const { t, tm } = getI18n();

	const modVersion = $derived(latestVersion(data.modVersions));
	const acceptedVersions = $derived([...data.modVersions].sort(compareVersions).reverse());
	const installSteps = tm('download.installSteps');
	const howSteps = tm('download.howSteps');
	const faq = tm('download.faqItems');

	const serverState = $derived.by(() => {
		if (!data.status) {
			return 'unreachable' as const;
		}

		return data.status.state === ServerState.Maintenance ? ('maintenance' as const) : ('online' as const);
	});
</script>

<Seo title={t('download.title')} description={t('download.description')} />

<div class="container">
	<PageBar season={data.season}>
		{#snippet actions()}
			{#if modVersion}
				<Tag tone="blue">v{modVersion}</Tag>
			{/if}
		{/snippet}
	</PageBar>

	<div class="grid">
		<Panel title={t('download.versions')} padded={false}>
			<ul class="versions">
				{#each gameVersions as game, index (game.version)}
					<li>
						<div class="version">
							<span class="game">{t('download.gameVersion', { version: game.version })}</span>

							{#if index === 0}
								<Tag tone="green">{t('download.latest')}</Tag>
							{/if}
						</div>

						<Button
							href={game.downloadUrl ?? site.modReleasesUrl}
							external={!game.downloadUrl}
							variant={index === 0 ? 'blue' : 'neutral'}
							size="sm"
							icon={Download}
						>
							{t('download.downloadBuild')}
						</Button>
					</li>
				{/each}
			</ul>

			<div class="versions-foot">
				<div>
					<span class="label">{t('download.modVersion')}</span>
					<span class="value">{modVersion ?? t('download.modVersionUnknown')}</span>
				</div>

				<Button href={site.modReleasesUrl} external variant="ghost" size="sm" icon={ExternalLink} iconAfter>
					{t('download.allReleases')}
				</Button>
			</div>

		</Panel>

		<Panel title={t('download.requirements')}>
			<ul class="deps">
				{#each dependencies as dependency (dependency)}
					<li>{dependency}</li>
				{/each}
			</ul>
		</Panel>
	</div>

	<div class="grid second">
		<Panel title={t('download.install')}>
			<ol class="steps">
				{#each installSteps as step, index (index)}
					<li>
						<span class="number tabular">{index + 1}</span>
						<p>{step}</p>
					</li>
				{/each}
			</ol>
		</Panel>

		<Panel title={t('download.status')}>
			<div class="status {serverState}">
				<span class="light" aria-hidden="true"></span>
				<span class="state">{t(`download.${serverState}`)}</span>
			</div>

			{#if acceptedVersions.length}
				<div class="accepted">
					<span class="label">{t('download.acceptedVersions')}</span>

					<div class="tags">
						{#each acceptedVersions as version (version)}
							<Tag tone="blue">{version}</Tag>
						{/each}
					</div>
				</div>
			{/if}
		</Panel>
	</div>

	<div class="how">
		<Panel title={t('download.howTitle')}>
			<ol class="steps">
				{#each howSteps as step, index (index)}
					<li>
						<span class="number tabular">{index + 1}</span>
						<p>{step}</p>
					</li>
				{/each}
			</ol>
		</Panel>
	</div>

	<div class="faq">
		<Panel title={t('download.faq')} padded={false}>
			<Accordion items={faq} />
		</Panel>
	</div>
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		gap: var(--space-4);
		align-items: start;
	}

	.second {
		margin-top: var(--space-4);
	}

	.versions {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.versions li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--border-width) solid var(--border-subtle);
	}

	.version {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.game {
		font-family: var(--font-display);
		font-size: var(--text-xl);
		font-weight: 900;
		color: var(--text-strong);
	}

	.versions-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-5);
	}

	.label {
		display: block;
		font-size: var(--text-xs);
		font-weight: var(--weight-semibold);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-faint);
	}

	.value {
		font-weight: var(--weight-semibold);
		color: var(--text-strong);
	}



	.deps {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.deps li {
		padding: var(--space-2) var(--space-3);
		background: var(--surface-sunken);
		border: var(--border-width) solid var(--border-subtle);
		border-radius: var(--radius);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		color: var(--text);
	}

	.steps {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.steps li {
		display: flex;
		align-items: flex-start;
		gap: var(--space-4);
	}

	.number {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 30px;
		height: 30px;
		background: var(--surface-raised);
		border: var(--border-width) solid var(--border-strong);
		border-radius: var(--radius);
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 900;
		color: var(--text-strong);
	}

	.steps p {
		padding-top: 3px;
	}

	.faq,
	.how {
		margin-top: var(--space-4);
	}

	.status {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.light {
		width: 14px;
		height: 14px;
		border-radius: var(--radius-sm);
		background: var(--text-faint);
	}

	.online .light {
		background: var(--green);
	}

	.maintenance .light {
		background: var(--yellow);
	}

	.unreachable .light {
		background: var(--red);
	}

	.state {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 900;
		line-height: 1;
		color: var(--text-strong);
		transform: translateY(2px);
	}

	.accepted {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin-top: var(--space-5);
		padding-top: var(--space-5);
		border-top: var(--border-width) solid var(--border);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	@media (max-width: 860px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}

		.deps {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
