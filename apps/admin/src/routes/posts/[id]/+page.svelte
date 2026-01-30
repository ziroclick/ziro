<script lang="ts">
  /**
   * Post Editor Page (Refactored)
   * Uses modular components for a cleaner, maintainable structure
   */
  import { onMount } from "svelte";
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import {
    Save,
    Eye,
    EyeOff,
    ArrowLeft,
    Loader2,
    FileText,
    Megaphone,
    Wand2,
    Send,
    Plus,
    Globe,
    Zap,
  } from "lucide-svelte";

  // Stores
  import { postsStore } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import { api } from "$lib/api/client";
  import type { Post } from "@ziro/types";

  // Config
  import {
    type Platform,
    PLATFORM_SPECS,
    ALL_PLATFORMS,
    getSmartContent,
  } from "$lib/config/platforms";

  // Components
  import SeoPanel from "$lib/components/seo/SeoPanel.svelte";
  import PlatformSelector from "$lib/components/social/PlatformSelector.svelte";
  import SocialPreview from "$lib/components/social/SocialPreview.svelte";
  import FeaturedImageCard from "$lib/components/posts/FeaturedImageCard.svelte";
  import ScheduleCard from "$lib/components/posts/ScheduleCard.svelte";

  // Route params
  let id = "";
  $: id = $page.params.id ?? "";

  // Core state
  let isLoading = true;
  let isSaving = false;
  let saveStatus: "idle" | "saving" | "saved" | "error" = "idle";
  let post: Post | null = null;

  // Post data
  let title = "";
  let content = "";
  let contentHtml = "";
  let status: "draft" | "published" | "scheduled" = "draft";
  let featuredImage: string | null = null;
  let contentType: "article" | "announcement" = "announcement";

  // View & Preview
  let showPreview = true;
  let previewPlatform: Platform = "bluesky";
  let isAdaptingAI = false;

  // Schedule
  let scheduleDate = "";
  let scheduleTime = "";

  // SEO
  let seoTitle = "";
  let seoDescription = "";
  let seoSlug = "";

  // Platform state
  type ExtendedPlatform = (typeof PLATFORM_SPECS)[Platform] & {
    connected: boolean;
    username?: string;
    postUrl?: string;
    selected: boolean;
  };

  let platforms: ExtendedPlatform[] = ALL_PLATFORMS.map((spec) => ({
    ...spec,
    connected: false,
    username: "",
    selected: ["twitter", "linkedin", "bluesky"].includes(spec.id),
  }));

  let selectedPlatforms = new Set<Platform>(["twitter", "linkedin", "bluesky"]);
  let adaptedContent: Record<Platform, string> = {
    twitter: "",
    linkedin: "",
    bluesky: "",
    threads: "",
    instagram: "",
    facebook: "",
    tiktok: "",
  };

  // Publishing state
  let isPublishing = false;
  let publishingPlatform: Platform | null = null;

  // Computed
  $: plainText =
    typeof contentHtml === "string"
      ? contentHtml.replace(/<[^>]*>/g, "").trim()
      : "";
  $: websiteUrl = `https://your-site.com/blog/${id}`;
  $: connectedPlatforms = platforms.filter((p) => p.connected);
  $: selectedCount = [...selectedPlatforms].filter(
    (id) => platforms.find((p) => p.id === id)?.connected,
  ).length;
  $: canPublish = selectedCount > 0 && plainText.trim().length > 0;

  // Initialize adapted content when text changes
  $: if (plainText) {
    platforms.forEach((p) => {
      if (!adaptedContent[p.id]) {
        adaptedContent[p.id] = getSmartContent(
          plainText,
          p.id,
          contentType,
          websiteUrl,
        );
      }
    });
  }

  // Initialize SEO from title
  $: if (title && !seoTitle) {
    seoTitle = title;
    generateSlug();
  }

  onMount(async () => {
    if (!id) return;

    try {
      const existing = await postsStore.getById(id);
      if (!existing) {
        toastStore.error("Post not found");
        goto("/posts");
        return;
      }

      post = existing;
      const anyPost = existing as any;
      title = existing.title || "";
      const rawContent = anyPost.contentHtml || anyPost.content || "";
      content = typeof rawContent === "string" ? rawContent : "";
      contentHtml = content;
      status = anyPost.status || "draft";
      featuredImage = anyPost.featuredImage || null;

      // Detect content type
      const textLen =
        typeof content === "string"
          ? content.replace(/<[^>]*>/g, "").length
          : 0;
      contentType = textLen > 500 ? "article" : "announcement";

      // Load connected accounts
      try {
        const response = await api.get<{
          accounts: Array<{ platform: string; platformUsername: string }>;
        }>("/social/accounts");
        if (response.accounts?.length > 0) {
          response.accounts.forEach((acc) => {
            const platform = platforms.find((p) => p.id === acc.platform);
            if (platform) {
              platform.connected = true;
              platform.username = acc.platformUsername;
              selectedPlatforms.add(platform.id);
            }
          });
          platforms = platforms;
          selectedPlatforms = selectedPlatforms;

          // Set first connected as preview
          if (connectedPlatforms[0]) {
            previewPlatform = connectedPlatforms[0].id;
          }
        }
      } catch (e) {
        console.log("Social accounts fetch failed:", e);
      }
    } catch (error) {
      console.error("Error loading post:", error);
      toastStore.error("Failed to load post");
    } finally {
      isLoading = false;
    }
  });

  // Save post
  async function handleSave() {
    if (!title.trim()) {
      toastStore.error("Title is required");
      return;
    }

    // Optimistic UI - don't block fully, just show status
    isSaving = true;
    saveStatus = "saving";

    try {
      // Fire request but assumes success visually
      await postsStore.update(id, {
        title,
        content: contentHtml,
        contentHtml,
        status,
        featuredImage,
      } as any);

      saveStatus = "saved";
      toastStore.success("Post saved");

      // Reset status after a moment
      setTimeout(() => {
        if (saveStatus === "saved") saveStatus = "idle";
      }, 2000);
    } catch (error) {
      console.error("Save error:", error);
      saveStatus = "error";
      toastStore.error("Failed to save");
    } finally {
      isSaving = false;
    }
  }

  // Adapt with AI
  async function adaptWithAI() {
    if (!plainText.trim() || isAdaptingAI) return;

    isAdaptingAI = true;
    try {
      await new Promise((r) => setTimeout(r, 1500));
      platforms.forEach((p) => {
        adaptedContent[p.id] = getSmartContent(
          plainText,
          p.id,
          contentType,
          websiteUrl,
        );
      });
      adaptedContent = adaptedContent;
      toastStore.success("Content adapted for all platforms");
    } catch {
      toastStore.error("AI adaptation failed");
    } finally {
      isAdaptingAI = false;
    }
  }

  // Publish to platform
  async function publishTo(platformId: Platform) {
    const platform = platforms.find((p) => p.id === platformId);
    if (!platform?.connected) return;

    publishingPlatform = platformId;

    try {
      const response = await api.post<{ success: boolean; postUrl?: string }>(
        "/social/publish",
        {
          platform: platformId,
          content:
            adaptedContent[platformId] ||
            getSmartContent(plainText, platformId, contentType, websiteUrl),
          postId: id,
        },
      );

      if (response.success && response.postUrl) {
        platform.postUrl = response.postUrl;
        platforms = platforms;
        toastStore.success(`Published to ${platform.name}!`);
      }
    } catch (error) {
      console.error("Publish error:", error);
      toastStore.error(`Failed to publish to ${platform.name}`);
    } finally {
      publishingPlatform = null;
    }
  }

  // Publish to all selected
  async function publishAll() {
    isPublishing = true;
    const toPublish = [...selectedPlatforms].filter(
      (id) => platforms.find((p) => p.id === id)?.connected,
    );

    for (const platformId of toPublish) {
      await publishTo(platformId);
    }
    isPublishing = false;
  }

  // Toggle platform selection
  function handlePlatformToggle(platformId: Platform) {
    if (selectedPlatforms.has(platformId)) {
      selectedPlatforms.delete(platformId);
    } else {
      selectedPlatforms.add(platformId);
    }
    selectedPlatforms = selectedPlatforms;
  }

  // Handle image upload
  async function handleImageUpload(file: File) {
    try {
      featuredImage = URL.createObjectURL(file);
      toastStore.success("Image uploaded!");
    } catch {
      toastStore.error("Failed to upload image");
    }
  }

  // Generate slug from title
  function generateSlug() {
    seoSlug = title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
</script>

<svelte:head>
  <title>{title || "Edit Post"} | ZIRO</title>
</svelte:head>

{#if isLoading}
  <div class="loading-state">
    <Loader2 class="loading-spinner" />
    <p class="loading-text">Loading post...</p>
  </div>
{:else}
  <div class="page-container">
    <!-- Header -->
    <header class="page-header">
      <div class="header-left">
        <a href="/posts" class="back-button">
          <ArrowLeft class="back-icon" />
        </a>
        <div class="header-icon">
          <FileText class="file-icon" />
        </div>
        <div class="header-info">
          <h1 class="page-title">{title || "Untitled Post"}</h1>
          <div class="header-meta">
            <span class="status-badge {status}">
              {status === "draft"
                ? "Draft"
                : status === "scheduled"
                  ? "Scheduled"
                  : "Published"}
            </span>
            <span class="separator">•</span>
            <button
              class="type-toggle {contentType}"
              on:click={() =>
                (contentType =
                  contentType === "article" ? "announcement" : "article")}
            >
              {#if contentType === "article"}
                <FileText class="toggle-icon" />
                <span>Article</span>
              {:else}
                <Megaphone class="toggle-icon" />
                <span>Announcement</span>
              {/if}
            </button>
          </div>
        </div>
      </div>

      <div class="header-actions">
        <button
          class="btn-secondary"
          on:click={() => (showPreview = !showPreview)}
        >
          {#if showPreview}<EyeOff class="btn-icon" />{:else}<Eye
              class="btn-icon"
            />{/if}
          <span class="hide-mobile"
            >{showPreview ? "Hide" : "Show"} Preview</span
          >
        </button>

        <div class="flex items-center gap-3">
          {#if saveStatus === "saved"}
            <span
              class="text-xs text-green-500 font-medium animate-in fade-in slide-in-from-right-2"
              >Saved</span
            >
          {:else if saveStatus === "saving"}
            <span class="text-xs text-[var(--text-tertiary)] animate-pulse"
              >Saving...</span
            >
          {/if}

          <button class="btn-save" on:click={handleSave} disabled={isSaving}>
            <Save class="btn-icon" />
            <span>{isSaving ? "Saving..." : "Save"}</span>
          </button>
        </div>
      </div>
    </header>

    <div class="content-grid" class:with-preview={showPreview}>
      <!-- Main Editor Column -->
      <div class="main-column">
        <!-- Editor Card -->
        <div class="card editor-card">
          <input
            type="text"
            placeholder="Post title..."
            class="title-input"
            bind:value={title}
          />

          {#await import('$lib/components/editor/TipTapEditor.svelte') then { default: Editor }}
            <div class="editor-wrapper">
              <svelte:component
                this={Editor}
                {content}
                placeholder="Write your content here..."
                on:update={(e) => {
                  contentHtml = e.detail.html;
                  content = e.detail.html;
                  platforms.forEach((p) => {
                    adaptedContent[p.id] = getSmartContent(
                      plainText,
                      p.id,
                      contentType,
                      websiteUrl,
                    );
                  });
                }}
              />
            </div>
          {:catch}
            <textarea
              placeholder="Start writing..."
              class="fallback-textarea"
              bind:value={content}
            ></textarea>
          {/await}

          <!-- Content Type Info -->
          <div class="content-info {contentType}">
            {#if contentType === "article"}
              <FileText class="info-icon" />
              <span
                >Long content will be truncated with a link to your website</span
              >
            {:else}
              <Megaphone class="info-icon" />
              <span>Content will be published as-is</span>
            {/if}
          </div>
        </div>

        <!-- Featured Image -->
        <FeaturedImageCard
          {featuredImage}
          on:upload={(e) => handleImageUpload(e.detail)}
          on:remove={() => (featuredImage = null)}
        />

        <!-- SEO Panel -->
        <SeoPanel
          postId={id}
          title={seoTitle || title}
          slug={seoSlug}
          description={seoDescription}
          content={plainText}
          siteUrl=""
          on:update={(e) => {
            if (e.detail.field === "title") seoTitle = e.detail.value;
            if (e.detail.field === "description")
              seoDescription = e.detail.value;
            if (e.detail.field === "slug") seoSlug = e.detail.value;
          }}
        />

        <!-- Schedule -->
        <ScheduleCard
          {scheduleDate}
          {scheduleTime}
          on:change={(e) => {
            scheduleDate = e.detail.date;
            scheduleTime = e.detail.time;
          }}
        />

        <!-- Platforms Card -->
        <div class="card platforms-card">
          <div class="card-header">
            <Zap class="header-icon-sm" />
            <h2 class="card-title">Publish To</h2>
            <span class="selected-count">{selectedCount} selected</span>
          </div>

          <PlatformSelector
            {platforms}
            {selectedPlatforms}
            {adaptedContent}
            {contentType}
            on:toggle={(e) => handlePlatformToggle(e.detail)}
            on:connect={() => goto("/tools/social")}
          />

          <div class="publish-actions">
            <button
              class="btn-ai"
              disabled={!plainText.trim() || isAdaptingAI}
              on:click={adaptWithAI}
            >
              {#if isAdaptingAI}
                <Loader2 class="btn-icon spin" />
              {:else}
                <Wand2 class="btn-icon" />
              {/if}
              <span>AI Adapt All</span>
            </button>

            <button
              class="btn-primary"
              disabled={!canPublish || isPublishing}
              on:click={publishAll}
            >
              {#if isPublishing}
                <Loader2 class="btn-icon spin" />
              {:else}
                <Send class="btn-icon" />
              {/if}
              <span>Publish to {selectedCount}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Preview Column -->
      {#if showPreview}
        <div class="preview-column">
          <SocialPreview
            {platforms}
            {previewPlatform}
            {adaptedContent}
            {featuredImage}
            {publishingPlatform}
            on:copy={() => {
              navigator.clipboard.writeText(
                adaptedContent[previewPlatform] || plainText,
              );
              toastStore.success("Content copied!");
            }}
            on:regenerate={(e) => {
              adaptedContent[e.detail] = getSmartContent(
                plainText,
                e.detail,
                contentType,
                websiteUrl,
              );
              adaptedContent = adaptedContent;
            }}
            on:publish={(e) => publishTo(e.detail)}
            on:update-content={(e) => {
              adaptedContent[e.detail.platform] = e.detail.content;
              adaptedContent = adaptedContent;
            }}
          />

          {#if connectedPlatforms.length === 0}
            <div class="card empty-state">
              <div class="empty-icon">
                <Globe class="globe-icon" />
              </div>
              <h3 class="empty-title">No platforms connected</h3>
              <p class="empty-text">
                Connect your social accounts to start publishing
              </p>
              <a href="/tools/social" class="btn-primary">
                <Plus class="btn-icon" />
                <span>Connect Platforms</span>
              </a>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  /* Layout */
  .page-container {
    max-width: 1280px;
    margin: 0 auto;
  }

  .loading-state {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  :global(.loading-spinner) {
    width: 2.5rem;
    height: 2.5rem;
    color: #8b5cf6;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
  }

  .loading-text {
    color: var(--text-secondary);
  }

  /* Header */
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 2rem;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .back-button {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.75rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-tertiary);
    transition: all 0.2s;
  }

  .back-button:hover {
    color: var(--text-primary);
    border-color: var(--border-hover);
  }

  :global(.back-icon) {
    width: 1.25rem;
    height: 1.25rem;
  }

  .header-icon {
    width: 3rem;
    height: 3rem;
    border-radius: 1rem;
    background: linear-gradient(135deg, #8b5cf6, #d946ef);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.25);
  }

  :global(.file-icon) {
    width: 1.5rem;
    height: 1.5rem;
    color: white;
  }

  .page-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .header-meta {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.25rem;
  }

  .separator {
    color: var(--text-tertiary);
  }

  .status-badge {
    padding: 0.25rem 0.625rem;
    border-radius: 9999px;
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .status-badge.draft {
    background: rgba(234, 179, 8, 0.1);
    color: #eab308;
  }
  .status-badge.published {
    background: rgba(34, 197, 94, 0.1);
    color: #22c55e;
  }
  .status-badge.scheduled {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }

  .type-toggle {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.625rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;
    background: none;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
  }

  .type-toggle.article {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }
  .type-toggle.announcement {
    background: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
  }

  :global(.toggle-icon) {
    width: 0.875rem;
    height: 0.875rem;
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;
  }

  /* Content Grid */
  .content-grid {
    display: grid;
    gap: 1.5rem;
  }

  .content-grid.with-preview {
    grid-template-columns: 1fr;
  }

  @media (min-width: 1024px) {
    .content-grid.with-preview {
      grid-template-columns: 3fr 2fr;
    }
  }

  .main-column,
  .preview-column {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  /* Cards */
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .editor-card {
    padding: 1.5rem;
  }

  .title-input {
    width: 100%;
    font-size: 1.5rem;
    font-weight: 700;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text-primary);
    margin-bottom: 1rem;
  }

  .title-input::placeholder {
    color: var(--text-tertiary);
  }

  .editor-wrapper {
    min-height: 300px;
  }

  .editor-wrapper :global(.ProseMirror) {
    min-height: 280px;
    outline: none;
  }

  .fallback-textarea {
    width: 100%;
    min-height: 300px;
    background: transparent;
    border: none;
    outline: none;
    resize: none;
    font-size: 1rem;
    line-height: 1.6;
  }

  .content-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    margin: 1rem -1.5rem -1.5rem;
    border-top: 1px solid var(--border-default);
    font-size: 0.875rem;
  }

  .content-info.article {
    background: rgba(59, 130, 246, 0.05);
  }
  .content-info.article :global(.info-icon) {
    color: #3b82f6;
  }
  .content-info.article span {
    color: #2563eb;
  }

  .content-info.announcement {
    background: rgba(245, 158, 11, 0.05);
  }
  .content-info.announcement :global(.info-icon) {
    color: #f59e0b;
  }
  .content-info.announcement span {
    color: #d97706;
  }

  :global(.info-icon) {
    width: 1rem;
    height: 1rem;
  }

  /* Platforms Card */
  .platforms-card {
    padding: 1.5rem;
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1.25rem;
  }

  :global(.header-icon-sm) {
    width: 1rem;
    height: 1rem;
    color: #22c55e;
  }

  .card-title {
    font-size: 0.875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-primary);
  }

  .selected-count {
    font-size: 0.75rem;
    padding: 0.125rem 0.5rem;
    border-radius: 9999px;
    background: rgba(34, 197, 94, 0.1);
    color: #22c55e;
  }

  .publish-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-top: 1.5rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--border-default);
  }

  /* Buttons */
  .btn-secondary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1rem;
    border-radius: 0.75rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-secondary:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .btn-save {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    border-radius: 0.75rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    color: var(--text-primary);
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-save:hover:not(:disabled) {
    background: var(--bg-hover);
    border-color: var(--border-hover);
  }

  .btn-save:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-primary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #8b5cf6, #d946ef);
    color: white;
    font-weight: 600;
    font-size: 0.875rem;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.25);
  }

  .btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(139, 92, 246, 0.35);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }

  .btn-ai {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1rem;
    border-radius: 0.75rem;
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.1),
      rgba(217, 70, 239, 0.1)
    );
    border: 1px solid rgba(139, 92, 246, 0.2);
    color: #8b5cf6;
    font-weight: 500;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-ai:hover:not(:disabled) {
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.15),
      rgba(217, 70, 239, 0.15)
    );
    border-color: rgba(139, 92, 246, 0.3);
  }

  .btn-ai:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  :global(.btn-icon) {
    width: 1rem;
    height: 1rem;
  }

  :global(.spin) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .hide-mobile {
    display: none;
  }

  @media (min-width: 640px) {
    .hide-mobile {
      display: inline;
    }
  }

  /* Empty State */
  .empty-state {
    padding: 2rem;
    text-align: center;
  }

  .empty-icon {
    width: 3rem;
    height: 3rem;
    margin: 0 auto 1rem;
    border-radius: 1rem;
    background: rgba(139, 92, 246, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :global(.globe-icon) {
    width: 1.5rem;
    height: 1.5rem;
    color: #8b5cf6;
  }

  .empty-title {
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.5rem;
  }

  .empty-text {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin-bottom: 1rem;
  }
</style>
