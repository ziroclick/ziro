<script lang="ts">
    /**
     * PlatformSelector Component
     * Displays platform cards for selection with connection status
     */
    import { createEventDispatcher } from "svelte";
    import {
        Check,
        Plus,
        AlertTriangle,
        CheckCircle2,
        ExternalLink,
    } from "lucide-svelte";
    import type { Platform, PlatformSpec } from "$lib/config/platforms";
    import { PLATFORM_SPECS } from "$lib/config/platforms";

    export let platforms: Array<
        PlatformSpec & {
            connected: boolean;
            username?: string;
            postUrl?: string;
        }
    > = [];
    export let selectedPlatforms: Set<Platform> = new Set();
    export let adaptedContent: Record<Platform, string> = {} as Record<
        Platform,
        string
    >;
    export let contentType: "article" | "announcement" = "announcement";

    const dispatch = createEventDispatcher<{
        toggle: Platform;
        connect: Platform;
    }>();

    function isOverLimit(platformId: Platform): boolean {
        const platform = platforms.find((p) => p.id === platformId);
        if (!platform) return false;
        const content = adaptedContent[platformId] || "";
        return content.length > platform.maxChars;
    }

    function handleClick(platform: (typeof platforms)[0]) {
        if (!platform.connected) {
            dispatch("connect", platform.id);
        } else {
            dispatch("toggle", platform.id);
        }
    }

    $: selectedCount = [...selectedPlatforms].filter(
        (id) => platforms.find((p) => p.id === id)?.connected,
    ).length;
</script>

<div class="platform-selector">
    <div class="header">
        <slot name="header">
            <h3 class="title">Publish To</h3>
            <span class="count">{selectedCount} selected</span>
        </slot>
    </div>

    <div class="grid">
        {#each platforms as platform}
            {@const isSelected = selectedPlatforms.has(platform.id)}
            {@const overLimit = isSelected && isOverLimit(platform.id)}

            <button
                class="platform-card"
                class:selected={isSelected}
                class:warning={overLimit}
                class:disconnected={!platform.connected}
                on:click={() => handleClick(platform)}
            >
                <div class="platform-info">
                    <div
                        class="icon-wrapper"
                        style="background: {platform.color}15"
                    >
                        <svelte:component
                            this={platform.icon}
                            class="icon"
                            style="color: {platform.color}"
                        />
                    </div>
                    <div class="details">
                        <div class="name-row">
                            <p class="name">{platform.name}</p>
                            {#if platform.postUrl}
                                <span
                                    class="edit-badge {platform.editable}"
                                    title={platform.editNote}
                                >
                                    {#if platform.editable === "full"}✎{:else if platform.editable === "partial"}~{:else}🔒{/if}
                                </span>
                            {/if}
                        </div>
                        <p class="username">
                            {platform.connected
                                ? platform.username || "Connected"
                                : "Not connected"}
                        </p>
                    </div>

                    {#if platform.connected}
                        {#if isSelected}
                            {#if overLimit && contentType === "announcement"}
                                <AlertTriangle class="status-icon warning" />
                            {:else if platform.postUrl}
                                <CheckCircle2 class="status-icon success" />
                            {:else}
                                <Check class="status-icon selected" />
                            {/if}
                        {/if}
                    {:else}
                        <Plus class="status-icon add" />
                    {/if}
                </div>

                {#if platform.postUrl}
                    <a
                        href={platform.postUrl}
                        target="_blank"
                        class="post-link"
                        on:click|stopPropagation
                    >
                        <ExternalLink class="link-icon" />
                        View post
                    </a>
                {/if}
            </button>
        {/each}
    </div>
</div>

<style>
    .platform-selector {
        width: 100%;
    }

    .header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
    }

    .title {
        font-size: 0.875rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-primary);
    }

    .count {
        font-size: 0.75rem;
        padding: 0.125rem 0.5rem;
        border-radius: 9999px;
        background: rgba(34, 197, 94, 0.1);
        color: #22c55e;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
    }

    @media (min-width: 640px) {
        .grid {
            grid-template-columns: repeat(3, 1fr);
        }
    }

    .platform-card {
        padding: 0.875rem;
        border-radius: 0.75rem;
        border: 1px solid var(--border-default);
        background: transparent;
        text-align: left;
        cursor: pointer;
        transition: all 0.2s;
    }

    .platform-card:hover {
        border-color: var(--border-hover);
    }

    .platform-card.selected {
        border-color: #8b5cf6;
        background: rgba(139, 92, 246, 0.05);
    }

    .platform-card.warning {
        border-color: #f59e0b;
        background: rgba(245, 158, 11, 0.05);
    }

    .platform-card.disconnected {
        opacity: 0.7;
        border-style: dashed;
    }

    .platform-card.disconnected:hover {
        opacity: 1;
        border-color: var(--accent-primary);
    }

    .platform-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .icon-wrapper {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .icon-wrapper :global(.icon) {
        width: 1.25rem;
        height: 1.25rem;
    }

    .details {
        flex: 1;
        min-width: 0;
    }

    .name-row {
        display: flex;
        align-items: center;
        gap: 0.375rem;
    }

    .name {
        font-weight: 500;
        color: var(--text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .username {
        font-size: 0.75rem;
        color: var(--text-tertiary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .edit-badge {
        font-size: 0.625rem;
        padding: 0.125rem 0.25rem;
        border-radius: 0.25rem;
        background: var(--bg-surface);
    }

    .edit-badge.full {
        color: #22c55e;
    }
    .edit-badge.partial {
        color: #f59e0b;
    }
    .edit-badge.none {
        color: #6b7280;
    }

    .status-icon {
        width: 1rem;
        height: 1rem;
        flex-shrink: 0;
    }

    :global(.status-icon.warning) {
        color: #f59e0b;
    }
    :global(.status-icon.success) {
        color: #22c55e;
    }
    :global(.status-icon.selected) {
        color: #8b5cf6;
    }
    :global(.status-icon.add) {
        color: var(--text-tertiary);
    }

    .post-link {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        margin-top: 0.5rem;
        font-size: 0.75rem;
        color: #22c55e;
    }

    .post-link:hover {
        text-decoration: underline;
    }

    :global(.link-icon) {
        width: 0.75rem;
        height: 0.75rem;
    }
</style>
