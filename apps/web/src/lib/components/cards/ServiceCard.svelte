<script lang="ts">
    import { ArrowRight } from "lucide-svelte";
    import type { ComponentType } from "svelte";

    export let href: string = "";
    export let title: string;
    export let description: string = "";
    export let icon: ComponentType | null = null;
    export let ctaText: string = "Learn More";
</script>

<div class="card-service">
    {#if icon}
        <div class="card-service-icon">
            <svelte:component this={icon} class="w-8 h-8" />
        </div>
    {/if}

    <h3 class="card-service-title">{title}</h3>

    {#if description}
        <p class="card-service-description">{description}</p>
    {/if}

    {#if href}
        <a
            {href}
            class="inline-flex items-center gap-2 text-sm font-medium text-[var(--liquid-primary)] hover:gap-3 transition-all"
        >
            {ctaText}
            <ArrowRight class="w-4 h-4" />
        </a>
    {/if}
</div>
