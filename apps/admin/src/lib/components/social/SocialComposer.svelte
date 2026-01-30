<script lang="ts">
    import { fly, fade, scale } from "svelte/transition";
    import { elasticOut, cubicOut } from "svelte/easing";
    import {
        X,
        Plus,
        Upload,
        Link2,
        Clock,
        Wand2,
        Send,
        Loader2,
        Zap,
        Check,
        Sparkles,
        Image as ImageIcon,
        Video,
        Twitter,
        Linkedin,
        Instagram,
        Facebook,
        Youtube,
        Globe,
        MessageCircle,
    } from "lucide-svelte";
    import { socialStore, PLATFORM_SPECS, canPublish } from "$lib/stores";
    import type { Platform } from "$lib/stores";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

    export let selectedTab: "main" | Platform = "main";
    export let fileInput: HTMLInputElement;
    export let dragOver = false;

    // Platform icons mapping
    const platformIcons: Record<Platform, any> = {
        twitter: Twitter,
        linkedin: Linkedin,
        instagram: Instagram,
        facebook: Facebook,
        tiktok: Video,
        youtube: Youtube,
        bluesky: Globe,
        threads: MessageCircle,
        pinterest: ImageIcon,
    };

    $: state = $socialStore;
    $: enabledPlatformsList = state.accounts
        .filter((a) => a.connected)
        .map((a) => a.platform);
    $: directPlatforms = enabledPlatformsList.filter((p) => {
        const spec = PLATFORM_SPECS[p];
        return spec.tier === "direct";
    });
    $: kitPlatforms = enabledPlatformsList.filter((p) => {
        const spec = PLATFORM_SPECS[p];
        return spec.tier === "kit";
    });

    // Character count for gradient bar
    $: currentPost =
        selectedTab !== "main" ? state.platformPosts[selectedTab] : null;
    $: maxChars = (() => {
        if (selectedTab === "main") return 280;
        const spec = PLATFORM_SPECS[selectedTab];
        if (!spec?.text) return 280;
        if ("maxChars" in spec.text && typeof spec.text.maxChars === "number")
            return spec.text.maxChars;
        return 280;
    })();
    $: charCount = currentPost?.charCount || state.mainContent.length;
    $: charPercent = Math.min(100, (charCount / maxChars) * 100);
    $: isOverLimit = charCount > maxChars;

    let hashtagInput = "";
    let textareaFocused = false;

    function handleFileSelect(e: Event) {
        const input = e.currentTarget as HTMLInputElement;
        if (input.files?.length) {
            const files = Array.from(input.files);
            for (const file of files) {
                socialStore.addMedia(file);
            }
            input.value = "";
        }
    }

    function handleFileDrop(e: DragEvent) {
        e.preventDefault();
        dragOver = false;
        if (e.dataTransfer?.files?.length) {
            const files = Array.from(e.dataTransfer.files);
            for (const file of files) {
                socialStore.addMedia(file);
            }
        }
    }

    function handleCustomToggle(e: Event) {
        const checked = (e.currentTarget as HTMLInputElement).checked;
        if (selectedTab !== "main") {
            socialStore.toggleCustomContent(selectedTab, checked);
        }
    }

    function handleCustomContent(e: Event) {
        const value = (e.currentTarget as HTMLTextAreaElement).value;
        if (selectedTab !== "main") {
            socialStore.setCustomContent(selectedTab, value);
        }
    }

    function addHashtag(e: KeyboardEvent) {
        if (e.key === "Enter" && selectedTab !== "main") {
            e.preventDefault();
            if (hashtagInput.trim()) {
                socialStore.addHashtag(selectedTab, hashtagInput.trim());
                hashtagInput = "";
            }
        }
    }

    function removeHashtag(tag: string) {
        if (selectedTab !== "main") {
            socialStore.removeHashtag(selectedTab, tag);
        }
    }

    function handlePublishClick() {
        const directEnabled = directPlatforms.some(
            (p) => state.platformPosts[p]?.enabled,
        );
        if (directEnabled) {
            socialStore.publish();
        }
    }

    function handlePlatformClick(platform: Platform) {
        socialStore.togglePlatform(platform);
    }
</script>

