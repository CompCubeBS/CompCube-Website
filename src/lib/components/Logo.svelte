<script lang="ts">
	interface Props {
		// the slanted gradient original, or one of the flat colour variants
		variant?: 'original' | 'white' | 'black' | 'grey' | 'red' | 'blue';
		upright?: boolean;
		size?: string;
		alt?: string;
	}

	let { variant = 'original', upright = false, size = '32px', alt = '' }: Props = $props();

	const src = $derived.by(() => {
		if (variant === 'original') {
			return '/logos/logo.svg';
		}

		return upright ? `/logos/upright/logo-${variant}.svg` : `/logos/logo-${variant}.svg`;
	});
</script>

<img class="logo" {src} {alt} style:width={size} style:height={size} draggable="false" />

<style>
	.logo {
		object-fit: contain;
		flex-shrink: 0;
		user-select: none;
	}
</style>
