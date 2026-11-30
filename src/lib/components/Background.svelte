<script lang="ts" module>
	import type { BackgroundVariant } from '$lib/types';

	type LogoColor = 'grey-light' | 'grey-dark' | 'red-muted' | 'blue-muted' | 'grey';

	// lanes moving one way use the first colour, lanes moving the other way the second
	export const backgroundPalettes: Record<BackgroundVariant, [LogoColor, LogoColor]> = {
		home: ['grey-light', 'grey-dark'],
		leaderboard: ['red-muted', 'grey-light'],
		pool: ['blue-muted', 'grey-light'],
		staff: ['grey-light', 'grey-dark'],
		download: ['grey-light', 'blue-muted'],
		profile: ['red-muted', 'blue-muted'],
		plain: ['grey-dark', 'grey-dark']
	};
</script>

<script lang="ts">
	import { showBackgroundLogos } from '$lib/config/background';

	interface Props {
		// false renders only the plain background colour
		logos?: boolean;
		variant?: BackgroundVariant;
		orientation?: 'horizontal' | 'vertical';
		// tilt of the lanes in degrees, negative tilts horizontal lanes up towards the right
		angle?: number;
		// any css length, clamp() works for responsive sizing
		size?: string;
		// space between logos in a lane, as a fraction of the logo size
		spacing?: number;
		// space between lanes, as a fraction of the logo size
		laneSpacing?: number;
		// seconds for a logo to move one slot along its lane
		duration?: number;
		blur?: number;
		// flips which lanes go which way
		reverse?: boolean;
		// enough lanes to cover a 4k screen at the default size, extras are clipped
		lanes?: number;
	}

	let {
		// logos = showBackgroundLogos,
		logos = true,
		variant = 'home',
		orientation = 'horizontal',
		angle = -10,
		size = 'clamp(84px, 8vw, 150px)',
		spacing = 0.55,
		laneSpacing = 0.3,
		duration = 9,
		blur = 15,
		reverse = false,
		lanes = 28
	}: Props = $props();

	const palette = $derived(backgroundPalettes[variant]);

	const radians = $derived((Math.abs(angle) * Math.PI) / 180);
	const cos = $derived(Math.cos(radians).toFixed(4));
	const sin = $derived(Math.sin(radians).toFixed(4));

	// deterministic offsets so the server and browser render the same thing
	function offset(index: number): number {
		const x = Math.sin(index * 12.9898) * 43758.5453;

		return x - Math.floor(x);
	}

	const laneList = $derived(
		Array.from({ length: lanes }, (_, index) => {
			const forward = (index % 2 === 0) !== reverse;
			const laneDuration = duration * (0.8 + offset(index + 50) * 0.5);

			// forward lanes move right or up, the note faces where the lane is going
			const heading = orientation === 'horizontal' ? (forward ? 'right' : 'left') : forward ? 'up' : 'down';

			return {
				forward,
				heading,
				color: forward ? palette[0] : palette[1],
				duration: laneDuration.toFixed(2),
				delay: (-offset(index) * laneDuration).toFixed(2)
			};
		})
	);
</script>

<div class="background" aria-hidden="true">
	{#if logos}
		<div
			class="field {orientation}"
			style:--angle="{angle}deg"
			style:--cos={cos}
			style:--sin={sin}
			style:--size={size}
			style:--spacing={spacing}
			style:--lane-spacing={laneSpacing}
			style:--lanes={lanes}
			style:--blur="{blur}px"
		>
			{#each laneList as lane, index (index)}
				<div class="lane">
					<div
						class="strip"
						class:forward={lane.forward}
						style:--logo="url('/logos/directions/logo-{lane.color}-{lane.heading}.svg')"
						style:animation-duration="{lane.duration}s"
						style:animation-delay="{lane.delay}s"
					></div>
				</div>
			{/each}
		</div>

		<div class="veil"></div>
	{/if}
</div>

<style>
	.background {
		position: fixed;
		inset: 0;
		z-index: var(--z-background);
		overflow: hidden;
		background: var(--bg);
		pointer-events: none;
	}

	.field {
		/* one slot along a lane, the svg keeps its aspect ratio inside it */
		--tile: calc(var(--size) * (1 + var(--spacing)));
		--pitch: calc(var(--size) * (1 + var(--lane-spacing)));
		/* the rotated field has to cover the whole viewport */
		--along: calc(100vw * var(--cos) + 100vh * var(--sin) + var(--tile) * 2);
		--along-vertical: calc(100vh * var(--cos) + 100vw * var(--sin) + var(--tile) * 2);

		position: absolute;
		top: 50%;
		left: 50%;
		display: flex;
		gap: calc(var(--size) * var(--lane-spacing));
		transform: translate(-50%, -50%) rotate(var(--angle));
	}

	.field.horizontal {
		flex-direction: column;
		width: var(--along);
		height: calc(var(--pitch) * var(--lanes));
	}

	.field.vertical {
		flex-direction: row;
		width: calc(var(--pitch) * var(--lanes));
		height: var(--along-vertical);
	}

	.lane {
		position: relative;
		flex: 0 0 var(--size);
		overflow: visible;
	}

	.horizontal .lane {
		width: 100%;
	}

	.vertical .lane {
		height: 100%;
	}

	.strip {
		position: absolute;
		top: 0;
		left: 0;
		background-image: var(--logo);
		filter: blur(var(--blur));
		will-change: transform;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
	}

	.horizontal .strip {
		width: calc(100% + var(--tile));
		height: 100%;
		background-repeat: repeat-x;
		background-size: var(--tile) var(--size);
		background-position: left center;
		animation-name: slide-x-back;
	}

	.horizontal .strip.forward {
		animation-name: slide-x;
	}

	.vertical .strip {
		width: 100%;
		height: calc(100% + var(--tile));
		background-repeat: repeat-y;
		background-size: var(--size) var(--tile);
		background-position: center top;
		animation-name: slide-y-back;
	}

	.vertical .strip.forward {
		animation-name: slide-y;
	}

	/* moving one slot per loop keeps the repeat seamless */
	@keyframes slide-x {
		from {
			transform: translateX(calc(var(--tile) * -1));
		}

		to {
			transform: translateX(0);
		}
	}

	@keyframes slide-x-back {
		from {
			transform: translateX(0);
		}

		to {
			transform: translateX(calc(var(--tile) * -1));
		}
	}

	@keyframes slide-y {
		from {
			transform: translateY(0);
		}

		to {
			transform: translateY(calc(var(--tile) * -1));
		}
	}

	@keyframes slide-y-back {
		from {
			transform: translateY(calc(var(--tile) * -1));
		}

		to {
			transform: translateY(0);
		}
	}

	.veil {
		position: absolute;
		inset: 0;
		background: rgba(49, 51, 56, 0.3);
	}

	@media (prefers-reduced-motion: reduce) {
		.strip {
			animation: none;
		}
	}
</style>