<div class="composer-wrapper">
    <!-- Main Composer Card -->
    <div class="composer-card">
        <!-- Mesh Gradient Header -->
        <div class="composer-header">
            <div class="mesh-gradient" />
            <div class="mesh-accent" />

            <!-- Premium Pill Tabs -->
            <div class="tabs-container">
                <button
                    class="tab-pill {selectedTab === 'main' ? 'active' : ''}"
                    on:click={() => (selectedTab = "main")}
                >
                    <Sparkles class="w-4 h-4" />
                    <span>Global</span>
                </button>

                {#each enabledPlatformsList as platform (platform)}
                    {@const spec = PLATFORM_SPECS[platform]}
                    <button
                        class="tab-pill {selectedTab === platform
                            ? 'active'
                            : ''}"
                        style="--platform-color: {spec.color}"
                        on:click={() => (selectedTab = platform)}
                        in:scale={{ duration: 200, easing: elasticOut }}
                    >
                        <svelte:component
                            this={platformIcons[platform]}
                            class="w-4 h-4"
                        />
                        <span class="hidden sm:inline">{spec.name}</span>
                    </button>
                {/each}
            </div>
        </div>

        <!-- Editor Area with Premium Styling -->
        <div class="editor-area">
            {#if selectedTab === "main"}
                <div class="textarea-wrapper" class:focused={textareaFocused}>
                    <div class="textarea-glow" />
                    <textarea
                        bind:value={state.mainContent}
                        on:input={(e) =>
                            socialStore.setContent(e.currentTarget.value)}
                        on:focus={() => (textareaFocused = true)}
                        on:blur={() => (textareaFocused = false)}
                        placeholder="✨ What's on your mind? Write once, publish everywhere..."
                        class="composer-textarea"
                        rows="5"
                    ></textarea>

                    <!-- AI Assist Button -->
                    <div class="ai-button-container">
                        <LiquidButton
                            size="sm"
                            variant="ghost"
                            on:click={() => socialStore.generateAllAIContent()}
                            disabled={state.isGeneratingAI}
                        >
                            {#if state.isGeneratingAI}
                                <Loader2 class="w-4 h-4 mr-1 animate-spin" />
                            {:else}
                                <Wand2 class="w-4 h-4 mr-1" />
                            {/if}
                            AI Magic
                        </LiquidButton>
                    </div>
                </div>

                <!-- Character Counter Bar -->
                <div class="char-bar-container">
                    <div class="char-bar">
                        <div
                            class="char-fill"
                            class:over-limit={isOverLimit}
                            style="width: {charPercent}%"
                        />
                    </div>
                    <span class="char-count" class:over-limit={isOverLimit}>
                        {state.mainContent.length} chars
                    </span>
                </div>
            {:else}
                {@const post = state.platformPosts[selectedTab]}
                {@const spec = PLATFORM_SPECS[selectedTab]}

                <div class="platform-editor" in:fly={{ y: 10, duration: 200 }}>
                    <!-- Platform Header -->
                    <div
                        class="platform-header"
                        style="--platform-color: {spec.color}"
                    >
                        <label class="custom-toggle">
                            <input
                                type="checkbox"
                                checked={post.useCustom}
                                on:change={handleCustomToggle}
                            />
                            <span class="toggle-track">
                                <span class="toggle-thumb" />
                            </span>
                            <span class="toggle-label">
                                Customize for <strong
                                    style="color: {spec.color}"
                                    >{spec.name}</strong
                                >
                            </span>
                        </label>

                        <div
                            class="char-indicator"
                            class:over-limit={post.charCount > maxChars}
                        >
                            <div class="char-ring">
                                <svg viewBox="0 0 36 36">
                                    <circle
                                        cx="18"
                                        cy="18"
                                        r="16"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="2"
                                        opacity="0.2"
                                    />
                                    <circle
                                        cx="18"
                                        cy="18"
                                        r="16"
                                        fill="none"
                                        stroke="url(#charGradient)"
                                        stroke-width="2"
                                        stroke-dasharray="{Math.min(
                                            100,
                                            (post.charCount / maxChars) * 100,
                                        )}, 100"
                                        stroke-linecap="round"
                                        transform="rotate(-90 18 18)"
                                    />
                                    <defs>
                                        <linearGradient
                                            id="charGradient"
                                            x1="0%"
                                            y1="0%"
                                            x2="100%"
                                            y2="0%"
                                        >
                                            <stop
                                                offset="0%"
                                                stop-color="#8b5cf6"
                                            />
                                            <stop
                                                offset="100%"
                                                stop-color="#d946ef"
                                            />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                            <span class="char-text"
                                >{post.charCount}/{maxChars}</span
                            >
                        </div>
                    </div>

                    {#if post.useCustom}
                        <div in:fly={{ y: 5, duration: 150 }}>
                            <textarea
                                value={post.customContent}
                                on:input={handleCustomContent}
                                class="platform-textarea"
                                placeholder="Custom content for {spec.name}..."
                            ></textarea>

                            <!-- Hashtag Manager -->
                            <div class="hashtag-manager">
                                <div class="hashtags-list">
                                    {#each post.hashtags as tag (tag)}
                                        <span
                                            class="hashtag-chip"
                                            in:scale={{
                                                duration: 150,
                                                easing: elasticOut,
                                            }}
                                            out:fade={{ duration: 100 }}
                                        >
                                            #{tag}
                                            <button
                                                on:click={() =>
                                                    removeHashtag(tag)}
                                                class="hashtag-remove"
                                            >
                                                <X class="w-3 h-3" />
                                            </button>
                                        </span>
                                    {/each}
                                    <input
                                        type="text"
                                        bind:value={hashtagInput}
                                        on:keydown={addHashtag}
                                        placeholder={post.hashtags.length === 0
                                            ? "Add #hashtags..."
                                            : "+"}
                                        class="hashtag-input"
                                    />
                                </div>
                            </div>
                        </div>
                    {:else}
                        <div class="global-preview" in:fade={{ duration: 150 }}>
                            <p>
                                {state.mainContent ||
                                    "Start writing in Global Content..."}
                            </p>
                        </div>
                    {/if}
                </div>
            {/if}
        </div>

        <!-- Premium Media Dropzone -->
        <div
            class="media-dropzone"
            class:drag-active={dragOver}
            class:has-media={state.media.length > 0}
            on:dragover|preventDefault={() => (dragOver = true)}
            on:dragleave={() => (dragOver = false)}
            on:drop={handleFileDrop}
            role="button"
            tabindex="0"
        >
            <div class="dropzone-glow" />

            {#if state.media.length > 0}
                <div class="media-grid">
                    {#each state.media as media (media.id)}
                        <div
                            class="media-item"
                            in:scale={{ duration: 200, easing: elasticOut }}
                        >
                            {#if media.type === "image"}
                                <img src={media.url} alt="" />
                            {:else}
                                <video src={media.url} muted></video>
                            {/if}
                            <div class="media-overlay">
                                <button
                                    class="media-remove"
                                    on:click={() =>
                                        socialStore.removeMedia(media.id)}
                                >
                                    <X class="w-4 h-4" />
                                </button>
                            </div>
                            <span class="media-size">
                                {media.originalDimensions.width}×{media
                                    .originalDimensions.height}
                            </span>
                        </div>
                    {/each}
                    <button
                        class="add-more-btn"
                        on:click={() => fileInput.click()}
                    >
                        <Plus class="w-5 h-5" />
                        <span>Add</span>
                    </button>
                </div>
            {:else}
                <div
                    class="upload-prompt"
                    on:click={() => fileInput.click()}
                    on:keydown={(e) => e.key === "Enter" && fileInput.click()}
                    role="button"
                    tabindex="0"
                >
                    <div class="upload-icon">
                        <Upload class="w-6 h-6" />
                    </div>
                    <h3>Drop media here</h3>
                    <p>or click to browse</p>
                    <span class="upload-formats">JPG, PNG, GIF, MP4</span>
                </div>
            {/if}

            <input
                bind:this={fileInput}
                type="file"
                accept="image/*,video/*"
                class="hidden"
                on:change={handleFileSelect}
                multiple
            />
        </div>

        <!-- Floating Glass Toolbar -->
        <div class="action-toolbar">
            <div class="toolbar-left">
                <div class="link-input-group">
                    <Link2 class="w-4 h-4" />
                    <input
                        type="url"
                        bind:value={state.link}
                        on:input={(e) =>
                            socialStore.setLink(e.currentTarget.value)}
                        placeholder="Add link..."
                    />
                </div>

                <LiquidButton
                    size="sm"
                    variant={state.showScheduler ? "primary" : "ghost"}
                    on:click={() =>
                        socialStore.toggleScheduler(!state.showScheduler)}
                >
                    <Clock class="w-4 h-4" />
                    <span class="hidden sm:inline ml-1">Schedule</span>
                </LiquidButton>
            </div>

            <LiquidButton
                variant="primary"
                disabled={!$canPublish}
                on:click={handlePublishClick}
            >
                {#if state.isPublishing}
                    <Loader2 class="w-4 h-4 mr-2 animate-spin" />
                    Publishing...
                {:else}
                    <Send class="w-4 h-4 mr-2" />
                    {state.showScheduler ? "Schedule" : "Publish"}
                {/if}
            </LiquidButton>
        </div>
    </div>

    <!-- Platform Selection Grid -->
    <div class="platforms-grid-card">
        <div class="grid-header">
            <Zap class="w-4 h-4" />
            <span>Target Platforms</span>
        </div>

        <div class="platforms-grid">
            {#each directPlatforms as platformId (platformId)}
                {@const spec = PLATFORM_SPECS[platformId]}
                {@const isEnabled = state.platformPosts[platformId]?.enabled}
                <button
                    class="platform-card"
                    class:selected={isEnabled}
                    style="--platform-color: {spec.color}"
                    on:click={() => handlePlatformClick(platformId)}
                >
                    <div class="platform-glow" />
                    <div class="platform-icon">
                        <svelte:component
                            this={platformIcons[platformId]}
                            class="w-5 h-5"
                        />
                    </div>
                    <div class="platform-info">
                        <span class="platform-name">{spec.name}</span>
                        <span class="platform-username">
                            {state.accounts.find(
                                (a) => a.platform === platformId,
                            )?.username || "Not connected"}
                        </span>
                    </div>
                    {#if isEnabled}
                        <div
                            class="platform-check"
                            in:scale={{ duration: 200, easing: elasticOut }}
                        >
                            <Check class="w-3 h-3" />
                        </div>
                    {/if}
                </button>
            {/each}
        </div>
    </div>
</div>

<style>
    /* ========================================
       COMPOSER WRAPPER
       ======================================== */
    .composer-wrapper {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    /* ========================================
       MAIN COMPOSER CARD
       ======================================== */
    .composer-card {
        background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.03) 0%,
            rgba(255, 255, 255, 0.01) 100%
        );
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 1.5rem;
        overflow: hidden;
        box-shadow:
            0 4px 24px rgba(0, 0, 0, 0.2),
            0 0 0 1px rgba(255, 255, 255, 0.05) inset;
    }

    /* ========================================
       MESH GRADIENT HEADER
       ======================================== */
    .composer-header {
        position: relative;
        padding: 1rem 1.25rem;
        overflow: hidden;
    }

    .mesh-gradient {
        position: absolute;
        inset: 0;
        background:
            radial-gradient(
                ellipse at 0% 0%,
                rgba(139, 92, 246, 0.15) 0%,
                transparent 50%
            ),
            radial-gradient(
                ellipse at 100% 0%,
                rgba(217, 70, 239, 0.1) 0%,
                transparent 50%
            ),
            radial-gradient(
                ellipse at 50% 100%,
                rgba(6, 182, 212, 0.08) 0%,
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
            rgba(139, 92, 246, 0.5),
            rgba(217, 70, 239, 0.5),
            transparent
        );
    }

    /* ========================================
       PILL TABS
       ======================================== */
    .tabs-container {
        position: relative;
        display: flex;
        gap: 0.5rem;
        overflow-x: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
        padding-bottom: 0.25rem;
    }

    .tabs-container::-webkit-scrollbar {
        display: none;
    }

    .tab-pill {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text-tertiary);
        background: transparent;
        border: 1px solid transparent;
        border-radius: 9999px;
        white-space: nowrap;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .tab-pill:hover {
        color: var(--text-secondary);
        background: rgba(255, 255, 255, 0.05);
    }

    .tab-pill.active {
        color: var(--platform-color, #8b5cf6);
        background: rgba(139, 92, 246, 0.1);
        border-color: rgba(139, 92, 246, 0.3);
        box-shadow:
            0 0 20px rgba(139, 92, 246, 0.2),
            0 0 0 1px rgba(139, 92, 246, 0.1) inset;
    }

    /* ========================================
       EDITOR AREA
       ======================================== */
    .editor-area {
        padding: 1.5rem;
    }

    .textarea-wrapper {
        position: relative;
        border-radius: 1rem;
        overflow: hidden;
    }

    .textarea-glow {
        position: absolute;
        inset: -2px;
        background: linear-gradient(
            135deg,
            rgba(139, 92, 246, 0.3),
            rgba(217, 70, 239, 0.3)
        );
        border-radius: 1rem;
        opacity: 0;
        transition: opacity 0.3s ease;
        pointer-events: none;
        filter: blur(8px);
    }

    .textarea-wrapper.focused .textarea-glow {
        opacity: 0.5;
    }

    .composer-textarea {
        position: relative;
        width: 100%;
        min-height: 150px;
        padding: 1.25rem;
        font-size: 1.125rem;
        line-height: 1.6;
        color: var(--text-primary);
        background: rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 1rem;
        resize: none;
        transition: all 0.3s ease;
    }

    .composer-textarea::placeholder {
        color: var(--text-tertiary);
    }

    .composer-textarea:focus {
        outline: none;
        border-color: rgba(139, 92, 246, 0.5);
        box-shadow:
            0 0 0 3px rgba(139, 92, 246, 0.1),
            0 0 30px rgba(139, 92, 246, 0.1);
    }

    .ai-button-container {
        position: absolute;
        bottom: 1rem;
        right: 1rem;
    }

    /* ========================================
       CHARACTER BAR
       ======================================== */
    .char-bar-container {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-top: 0.75rem;
        padding: 0 0.25rem;
    }

    .char-bar {
        flex: 1;
        height: 3px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 9999px;
        overflow: hidden;
    }

    .char-fill {
        height: 100%;
        background: linear-gradient(90deg, #8b5cf6, #d946ef);
        border-radius: 9999px;
        transition: width 0.2s ease;
    }

    .char-fill.over-limit {
        background: linear-gradient(90deg, #ef4444, #f97316);
    }

    .char-count {
        font-size: 0.75rem;
        color: var(--text-tertiary);
        font-variant-numeric: tabular-nums;
    }

    .char-count.over-limit {
        color: #ef4444;
    }

    /* ========================================
       PLATFORM EDITOR
       ======================================== */
    .platform-editor {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .platform-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1rem;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 0.75rem;
        border: 1px solid rgba(255, 255, 255, 0.05);
    }

    .custom-toggle {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        cursor: pointer;
    }

    .custom-toggle input {
        display: none;
    }

    .toggle-track {
        position: relative;
        width: 2.5rem;
        height: 1.5rem;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 9999px;
        transition: background 0.2s ease;
    }

    .custom-toggle input:checked + .toggle-track {
        background: linear-gradient(90deg, #8b5cf6, #d946ef);
    }

    .toggle-thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 1.25rem;
        height: 1.25rem;
        background: white;
        border-radius: 9999px;
        transition: transform 0.2s ease;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .custom-toggle input:checked + .toggle-track .toggle-thumb {
        transform: translateX(1rem);
    }

    .toggle-label {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }

    .char-indicator {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .char-ring {
        width: 1.5rem;
        height: 1.5rem;
    }

    .char-ring svg {
        width: 100%;
        height: 100%;
    }

    .char-text {
        font-size: 0.7rem;
        font-family: monospace;
        color: var(--text-tertiary);
    }

    .char-indicator.over-limit .char-text {
        color: #ef4444;
    }

    .platform-textarea {
        width: 100%;
        min-height: 120px;
        padding: 1rem;
        font-size: 0.9375rem;
        color: var(--text-primary);
        background: rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 0.75rem;
        resize: none;
        transition: all 0.2s ease;
    }

    .platform-textarea:focus {
        outline: none;
        border-color: var(--platform-color, rgba(139, 92, 246, 0.5));
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    /* ========================================
       HASHTAG MANAGER
       ======================================== */
    .hashtag-manager {
        padding: 0.5rem;
        background: rgba(0, 0, 0, 0.15);
        border-radius: 0.75rem;
        border: 1px solid rgba(255, 255, 255, 0.05);
    }

    .hashtags-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        padding: 0.25rem;
    }

    .hashtag-chip {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0.5rem 0.25rem 0.75rem;
        font-size: 0.8125rem;
        font-weight: 500;
        color: #a78bfa;
        background: rgba(139, 92, 246, 0.15);
        border: 1px solid rgba(139, 92, 246, 0.3);
        border-radius: 9999px;
    }

    .hashtag-remove {
        display: flex;
        padding: 0.125rem;
        color: #a78bfa;
        background: transparent;
        border: none;
        border-radius: 9999px;
        cursor: pointer;
        transition: all 0.15s ease;
    }

    .hashtag-remove:hover {
        color: #ef4444;
        background: rgba(239, 68, 68, 0.2);
    }

    .hashtag-input {
        flex: 1;
        min-width: 80px;
        padding: 0.25rem 0.5rem;
        font-size: 0.875rem;
        color: var(--text-primary);
        background: transparent;
        border: none;
    }

    .hashtag-input:focus {
        outline: none;
    }

    .hashtag-input::placeholder {
        color: var(--text-tertiary);
    }

    /* ========================================
       GLOBAL PREVIEW
       ======================================== */
    .global-preview {
        padding: 1rem;
        background: rgba(255, 255, 255, 0.02);
        border: 1px dashed rgba(255, 255, 255, 0.1);
        border-radius: 0.75rem;
        opacity: 0.6;
    }

    .global-preview p {
        font-size: 0.875rem;
        color: var(--text-secondary);
        white-space: pre-wrap;
    }

    /* ========================================
       MEDIA DROPZONE
       ======================================== */
    .media-dropzone {
        position: relative;
        margin: 0 1.5rem 1.5rem;
        border-radius: 1rem;
        border: 2px dashed rgba(255, 255, 255, 0.1);
        overflow: hidden;
        transition: all 0.3s ease;
    }

    .media-dropzone:hover {
        border-color: rgba(139, 92, 246, 0.3);
    }

    .media-dropzone.drag-active {
        border-color: #8b5cf6;
        background: rgba(139, 92, 246, 0.1);
        transform: scale(1.01);
    }

    .dropzone-glow {
        position: absolute;
        inset: -2px;
        background: linear-gradient(
            135deg,
            rgba(139, 92, 246, 0.4),
            rgba(217, 70, 239, 0.4)
        );
        border-radius: 1rem;
        opacity: 0;
        transition: opacity 0.3s ease;
        pointer-events: none;
        filter: blur(12px);
    }

    .media-dropzone:hover .dropzone-glow,
    .media-dropzone.drag-active .dropzone-glow {
        opacity: 0.3;
    }

    .upload-prompt {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2.5rem;
        text-align: center;
        cursor: pointer;
    }

    .upload-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 3.5rem;
        height: 3.5rem;
        margin-bottom: 1rem;
        color: #8b5cf6;
        background: rgba(139, 92, 246, 0.1);
        border-radius: 9999px;
        transition: all 0.3s ease;
    }

    .media-dropzone:hover .upload-icon {
        transform: scale(1.1);
        box-shadow: 0 0 20px rgba(139, 92, 246, 0.3);
    }

    .upload-prompt h3 {
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 0.25rem;
    }

    .upload-prompt p {
        font-size: 0.8125rem;
        color: var(--text-secondary);
    }

    .upload-formats {
        margin-top: 0.75rem;
        font-size: 0.6875rem;
        color: var(--text-tertiary);
    }

    .media-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 0.75rem;
        padding: 1rem;
    }

    .media-item {
        position: relative;
        aspect-ratio: 1;
        border-radius: 0.75rem;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .media-item img,
    .media-item video {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .media-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.5);
        opacity: 0;
        transition: opacity 0.2s ease;
    }

    .media-item:hover .media-overlay {
        opacity: 1;
    }

    .media-remove {
        display: flex;
        padding: 0.5rem;
        color: white;
        background: rgba(239, 68, 68, 0.8);
        border: none;
        border-radius: 9999px;
        cursor: pointer;
        transition: all 0.15s ease;
    }

    .media-remove:hover {
        background: #ef4444;
        transform: scale(1.1);
    }

    .media-size {
        position: absolute;
        bottom: 0.25rem;
        right: 0.25rem;
        padding: 0.125rem 0.375rem;
        font-size: 0.625rem;
        font-family: monospace;
        color: white;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(4px);
        border-radius: 0.25rem;
    }

    .add-more-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
        aspect-ratio: 1;
        color: var(--text-tertiary);
        background: transparent;
        border: 1px dashed rgba(255, 255, 255, 0.2);
        border-radius: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .add-more-btn:hover {
        color: #8b5cf6;
        border-color: #8b5cf6;
        background: rgba(139, 92, 246, 0.1);
    }

    .add-more-btn span {
        font-size: 0.6875rem;
    }

    /* ========================================
       ACTION TOOLBAR
       ======================================== */
    .action-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        background: rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(12px);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .toolbar-left {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .link-input-group {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 0.75rem;
        color: var(--text-tertiary);
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 0.5rem;
        transition: all 0.2s ease;
    }

    .link-input-group:focus-within {
        border-color: rgba(139, 92, 246, 0.5);
        box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.1);
    }

    .link-input-group input {
        width: 8rem;
        font-size: 0.875rem;
        color: var(--text-primary);
        background: transparent;
        border: none;
    }

    .link-input-group input:focus {
        outline: none;
    }

    .link-input-group input::placeholder {
        color: var(--text-tertiary);
    }

    @media (min-width: 640px) {
        .link-input-group input {
            width: 12rem;
        }
    }

    /* ========================================
       PLATFORMS GRID CARD
       ======================================== */
    .platforms-grid-card {
        padding: 1.25rem;
        background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.03) 0%,
            rgba(255, 255, 255, 0.01) 100%
        );
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 1.25rem;
    }

    .grid-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-secondary);
    }

    .grid-header :global(svg) {
        color: #8b5cf6;
    }

    .platforms-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
    }

    @media (min-width: 768px) {
        .platforms-grid {
            grid-template-columns: repeat(4, 1fr);
        }
    }

    .platform-card {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.875rem;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 1rem;
        cursor: pointer;
        overflow: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .platform-card:hover {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.1);
        transform: translateY(-2px);
    }

    .platform-card.selected {
        background: rgba(139, 92, 246, 0.1);
        border-color: rgba(139, 92, 246, 0.4);
        box-shadow: 0 0 20px rgba(139, 92, 246, 0.15);
    }

    .platform-glow {
        position: absolute;
        inset: 0;
        background: radial-gradient(
            circle at center,
            var(--platform-color),
            transparent
        );
        opacity: 0;
        transition: opacity 0.3s ease;
        pointer-events: none;
    }

    .platform-card:hover .platform-glow {
        opacity: 0.08;
    }

    .platform-card.selected .platform-glow {
        opacity: 0.12;
    }

    .platform-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.25rem;
        height: 2.25rem;
        background: rgba(0, 0, 0, 0.2);
        border-radius: 0.625rem;
        transition: all 0.2s ease;
    }

    .platform-icon :global(svg) {
        color: var(--platform-color);
    }

    .platform-card:hover .platform-icon {
        transform: scale(1.1);
    }

    .platform-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
    }

    .platform-name {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text-primary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .platform-username {
        font-size: 0.6875rem;
        color: var(--text-tertiary);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .platform-check {
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.25rem;
        height: 1.25rem;
        color: white;
        background: linear-gradient(135deg, #8b5cf6, #d946ef);
        border-radius: 9999px;
        box-shadow: 0 2px 8px rgba(139, 92, 246, 0.4);
    }

    /* ========================================
       UTILITIES
       ======================================== */
    .hidden {
        display: none;
    }
</style>
