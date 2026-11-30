<script lang="ts">
	interface Props {
		src?: string | null;
		name: string;
		size?: number;
	}

	let { src, name, size = 32 }: Props = $props();

	let failed = $state(false);

	const initial = $derived(name.trim().charAt(0).toUpperCase() || '?');

	// a fresh src gets another chance to load
	$effect(() => {
		void src;
		failed = false;
	});
</script>

<span class="avatar" style:width="{size}px" style:height="{size}px" style:font-size="{Math.round(size * 0.42)}px">
	{#if src && !failed}
		<img {src} alt="" loading="lazy" decoding="async" onerror={() => (failed = true)} />
	{:else}
		<span aria-hidden="true">{initial}</span>
	{/if}
</span>

<style>
	.avatar {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		overflow: hidden;
		border-radius: var(--radius);
		background: var(--surface-raised);
		color: var(--text-muted);
		font-weight: var(--weight-bold);
		line-height: 1;
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
</style>
