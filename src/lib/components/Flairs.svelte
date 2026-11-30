<script lang="ts">
	import type { Flair } from '$lib/client';

	import Tag from '$lib/components/Tag.svelte';

	interface Props {
		flairs: Flair[];
		max?: number;
	}

	let { flairs, max = 3 }: Props = $props();
</script>

{#if flairs.length}
	<span class="flairs">
		{#each flairs.slice(0, max) as flair (flair.guid)}
			<Tag color={flair.badgeColor}>{flair.badgeName}</Tag>
		{/each}
	</span>
{/if}

<style>
	.flairs {
		display: inline-flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}
</style>
