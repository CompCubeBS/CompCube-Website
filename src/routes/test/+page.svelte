<script lang="ts">
    import Background from '$lib/components/Background.svelte'
    import Logo from '$lib/components/Logo.svelte';
    import Tag from "$lib/components/Tag.svelte";
</script>

<Background/>

<div class="yeah">
    <Logo size="90px"/>

    <div class="vertical">
        <span>CompCube</span>
        <div class="tag">
            <Tag tone="red">BETA</Tag>
        </div>
    </div>
</div>

<style>
    .yeah {
        display: flex;
        position: absolute;
        gap: 1rem;
        align-items: center;
        font-family: var(--font-display);
        font-size: var(--text-4xl);
        padding: var(--space-10);
        justify-content: center;
    }
    .vertical {
        display: flex;
        flex-direction: column;
        text-align: center;
        align-items: flex-start;
        align-content: flex-start;
    }
    .tag {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: -10px;
    }
</style>