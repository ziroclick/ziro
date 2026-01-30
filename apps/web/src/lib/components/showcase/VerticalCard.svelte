<script lang="ts">
    import type { VerticalId } from "$lib/data/verticals";
    import { CATEGORY_COLORS } from "$lib/data/demo-data-v1";

    export let vertical: {
        id: VerticalId;
        name: string;
        icon: string;
        category: string;
        context: string;
        suggestedPages: readonly string[];
    };

    $: colors =
        CATEGORY_COLORS[vertical.category] || CATEGORY_COLORS.professional;
    $: pagesCount = vertical.suggestedPages.length;
</script>

<a
    href="/templates/v/{vertical.id}"
    class="vertical-card group"
    style="--card-primary: {colors.primary}; --card-bg: {colors.bg};"
>
    <div class="card-icon">
        <span class="icon-emoji">{vertical.icon}</span>
    </div>

    <div class="card-content">
        <h3 class="card-title">{vertical.name}</h3>
        <p class="card-context">
            {vertical.context.split(",").slice(0, 2).join(", ")}
        </p>
        <div class="card-meta">
            <span class="page-count">{pagesCount} páginas</span>
            <span class="view-demo">Ver demo →</span>
        </div>
    </div>

    <div class="card-glow"></div>
</a>

<style>
    .vertical-card {
        display: flex;
        flex-direction: column;
        padding: 1.5rem;
        background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.95),
            rgba(255, 255, 255, 0.85)
        );
        border-radius: 1rem;
        border: 1px solid rgba(0, 0, 0, 0.08);
        text-decoration: none;
        color: inherit;
        position: relative;
        overflow: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(10px);
    }

    .vertical-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        border-color: var(--card-primary);
    }

    .card-icon {
        width: 3.5rem;
        height: 3.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--card-bg);
        border-radius: 0.75rem;
        margin-bottom: 1rem;
        transition: transform 0.3s ease;
    }

    .vertical-card:hover .card-icon {
        transform: scale(1.1) rotate(-3deg);
    }

    .icon-emoji {
        font-size: 1.75rem;
    }

    .card-content {
        flex: 1;
    }

    .card-title {
        font-size: 1.1rem;
        font-weight: 700;
        color: #1a1a2e;
        margin: 0 0 0.5rem 0;
        line-height: 1.3;
    }

    .card-context {
        font-size: 0.85rem;
        color: #64748b;
        margin: 0 0 1rem 0;
        line-height: 1.5;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .card-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.8rem;
    }

    .page-count {
        color: #94a3b8;
    }

    .view-demo {
        color: var(--card-primary);
        font-weight: 600;
        opacity: 0;
        transform: translateX(-10px);
        transition: all 0.3s ease;
    }

    .vertical-card:hover .view-demo {
        opacity: 1;
        transform: translateX(0);
    }

    .card-glow {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, var(--card-primary), var(--card-bg));
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.3s ease;
    }

    .vertical-card:hover .card-glow {
        transform: scaleX(1);
    }

    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
        .vertical-card {
            background: linear-gradient(
                135deg,
                rgba(30, 30, 40, 0.95),
                rgba(20, 20, 30, 0.85)
            );
            border-color: rgba(255, 255, 255, 0.1);
        }

        .card-title {
            color: #f1f5f9;
        }

        .card-context {
            color: #94a3b8;
        }
    }
</style>
