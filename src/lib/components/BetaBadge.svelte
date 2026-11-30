<script lang="ts">
	import { getI18n } from '$lib/i18n';

	const { t } = getI18n();
</script>

<span class="beta">
	<span class="mark" aria-hidden="true"></span>
	{t('common.beta')}
</span>

<style>
	.beta {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 22px;
		padding: 0 8px 0 7px;
		background: var(--red-tint);
		border: var(--border-width) solid var(--red-border);
		border-radius: var(--radius-sm);
		font-family: var(--font-body);
		font-size: 0.6875rem;
		font-weight: var(--weight-bold);
		letter-spacing: 0.14em;
		line-height: 1;
		color: var(--red-text);
		text-transform: uppercase;
	}

	.mark {
		width: 6px;
		height: 6px;
		background: currentColor;
		border-radius: 1px;
	}
</style>
