<script lang="ts">
    /**
     * SocialPreview Component
     * Live preview of content for each social platform
     */
    import { createEventDispatcher } from "svelte";
    import {
        Copy,
        RefreshCw,
        Send,
        Loader2,
        CheckCircle2,
        Globe,
        MessageSquare,
        Repeat2,
        Heart,
        Share,
        Bookmark,
        ThumbsUp,
        MoreHorizontal,
    } from "lucide-svelte";
    import TwitterPreview from "./previews/TwitterPreview.svelte";
    import BlueskyPreview from "./previews/BlueskyPreview.svelte";
    import LinkedinPreview from "./previews/LinkedinPreview.svelte";
    import type { Platform, PlatformSpec } from "$lib/config/platforms";

    export let platforms: Array<
        PlatformSpec & {
            connected: boolean;
            username?: string;
            postUrl?: string;
        }
    > = [];
    export let previewPlatform: Platform = "bluesky";
    export let adaptedContent: Record<Platform, string> = {} as Record<
        Platform,
        string
    >;
    export let featuredImage: string | null = null;
    export let publishingPlatform: Platform | null = null;

    const dispatch = createEventDispatcher<{
        copy: void;
        regenerate: Platform;
        publish: Platform;
        "update-content": { platform: Platform; content: string };
    }>();

    $: currentPlatform = platforms.find((p) => p.id === previewPlatform);
    $: currentContent = adaptedContent[previewPlatform] || "";
    $: charCount = currentContent.length;
    $: maxChars = currentPlatform?.maxChars || 300;
    $: isOverLimit = charCount > maxChars;
    $: connectedPlatforms = platforms.filter((p) => p.connected);

    function handleContentChange(e: Event) {
        const value = (e.target as HTMLTextAreaElement).value;
        dispatch("update-content", {
            platform: previewPlatform,
            content: value,
        });
    }
</script>

<div class="preview-container">
    <!-- Platform Tabs -->
    <div class="tabs-header">
        <h2 class="title">Live Preview</h2>
        <div class="tabs">
            {#each connectedPlatforms as platform}
                <button
                    class="tab"
                    class:active={previewPlatform === platform.id}
                    style="--color: {platform.color}"
                    on:click={() => (previewPlatform = platform.id)}
                >
                    <svelte:component this={platform.icon} class="tab-icon" />
                </button>
            {/each}
        </div>
    </div>

    <!-- Content Editor -->
    <div class="content-editor">
        <textarea
            value={currentContent}
            on:input={handleContentChange}
            placeholder="Content for {currentPlatform?.name}..."
            class="textarea"
            rows="3"
        ></textarea>

        <div class="editor-footer">
            <div class="char-counter">
                <div class="char-bar">
                    <div
                        class="char-fill"
                        class:over={isOverLimit}
                        style="width: {Math.min(
                            100,
                            (charCount / maxChars) * 100,
                        )}%"
                    ></div>
                </div>
                <span class="char-count" class:over={isOverLimit}>
                    {charCount}/{maxChars}
                </span>
            </div>

            <div class="actions">
                <button
                    class="icon-btn"
                    on:click={() => dispatch("copy")}
                    title="Copy"
                >
                    <Copy class="action-icon" />
                </button>
                <button
                    class="icon-btn"
                    on:click={() => dispatch("regenerate", previewPlatform)}
                    title="Regenerate"
                >
                    <RefreshCw class="action-icon" />
                </button>
            </div>
        </div>
    </div>

    <!-- Mock Preview -->
    <div class="mock-preview">
        {#if previewPlatform === "bluesky"}
            <BlueskyPreview
                content={currentContent}
                image={featuredImage}
                username={currentPlatform?.username?.replace("@", "") ||
                    "Your Name"}
                handle={currentPlatform?.username || "@handle"}
            />
        {:else if previewPlatform === "twitter"}
            <TwitterPreview
                content={currentContent}
                image={featuredImage}
                username="Your Name"
                handle={currentPlatform?.username || "@handle"}
            />
        {:else if previewPlatform === "linkedin"}
            <LinkedinPreview
                content={currentContent}
                image={featuredImage}
                username="Your Name"
                title="Your Title · 1st"
            />
        {:else}
            <div class="generic-post">
                <div class="avatar"></div>
                <div class="content">
                    {currentContent || "Your content will appear here..."}
                </div>
            </div>
        {/if}
    </div>

    <!-- Publish Button -->
    <div class="publish-section">
        <button
            class="publish-btn"
            class:disabled={publishingPlatform === previewPlatform ||
                !currentPlatform?.connected}
            class:published={currentPlatform?.postUrl}
            disabled={publishingPlatform === previewPlatform ||
                !currentPlatform?.connected}
            on:click={() => dispatch("publish", previewPlatform)}
        >
            {#if publishingPlatform === previewPlatform}
                <Loader2 class="btn-icon spin" />
                <span>Publishing...</span>
            {:else if currentPlatform?.postUrl}
                <CheckCircle2 class="btn-icon" />
                <span>Published to {currentPlatform?.name}</span>
            {:else}
                <Send class="btn-icon" />
                <span>Publish to {currentPlatform?.name}</span>
            {/if}
        </button>
    </div>
</div>

<style>
    .preview-container {
        background: var(--bg-card);
        border: 1px solid var(--border-default);
        border-radius: 1rem;
        overflow: hidden;
    }

    .tabs-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem;
        border-bottom: 1px solid var(--border-default);
    }

    .title {
        font-weight: 600;
        color: var(--text-primary);
    }

    .tabs {
        display: flex;
        gap: 0.25rem;
    }

    .tab {
        padding: 0.5rem;
        border-radius: 0.5rem;
        color: var(--text-tertiary);
        background: transparent;
        border: none;
        cursor: pointer;
        transition: all 0.2s;
    }

    .tab:hover {
        color: var(--color);
        background: color-mix(in srgb, var(--color) 10%, transparent);
    }

    .tab.active {
        color: var(--color);
        background: color-mix(in srgb, var(--color) 15%, transparent);
    }

    :global(.tab-icon) {
        width: 1rem;
        height: 1rem;
    }

    .content-editor {
        padding: 1rem;
        border-bottom: 1px solid var(--border-default);
    }

    .textarea {
        width: 100%;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        border-radius: 0.75rem;
        padding: 0.75rem 1rem;
        font-size: 0.875rem;
        resize: none;
        color: var(--text-primary);
    }

    .textarea:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    .editor-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 0.75rem;
    }

    .char-counter {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .char-bar {
        width: 100px;
        height: 4px;
        background: var(--border-default);
        border-radius: 9999px;
        overflow: hidden;
    }

    .char-fill {
        height: 100%;
        background: linear-gradient(90deg, #8b5cf6, #d946ef);
        border-radius: 9999px;
        transition: width 0.2s;
    }

    .char-fill.over {
        background: #ef4444;
    }

    .char-count {
        font-size: 0.75rem;
        color: var(--text-tertiary);
    }

    .char-count.over {
        color: #ef4444;
    }

    .actions {
        display: flex;
        gap: 0.5rem;
    }

    .icon-btn {
        padding: 0.5rem;
        border-radius: 0.5rem;
        background: transparent;
        border: none;
        color: var(--text-tertiary);
        cursor: pointer;
        transition: all 0.2s;
    }

    .icon-btn:hover {
        background: var(--bg-hover);
        color: var(--text-primary);
    }

    :global(.action-icon) {
        width: 1rem;
        height: 1rem;
    }
</style>
