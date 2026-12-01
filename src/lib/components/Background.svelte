<script lang="ts">
	interface Props {
        bgImage? : string;
    }

    let {
        bgImage
    } : Props = $props();

    let imgSource = $derived(bgImage);
</script>

<div class="background" aria-hidden="true">
    {#if bgImage}
        <img src="{imgSource}" alt="" class="fade"/>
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

    .fade {
        width: 100%;
        mask-image: linear-gradient(to bottom, rgb(0 0 0 / 0.2) 5%, transparent 40%);
        filter: blur(16px);
    }
</style>