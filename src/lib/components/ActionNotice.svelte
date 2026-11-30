<script lang="ts">
	import Notice from '$lib/components/Notice.svelte';
	import { getI18n, type MessageKey } from '$lib/i18n';

	interface Props {
		// the object a staff form action returns
		result: { ok: boolean; message: string; params?: Record<string, string | number> } | null | undefined;
	}

	let { result }: Props = $props();

	const { t } = getI18n();

	let dismissed = $state(false);

	// a new result shows again even after dismissing the last one
	$effect(() => {
		void result;
		dismissed = false;
	});
</script>

{#if result && !dismissed}
	<div class="action-notice">
		<Notice tone={result.ok ? 'blue' : 'red'} onDismiss={() => (dismissed = true)}>
			{t(`staff.messages.${result.message}` as MessageKey, result.params)}
		</Notice>
	</div>
{/if}

<style>
	.action-notice {
		margin-bottom: var(--space-4);
	}
</style>
