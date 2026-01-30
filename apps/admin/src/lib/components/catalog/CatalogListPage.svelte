<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import { Search, Grid3X3, List, Plus, Loader2 } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import type { ComponentType } from "svelte";

    // Props
    export let title: string;
    export let subtitle: string;
    export let icon: ComponentType;
    export let accentColor: string = "violet"; // violet, emerald, amber, blue
    export let isLoading: boolean = false;
    export let isEmpty: boolean = false;
    export let emptyTitle: string = "No items yet";
    export let emptySubtitle: string = "Add your first item to get started";
    export let searchPlaceholder: string = "Search...";
    export let createLabel: string = "Add New";
    export let stats: {
        label: string;
        value: number;
        icon?: ComponentType;
        color?: string;
    }[] = [];

    // State
    export let searchQuery: string = "";
    export let viewMode: "grid" | "list" = "grid";

    const dispatch = createEventDispatcher();

    // Debounced search
    let searchTimeout: ReturnType<typeof setTimeout>;
    function handleSearch() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            dispatch("search", searchQuery);
        }, 300);
    }

    // Color mappings
    const colorMap: Record<
        string,
        { gradient: string; shadow: string; bg: string }
    > = {
        violet: {
            gradient: "from-violet-500 to-purple-600",
            shadow: "shadow-violet-500/25",
            bg: "bg-violet-500/10",
        },
        emerald: {
            gradient: "from-emerald-500 to-teal-600",
            shadow: "shadow-emerald-500/25",
            bg: "bg-emerald-500/10",
        },
        amber: {
            gradient: "from-amber-500 to-orange-600",
            shadow: "shadow-amber-500/25",
            bg: "bg-amber-500/10",
        },
        blue: {
            gradient: "from-blue-500 to-cyan-600",
            shadow: "shadow-blue-500/25",
            bg: "bg-blue-500/10",
        },
    };

    $: colors = colorMap[accentColor] || colorMap.violet;
</script>

