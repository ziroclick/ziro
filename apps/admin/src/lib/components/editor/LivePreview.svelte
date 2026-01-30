<script lang="ts">
    import { createEventDispatcher, onMount, onDestroy } from "svelte";
    import {
        Monitor,
        Tablet,
        Smartphone,
        RefreshCw,
        ExternalLink,
    } from "lucide-svelte";

    export let content: any[] = [];
    export let previewUrl: string | null = null;
    export let showViewportSwitcher = true;

    const dispatch = createEventDispatcher<{
        sectionClick: { id: string };
        refresh: void;
    }>();

    let viewport: "desktop" | "tablet" | "mobile" = "desktop";
    let iframeRef: HTMLIFrameElement | null = null;
    let isRefreshing = false;

    const viewportSizes = {
        desktop: { width: "100%", label: "Desktop" },
        tablet: { width: "768px", label: "Tablet" },
        mobile: { width: "375px", label: "Mobile" },
    };

    // PostMessage communication with iframe
    function sendToPreview(message: any) {
        if (iframeRef?.contentWindow) {
            iframeRef.contentWindow.postMessage(
                { type: "ZIRO_PREVIEW", ...message },
                "*",
            );
        }
    }

    // Update preview when content changes
    $: if (content && iframeRef) {
        sendToPreview({ action: "UPDATE_CONTENT", content });
    }

    function handleMessage(event: MessageEvent) {
        if (event.data?.type === "ZIRO_PREVIEW_READY") {
            sendToPreview({ action: "UPDATE_CONTENT", content });
        }
        if (event.data?.type === "ZIRO_SECTION_CLICK") {
            dispatch("sectionClick", { id: event.data.sectionId });
        }
    }

    function refresh() {
        isRefreshing = true;
        if (iframeRef) {
            iframeRef.src = iframeRef.src;
        }
        dispatch("refresh");
        setTimeout(() => (isRefreshing = false), 500);
    }

    function openInNewTab() {
        if (previewUrl) {
            window.open(previewUrl, "_blank");
        }
    }

    onMount(() => {
        window.addEventListener("message", handleMessage);
    });

    onDestroy(() => {
        window.removeEventListener("message", handleMessage);
    });
</script>

