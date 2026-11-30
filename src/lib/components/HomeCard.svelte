<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import { onDestroy } from 'svelte';

	import Logo from '$lib/components/Logo.svelte';
	import type { CardMedia } from '$lib/config/home';

	interface Props {
		href: string;
		title: string;
		action: string;
		media?: CardMedia;
		// logo colour shown when no image has been set yet
		fallback?: 'red' | 'blue' | 'grey';
	}

	let { href, title, action, media = {}, fallback = 'grey' }: Props = $props();

	const SLIDE_MS = 480;

	let active = $state(false);
	let gifSrc = $state<string | null>(null);
	let clearTimer: ReturnType<typeof setTimeout> | undefined;

	function enter() {
		active = true;
		clearTimeout(clearTimer);

		// mounting a fresh img makes the gif start from its first frame
		if (media.gif && !gifSrc) {
			gifSrc = media.gif;
		}
	}

	function leave() {
		active = false;
		clearTimeout(clearTimer);

		// keep it until the cover has slid back down
		clearTimer = setTimeout(() => {
			if (!active) {
				gifSrc = null;
			}
		}, SLIDE_MS);
	}

	onDestroy(() => clearTimeout(clearTimer));
</script>

<a
	class="card"
	class:active
	{href}
	style:--slide="{SLIDE_MS}ms"
	onpointerenter={enter}
	onpointerleave={leave}
	onfocus={enter}
	onblur={leave}
>
	<div class="still" aria-hidden="true">
		{#if media.image}
			<img src={media.image} alt="" loading="lazy" decoding="async" />
		{:else}
			<div class="fallback">
				<Logo variant={fallback} size="340px" />
			</div>
		{/if}
	</div>

	<h2 class="title">{title}</h2>

	<!-- slides up over the whole card and brings the gif with it -->
	<div class="cover">
		<div class="cover-media" aria-hidden="true">
			{#if gifSrc}
				<img src={gifSrc} alt="" decoding="async" />
			{:else if media.image}
				<img src={media.image} alt="" decoding="async" />
			{:else}
				<div class="fallback sharp">
					<Logo variant={fallback} size="340px" />
				</div>
			{/if}
		</div>

		<div class="cover-bar">
			<span class="cover-title">{title}</span>

			<span class="action">
				{action}
				<ArrowRight size={16} strokeWidth={2.2} />
			</span>
		</div>
	</div>
</a>

<style>
	.card {
		position: relative;
		display: block;
		height: clamp(260px, 26vw, 400px);
		overflow: hidden;
		background: var(--surface-solid);
		border: var(--border-width) solid var(--border);
		border-radius: var(--radius-lg);
		color: var(--text);
		text-decoration: none;
		isolation: isolate;
		transition: border-color var(--duration) var(--ease);
	}

	.card:hover,
	.card.active {
		border-color: var(--border-strong);
		text-decoration: none;
	}

	.still {
		position: absolute;
		inset: 0;
	}

	.still img,
	.cover-media img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.still img {
		filter: blur(5px);
		transform: scale(1.08);
	}

	.still::after {
		content: '';
		position: absolute;
		inset: 0;
		background: rgba(30, 31, 34, 0.35);
	}

	.fallback {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		padding-right: var(--space-6);
		background: var(--bg-deep);
		filter: blur(3px);
		opacity: 0.25;
	}

	.fallback.sharp {
		filter: none;
		opacity: 0.45;
		background: var(--surface-raised);
	}

	.title {
		position: absolute;
		left: var(--space-6);
		bottom: var(--space-5);
		font-size: var(--text-4xl);
	}

	.cover {
		position: absolute;
		inset: 0;
		z-index: 1;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		background: var(--surface-raised);
		transform: translateY(100%);
		transition: transform var(--slide) var(--ease-in-out);
	}

	.active .cover {
		transform: translateY(0);
	}

	.cover-media {
		position: absolute;
		inset: 0;
	}

	.cover-bar {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-6);
		background: rgba(43, 45, 49, 0.94);
		border-top: var(--border-width) solid var(--border-strong);
	}

	.cover-title {
		font-family: var(--font-display);
		font-size: var(--text-2xl);
		font-weight: 900;
		line-height: 1;
		color: var(--text-strong);
	}

	.action {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		height: var(--control-height-sm);
		padding: 0 var(--space-3);
		background: var(--blue-tint);
		border: var(--border-width) solid var(--blue-border);
		border-radius: var(--radius);
		font-size: var(--text-sm);
		font-weight: var(--weight-semibold);
		color: var(--blue-text);
	}
</style>
