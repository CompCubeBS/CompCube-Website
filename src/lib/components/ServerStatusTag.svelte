<script lang="ts">
	import { ServerState, type ServerStatus } from '$lib/client';

	import Tag from '$lib/components/Tag.svelte';
	import { getI18n } from '$lib/i18n';

	interface Props {
		status: ServerStatus | null;
	}

	let { status }: Props = $props();

	const { t } = getI18n();
</script>

{#if !status}
	<Tag>
		<span class="dot unknown"></span>
		{t('home.serverUnknown')}
	</Tag>
{:else if status.state === ServerState.Maintenance}
	<Tag tone="yellow">
		<span class="dot"></span>
		{t('home.serverMaintenance')}
	</Tag>
{:else}
	<Tag tone="green">
		<span class="dot"></span>
		{t('home.serverOnline')}
	</Tag>
{/if}

<style>
	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: currentColor;
	}

	.dot.unknown {
		opacity: 0.6;
	}
</style>
