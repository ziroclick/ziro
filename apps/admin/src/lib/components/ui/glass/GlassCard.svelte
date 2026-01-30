<script lang="ts">
    export let className: string = "";
    export let hoverEffect: boolean = true;
    export let padding: string = "p-6";
    export let href: string = "";
</script>

{#if href}
    <a
        {href}
        class="glass-card block {padding} {className} {hoverEffect
            ? 'transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10'
            : ''}"
        on:click
    >
        <slot />
    </a>
{:else}
    <div
        class="glass-card {padding} {className} {hoverEffect
            ? 'transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10'
            : ''}"
        on:click
        on:keydown
        role="presentation"
    >
        <slot />
    </div>
{/if}
