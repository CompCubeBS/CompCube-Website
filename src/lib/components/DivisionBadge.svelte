<script lang="ts">
	import { divisionFromMmr } from '$lib/client';
	import { getI18n } from '$lib/i18n';

	interface Props {
		mmr: number;
		size?: 'sm' | 'md';
	}

	let { mmr, size = 'sm' }: Props = $props();

	const { t } = getI18n();

	const division = $derived(divisionFromMmr(mmr));
	const tiers = ['I', 'II', 'III', 'IV'];
	const label = $derived(
		division.division === 'Superluminal'
			? t('divisions.Superluminal')
			: t('divisions.withTier', { division: t(`divisions.${division.division}`), tier: tiers[division.subDivision - 1] ?? '' })
	);
</script>

<span class="division {size}" style:--division={division.color} title={label}>
	<span class="pip"></span>
	<span class="name">{label}</span>
</span>

<style>
	.division {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-weight: var(--weight-semibold);
		color: color-mix(in srgb, var(--division) 75%, white);
		white-space: nowrap;
	}

	.sm {
		font-size: var(--text-sm);
	}

	.md {
		font-size: var(--text-base);
	}

	.pip {
		width: 10px;
		height: 10px;
		background: var(--division);
		border-radius: 2px;
		transform: rotate(45deg);
	}

	.md .pip {
		width: 12px;
		height: 12px;
	}
</style>