<div class="live-preview">
    {#if showViewportSwitcher}
        <div class="preview-toolbar">
            <div class="viewport-switcher">
                <button
                    class="viewport-btn"
                    class:active={viewport === "desktop"}
                    on:click={() => (viewport = "desktop")}
                    title="Desktop"
                >
                    <Monitor class="w-4 h-4" />
                </button>
                <button
                    class="viewport-btn"
                    class:active={viewport === "tablet"}
                    on:click={() => (viewport = "tablet")}
                    title="Tablet"
                >
                    <Tablet class="w-4 h-4" />
                </button>
                <button
                    class="viewport-btn"
                    class:active={viewport === "mobile"}
                    on:click={() => (viewport = "mobile")}
                    title="Mobile"
                >
                    <Smartphone class="w-4 h-4" />
                </button>
            </div>

            <div class="preview-actions">
                <button class="action-btn" on:click={refresh} title="Refresh">
                    <span class:animate-spin={isRefreshing}>
                        <RefreshCw class="w-4 h-4" />
                    </span>
                </button>
                {#if previewUrl}
                    <button
                        class="action-btn"
                        on:click={openInNewTab}
                        title="Open in new tab"
                    >
                        <ExternalLink class="w-4 h-4" />
                    </button>
                {/if}
            </div>
        </div>
    {/if}

    <div class="preview-container">
        <div
            class="preview-frame"
            style="width: {viewportSizes[viewport]
                .width}; transition: width 0.3s ease"
        >
            {#if previewUrl}
                <iframe
                    bind:this={iframeRef}
                    src={previewUrl}
                    title="Page Preview"
                    class="preview-iframe"
                ></iframe>
            {:else}
                <!-- Inline preview for content array -->
                <div class="inline-preview">
                    {#each content as section, i}
                        <div
                            class="preview-section"
                            role="button"
                            tabindex="0"
                            on:click={() =>
                                dispatch("sectionClick", {
                                    id: section.id || `section-${i}`,
                                })}
                            on:keydown
                        >
                            {#if section.type === "section" || section.type === "hero"}
                                <div
                                    class="section-block"
                                    style="background: {section.props
                                        ?.background ||
                                        '#fff'}; padding: {section.props
                                        ?.padding || '2rem'}"
                                >
                                    {#if section.children}
                                        {#each section.children as child}
                                            {#if child.type === "heading"}
                                                <div
                                                    class="preview-heading"
                                                    style="font-size: {child
                                                        .props?.level === 1
                                                        ? '2rem'
                                                        : '1.5rem'}"
                                                >
                                                    {child.props?.text ||
                                                        "Heading"}
                                                </div>
                                            {:else if child.type === "paragraph"}
                                                <p class="preview-text">
                                                    {child.props?.text ||
                                                        "Paragraph text"}
                                                </p>
                                            {:else if child.type === "button"}
                                                <button class="preview-button"
                                                    >{child.props?.text ||
                                                        "Button"}</button
                                                >
                                            {:else if child.type === "grid"}
                                                <div
                                                    class="preview-grid"
                                                    style="grid-template-columns: repeat({child
                                                        .props?.columns ||
                                                        3}, 1fr)"
                                                >
                                                    {#if child.children}
                                                        {#each child.children as gridChild}
                                                            <div
                                                                class="preview-card"
                                                            >
                                                                <strong
                                                                    >{gridChild
                                                                        .props
                                                                        ?.title ||
                                                                        "Card"}</strong
                                                                >
                                                                <p>
                                                                    {gridChild
                                                                        .props
                                                                        ?.description ||
                                                                        ""}
                                                                </p>
                                                            </div>
                                                        {/each}
                                                    {/if}
                                                </div>
                                            {/if}
                                        {/each}
                                    {/if}
                                </div>
                            {:else}
                                <div class="generic-section">
                                    <span class="text-xs text-gray-400"
                                        >{section.type}</span
                                    >
                                </div>
                            {/if}
                        </div>
                    {/each}

                    {#if content.length === 0}
                        <div class="empty-preview">
                            <p>No hay contenido para previsualizar</p>
                            <p class="text-sm text-gray-400">
                                Genera una página o añade secciones
                            </p>
                        </div>
                    {/if}
                </div>
            {/if}
        </div>
    </div>
</div>

<style>
    .live-preview {
        display: flex;
        flex-direction: column;
        height: 100%;
        background: var(--bg-base, #f3f4f6);
    }

    .preview-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem 1rem;
        background: var(--bg-surface, white);
        border-bottom: 1px solid var(--border-default, #e5e7eb);
    }

    .viewport-switcher {
        display: flex;
        gap: 0.25rem;
        background: var(--bg-elevated, #f9fafb);
        padding: 0.25rem;
        border-radius: 0.5rem;
    }

    .viewport-btn {
        padding: 0.5rem;
        border-radius: 0.375rem;
        color: var(--text-tertiary, #9ca3af);
        transition: all 0.15s;
    }

    .viewport-btn:hover {
        color: var(--text-primary, #111827);
    }

    .viewport-btn.active {
        background: var(--bg-surface, white);
        color: var(--accent-primary, #8b5cf6);
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .preview-actions {
        display: flex;
        gap: 0.5rem;
    }

    .action-btn {
        padding: 0.5rem;
        border-radius: 0.375rem;
        color: var(--text-tertiary, #9ca3af);
        transition: all 0.15s;
    }

    .action-btn:hover {
        color: var(--text-primary, #111827);
        background: var(--bg-elevated, #f9fafb);
    }

    .preview-container {
        flex: 1;
        overflow: auto;
        padding: 1rem;
        display: flex;
        justify-content: center;
    }

    .preview-frame {
        background: white;
        border-radius: 0.5rem;
        box-shadow:
            0 4px 6px -1px rgba(0, 0, 0, 0.1),
            0 2px 4px -1px rgba(0, 0, 0, 0.06);
        overflow: hidden;
        min-height: 600px;
    }

    .preview-iframe {
        width: 100%;
        height: 100%;
        min-height: 600px;
        border: none;
    }

    .inline-preview {
        min-height: 100%;
    }

    .preview-section {
        cursor: pointer;
        transition: outline 0.15s;
    }

    .preview-section:hover {
        outline: 2px solid var(--accent-primary, #8b5cf6);
        outline-offset: -2px;
    }

    .section-block {
        text-align: center;
    }

    .preview-heading {
        font-weight: 700;
        margin-bottom: 0.5rem;
        color: inherit;
    }

    .preview-text {
        color: inherit;
        opacity: 0.8;
        margin-bottom: 1rem;
    }

    .preview-button {
        padding: 0.75rem 1.5rem;
        background: var(--accent-primary, #8b5cf6);
        color: white;
        border-radius: 0.5rem;
        font-weight: 500;
    }

    .preview-grid {
        display: grid;
        gap: 1rem;
        margin-top: 1rem;
    }

    .preview-card {
        background: rgba(255, 255, 255, 0.9);
        padding: 1rem;
        border-radius: 0.5rem;
        text-align: center;
    }

    .generic-section {
        padding: 2rem;
        background: #f9fafb;
        text-align: center;
    }

    .empty-preview {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        min-height: 400px;
        color: var(--text-secondary, #6b7280);
    }
</style>