<div class="catalog-page">
    <!-- Header with Mesh Gradient -->
    <header class="catalog-header">
        <div class="mesh-gradient" style="--accent: {accentColor}" />
        <div class="mesh-accent" />

        <div class="header-content">
            <div class="header-left">
                <div
                    class="header-icon bg-gradient-to-br {colors.gradient} {colors.shadow}"
                >
                    <svelte:component this={icon} class="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 class="header-title">{title}</h1>
                    <p class="header-subtitle">{subtitle}</p>
                </div>
            </div>

            <LiquidButton variant="primary" on:click={() => dispatch("create")}>
                <Plus class="w-4 h-4" />
                {createLabel}
            </LiquidButton>
        </div>
    </header>

    <!-- Stats Cards -->
    {#if stats.length > 0}
        <div class="stats-grid">
            {#each stats as stat}
                <GlassCard className="stat-card">
                    <div
                        class="stat-icon {stat.color
                            ? `bg-${stat.color}-500/10`
                            : colors.bg}"
                    >
                        {#if stat.icon}
                            <svelte:component
                                this={stat.icon}
                                class="w-5 h-5 {stat.color
                                    ? `text-${stat.color}-500`
                                    : `text-${accentColor}-500`}"
                            />
                        {:else}
                            <svelte:component
                                this={icon}
                                class="w-5 h-5 {stat.color
                                    ? `text-${stat.color}-500`
                                    : `text-${accentColor}-500`}"
                            />
                        {/if}
                    </div>
                    <div class="stat-content">
                        <p class="stat-value">{stat.value}</p>
                        <p class="stat-label">{stat.label}</p>
                    </div>
                </GlassCard>
            {/each}
        </div>
    {/if}

    <!-- Filters Bar -->
    <GlassCard className="filters-bar">
        <div class="filters-content">
            <!-- Search -->
            <div class="search-wrapper">
                <GlossInput
                    placeholder={searchPlaceholder}
                    className="w-full"
                    bind:value={searchQuery}
                    on:input={handleSearch}
                >
                    <Search
                        slot="icon"
                        class="w-4 h-4 text-[var(--text-tertiary)]"
                    />
                </GlossInput>
            </div>

            <!-- Slot for custom filters -->
            <slot name="filters" />

            <!-- View Toggle -->
            <div class="view-toggle">
                <button
                    class="view-btn"
                    class:active={viewMode === "grid"}
                    on:click={() => (viewMode = "grid")}
                >
                    <Grid3X3 class="w-4 h-4" />
                </button>
                <button
                    class="view-btn"
                    class:active={viewMode === "list"}
                    on:click={() => (viewMode = "list")}
                >
                    <List class="w-4 h-4" />
                </button>
            </div>
        </div>
    </GlassCard>

    <!-- Content -->
    {#if isLoading}
        <div class="loading-state">
            <Loader2 class="w-8 h-8 animate-spin text-{accentColor}-500" />
        </div>
    {:else if isEmpty}
        <GlassCard className="empty-state">
            <div class="empty-icon {colors.bg}">
                <svelte:component
                    this={icon}
                    class="w-8 h-8 text-{accentColor}-500"
                />
            </div>
            <h3 class="empty-title">{emptyTitle}</h3>
            <p class="empty-subtitle">{emptySubtitle}</p>
            <LiquidButton variant="primary" on:click={() => dispatch("create")}>
                <Plus class="w-4 h-4" />
                {createLabel}
            </LiquidButton>
        </GlassCard>
    {:else}
        <!-- Grid or List slot -->
        {#if viewMode === "grid"}
            <div class="items-grid">
                <slot name="grid" />
            </div>
        {:else}
            <GlassCard className="items-list">
                <slot name="list" />
            </GlassCard>
        {/if}

        <!-- Pagination slot -->
        <slot name="pagination" />
    {/if}
</div>

<style>
    .catalog-page {
        max-width: 80rem;
        margin: 0 auto;
    }

    /* Header Styles */
    .catalog-header {
        position: relative;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        border-radius: 1.25rem;
        overflow: hidden;
        background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.03) 0%,
            rgba(255, 255, 255, 0.01) 100%
        );
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .mesh-gradient {
        position: absolute;
        inset: 0;
        background:
            radial-gradient(
                ellipse at 0% 0%,
                rgba(139, 92, 246, 0.12) 0%,
                transparent 50%
            ),
            radial-gradient(
                ellipse at 100% 0%,
                rgba(217, 70, 239, 0.08) 0%,
                transparent 50%
            ),
            radial-gradient(
                ellipse at 50% 100%,
                rgba(6, 182, 212, 0.06) 0%,
                transparent 50%
            );
        pointer-events: none;
    }

    .mesh-accent {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(
            90deg,
            transparent,
            rgba(139, 92, 246, 0.4),
            rgba(217, 70, 239, 0.4),
            transparent
        );
    }

    .header-content {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    .header-left {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .header-icon {
        width: 3rem;
        height: 3rem;
        border-radius: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 8px 24px;
    }

    .header-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text-primary);
    }

    .header-subtitle {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }

    /* Stats Grid */
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    @media (min-width: 768px) {
        .stats-grid {
            grid-template-columns: repeat(4, 1fr);
        }
    }

    :global(.stat-card) {
        padding: 1rem !important;
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .stat-icon {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text-primary);
    }

    .stat-label {
        font-size: 0.75rem;
        color: var(--text-tertiary);
    }

    /* Filters */
    :global(.filters-bar) {
        padding: 1rem !important;
        margin-bottom: 1.5rem;
    }

    .filters-content {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
    }

    .search-wrapper {
        flex: 1;
        min-width: 200px;
    }

    .view-toggle {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 0.5rem;
    }

    .view-btn {
        padding: 0.5rem;
        border-radius: 0.375rem;
        color: var(--text-tertiary);
        transition: all 0.2s ease;
    }

    .view-btn:hover {
        color: var(--text-secondary);
    }

    .view-btn.active {
        background: rgba(255, 255, 255, 0.1);
        color: var(--text-primary);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    /* Loading & Empty States */
    .loading-state {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 5rem 0;
    }

    :global(.empty-state) {
        padding: 3rem !important;
        text-align: center;
    }

    .empty-icon {
        width: 4rem;
        height: 4rem;
        border-radius: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1rem;
    }

    .empty-title {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 0.5rem;
    }

    .empty-subtitle {
        color: var(--text-secondary);
        margin-bottom: 1.5rem;
    }

    /* Items Grid */
    .items-grid {
        display: grid;
        grid-template-columns: repeat(1, 1fr);
        gap: 1.5rem;
    }

    @media (min-width: 640px) {
        .items-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }

    @media (min-width: 1024px) {
        .items-grid {
            grid-template-columns: repeat(3, 1fr);
        }
    }

    /* Items List */
    :global(.items-list) {
        padding: 0 !important;
        overflow: hidden;
    }
</style>
