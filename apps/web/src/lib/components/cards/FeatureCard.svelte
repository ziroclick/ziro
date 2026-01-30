<script lang="ts">
    import { ArrowRight, type Icon } from "lucide-svelte";
    import type { ComponentType } from "svelte";

    export let title: string;
    export let description: string = "";
    export let image: string = "";
    export let href: string = "";
    export let icon: ComponentType | null = null;
    export let stats: Array<{ label: string; value: string }> = [];
    export let ctaText: string = "Learn More";
    export let featured: boolean = false;
</script>

<div class="card-feature {featured ? 'card-feature-large' : ''}">
    {#if image}
        <div class="card-feature-image">
            <img src={image} alt={title} loading="lazy" />
            <div class="image-overlay"></div>
        </div>
    {/if}

    <div class="card-feature-content">
        {#if icon}
            <div class="card-service-icon mb-4">
                <svelte:component this={icon} class="w-6 h-6" />
            </div>
        {/if}

        <h3 class="card-content-title text-2xl">{title}</h3>

        {#if description}
            <p class="card-content-excerpt mt-2">{description}</p>
        {/if}

        {#if stats.length > 0}
            <div class="grid grid-cols-2 gap-4 mt-6">
                {#each stats as stat}
                    <div
                        class="text-center p-4 rounded-xl bg-[var(--liquid-bg-alt)]"
                    >
                        <div class="text-2xl font-bold text-gradient-primary">
                            {stat.value}
                        </div>
                        <div
                            class="text-xs text-[var(--liquid-text-muted)] mt-1"
                        >
                            {stat.label}
                        </div>
                    </div>
                {/each}
            </div>
        {/if}

        {#if href}
            <a {href} class="btn btn-primary mt-6">
                {ctaText}
                <ArrowRight class="w-4 h-4" />
            </a>
        {/if}
    </div>
</div>

<style>
    .card-feature {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: var(--radius-2xl);
        background: var(--liquid-surface);
        border: 1px solid var(--liquid-border);
        transition: all 0.3s ease;
    }

    .card-feature:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-xl);
    }

    .card-feature-large {
        grid-column: span 2;
    }

    @media (min-width: 768px) {
        .card-feature-large {
            flex-direction: row;
        }

        .card-feature-large .card-feature-image {
            width: 50%;
        }
    }

    .card-feature-image {
        position: relative;
        aspect-ratio: 16 / 10;
        overflow: hidden;
    }

    .card-feature-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.5s ease;
    }

    .card-feature:hover .card-feature-image img {
        transform: scale(1.05);
    }

    .card-feature-content {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }
</style>
