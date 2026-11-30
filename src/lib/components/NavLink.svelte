<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		href: string;
		label: string;
		icon?: Component<{ size?: number | string; strokeWidth?: number | string }>;
		active?: boolean;
		external?: boolean;
		// footer links are quieter than the main navigation
		tone?: 'nav' | 'footer';
		hideLabelOnMobile?: boolean;
	}

	let { href, label, icon: Icon, active = false, external = false, tone = 'nav', hideLabelOnMobile = false }: Props = $props();
</script>

<a
	{href}
	class="link {tone}"
	class:active
	class:compact={hideLabelOnMobile}
	aria-current={active ? 'page' : undefined}
	aria-label={hideLabelOnMobile ? label : undefined}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
>
	<img class="half left" src="/logos/half-red.svg" alt="" draggable="false" />

	{#if Icon}
		<span class="icon">
			<Icon size={tone === 'nav' ? 17 : 14} strokeWidth={2.2} />
		</span>
	{/if}

	<span class="label">{label}</span>

	<img class="half right" src="/logos/half-blue.svg" alt="" draggable="false" />
</a>

<style>
	.link {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--text-muted);
		font-weight: var(--weight-semibold);
		white-space: nowrap;
		text-decoration: none;
		transition: color var(--duration) var(--ease);
	}

	.link:hover {
		text-decoration: none;
	}

	.nav {
		height: 40px;
		padding: 0 var(--space-5);
		font-size: var(--text-base);
	}

	.footer {
		height: 28px;
		padding: 0 var(--space-4);
		font-size: var(--text-sm);
		font-weight: var(--weight-medium);
		color: var(--text-faint);
	}

	.nav:hover,
	.nav.active {
		color: var(--text-strong);
	}

	.footer:hover {
		color: var(--text-muted);
	}

	.icon {
		display: inline-flex;
	}

	.half {
		position: absolute;
		top: 50%;
		width: auto;
		opacity: 0;
		pointer-events: none;
		transition:
			opacity var(--duration) var(--ease),
			transform var(--duration) var(--ease);
	}

	.nav .half {
		height: 20px;
	}

	.footer .half {
		height: 14px;
	}

	.left {
		left: 0;
		transform: translate(5px, -50%);
	}

	.right {
		right: 0;
		transform: translate(-5px, -50%);
	}

	.link:hover .half,
	.link:focus-visible .half,
	.nav.active .half {
		opacity: 1;
		transform: translate(0, -50%);
	}

	.footer:hover .half {
		opacity: 0.7;
	}

	@media (max-width: 720px) {
		.nav {
			padding: 0 var(--space-4);
		}

		.compact .label {
			display: none;
		}
	}
</style>
