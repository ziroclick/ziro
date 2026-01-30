<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import { Edit, Archive, Eye } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import type { ComponentType } from "svelte";

    // Props
    export let id: string;
    export let title: string;
    export let subtitle: string = "";
    export let description: string = "";
    export let image: string | undefined = undefined;
    export let icon: ComponentType | undefined = undefined;
    export let status: string = "active";
    export let type: string = "";
    export let price: string | undefined = undefined;
    export let badges: { label: string; color: string }[] = [];
    export let meta: { icon?: ComponentType; label: string }[] = [];
    export let href: string = "";
    export let accentColor: string = "violet";

    const dispatch = createEventDispatcher();

    // Status colors
    const statusColors: Record<string, string> = {
        active: "bg-green-500/15 text-green-500",
        published: "bg-green-500/15 text-green-500",
        draft: "bg-yellow-500/15 text-yellow-500",
        archived: "bg-gray-500/15 text-gray-500",
        "for-sale": "bg-green-500/15 text-green-500",
        "for-rent": "bg-blue-500/15 text-blue-500",
        sold: "bg-gray-500/15 text-gray-500",
        rented: "bg-violet-500/15 text-violet-500",
    };

    // Type colors
    const typeColors: Record<string, string> = {
        service: "bg-blue-500/15 text-blue-500",
        product: "bg-violet-500/15 text-violet-500",
        property: "bg-amber-500/15 text-amber-500",
        event: "bg-rose-500/15 text-rose-500",
    };
</script>

<GlassCard className="catalog-card group">
    <!-- Image -->
    <div class="card-image">
        {#if image}
            <img src={image} alt={title} class="image" />
        {:else if icon}
            <div class="image-placeholder">
                <svelte:component
                    this={icon}
                    class="w-12 h-12 text-[var(--text-tertiary)]"
                />
            </div>
        {:else}
            <div class="image-placeholder">
                <div class="w-12 h-12 rounded-full bg-{accentColor}-500/10" />
            </div>
        {/if}

        <!-- Status Badge -->
        {#if status}
            <span
                class="badge status-badge {statusColors[status] ||
                    statusColors.draft}"
            >
                {status.replace("-", " ")}
            </span>
        {/if}

        <!-- Type Badge -->
        {#if type}
            <span
                class="badge type-badge {typeColors[type] ||
                    typeColors.service}"
            >
                {type}
            </span>
        {/if}

        <!-- Price Overlay -->
        {#if price}
            <span class="price-badge">{price}</span>
        {/if}
    </div>

    <!-- Content -->
    <div class="card-content">
        <div class="card-header">
            <h3 class="card-title">{title}</h3>
            {#if badges.length > 0}
                {#each badges as badge}
                    <span
                        class="inline-badge bg-{badge.color}-500/15 text-{badge.color}-500"
                    >
                        {badge.label}
                    </span>
                {/each}
            {/if}
        </div>

        {#if subtitle}
            <p class="card-subtitle">{subtitle}</p>
        {/if}

        {#if description}
            <p class="card-description">{description}</p>
        {/if}

        {#if meta.length > 0}
            <div class="card-meta">
                {#each meta as item}
                    <span class="meta-item">
                        {#if item.icon}
                            <svelte:component
                                this={item.icon}
                                class="w-3.5 h-3.5"
                            />
                        {/if}
                        {item.label}
                    </span>
                {/each}
            </div>
        {/if}

        <!-- Actions -->
        <div class="card-actions">
            {#if href}
                <a {href} class="action-btn-primary">
                    <Edit class="w-3.5 h-3.5" />
                    Edit
                </a>
            {:else}
                <LiquidButton
                    variant="ghost"
                    size="sm"
                    on:click={() => dispatch("edit", { id })}
                >
                    <Edit class="w-3.5 h-3.5" />
                    Edit
                </LiquidButton>
            {/if}

            <button
                class="action-btn-danger"
                on:click={() => dispatch("delete", { id })}
            >
                <Archive class="w-4 h-4" />
            </button>
        </div>
    </div>
</GlassCard>

<style>
    :global(.catalog-card) {
        overflow: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    :global(.catalog-card:hover) {
        transform: translateY(-2px);
        border-color: rgba(139, 92, 246, 0.3) !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
    }

    .card-image {
        aspect-ratio: 16/9;
        background: var(--bg-surface);
        position: relative;
        overflow: hidden;
    }

    .image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
    }

    :global(.catalog-card:hover) .image {
        transform: scale(1.05);
    }

    .image-placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.02) 0%,
            rgba(255, 255, 255, 0.05) 100%
        );
    }

    .badge {
        position: absolute;
        padding: 0.25rem 0.5rem;
        border-radius: 9999px;
        font-size: 0.625rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.025em;
    }

    .status-badge {
        top: 0.75rem;
        left: 0.75rem;
    }

    .type-badge {
        top: 0.75rem;
        right: 0.75rem;
    }

    .price-badge {
        position: absolute;
        bottom: 0.75rem;
        left: 0.75rem;
        padding: 0.375rem 0.75rem;
        border-radius: 0.5rem;
        background: rgba(0, 0, 0, 0.75);
        backdrop-filter: blur(8px);
        color: white;
        font-weight: 600;
        font-size: 0.875rem;
    }

    .card-content {
        padding: 1rem;
    }

    .card-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }

    .card-title {
        font-weight: 600;
        color: var(--text-primary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .inline-badge {
        padding: 0.125rem 0.375rem;
        border-radius: 9999px;
        font-size: 0.625rem;
        font-weight: 600;
        text-transform: uppercase;
        white-space: nowrap;
    }

    .card-subtitle {
        font-size: 0.875rem;
        color: var(--text-secondary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        margin-bottom: 0.5rem;
    }

    .card-description {
        font-size: 0.875rem;
        color: var(--text-secondary);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        margin-bottom: 0.75rem;
    }

    .card-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        font-size: 0.75rem;
        color: var(--text-tertiary);
        margin-bottom: 1rem;
    }

    .meta-item {
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }

    .card-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border-default);
    }

    .action-btn-primary {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text-secondary);
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--border-default);
        border-radius: 0.5rem;
        transition: all 0.2s ease;
    }

    .action-btn-primary:hover {
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary);
    }

    .action-btn-danger {
        padding: 0.5rem;
        border-radius: 0.5rem;
        color: var(--text-tertiary);
        transition: all 0.2s ease;
    }

    .action-btn-danger:hover {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
    }
</style>
