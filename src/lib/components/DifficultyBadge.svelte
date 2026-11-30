<script lang="ts">
	import type { DifficultyName } from '$lib/client';
	import { getI18n } from '$lib/i18n';

	interface Props {
		difficulty: DifficultyName;
	}

	let { difficulty }: Props = $props();

	const { t } = getI18n();

	// the usual beat saber difficulty colours, toned down
	const colors: Record<DifficultyName, string> = {
		Easy: '#4fae7b',
		Normal: '#5a9fd6',
		Hard: '#d68a45',
		Expert: '#d35656',
		ExpertPlus: '#9a6fd6'
	};
</script>

<span class="difficulty" style:--difficulty={colors[difficulty]}>{t(`difficulties.${difficulty}`)}</span>

<style>
	.difficulty {
		display: inline-flex;
		align-items: center;
		height: 22px;
		padding: 0 var(--space-2);
		background: color-mix(in srgb, var(--difficulty) 16%, transparent);
		border: var(--border-width) solid color-mix(in srgb, var(--difficulty) 50%, transparent);
		border-radius: var(--radius-sm);
		font-size: var(--text-xs);
		font-weight: var(--weight-bold);
		line-height: 1;
		color: color-mix(in srgb, var(--difficulty) 65%, white);
		white-space: nowrap;
	}
</style>
