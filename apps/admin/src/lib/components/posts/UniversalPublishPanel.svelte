<script lang="ts">
  import { onMount } from "svelte";
  import {
    Globe,
    Twitter,
    Linkedin,
    Instagram,
    Facebook,
    MessageCircle,
    Video,
    Sparkles,
    Send,
    Check,
    Loader2,
    Languages,
    Copy,
    RefreshCw,
    Zap,
    Cloud,
    Cpu,
    Eye,
    Edit3,
    CheckCircle2,
    XCircle,
    ArrowRight,
    Calendar,
    Hash,
    Link2,
    Maximize2,
  } from "lucide-svelte";
  import { api } from "$lib/api/client";

  export let title: string = "";
  export let content: string = "";
  export const postId: string = "";

  type Platform =
    | "twitter"
    | "linkedin"
    | "bluesky"
    | "threads"
    | "instagram"
    | "facebook"
    | "tiktok";
  type Language = "en" | "es" | "fr" | "de" | "pt" | "ja" | "zh";
  type AIMode = "cloud" | "local";

  interface PlatformConfig {
    id: Platform;
    name: string;
    icon: typeof Twitter;
    color: string;
    gradient: string;
    maxChars: number;
    connected: boolean;
    username?: string;
    tier: "direct" | "kit";
  }

  interface Translation {
    lang: Language;
    name: string;
    flag: string;
    content: string;
    enabled: boolean;
    generating: boolean;
  }

  interface SocialVersion {
    content: string;
    charCount: number;
    hashtags: string[];
    generating: boolean;
    edited: boolean;
  }

  interface PublishResult {
    status: "idle" | "publishing" | "published" | "scheduled" | "failed";
    url?: string;
    error?: string;
  }

  // State
  let activeView: "overview" | "content" | "languages" = "overview";
  let aiMode: AIMode = "cloud";
  let isGenerating = false;
  let isPublishing = false;
  let expandedPlatform: Platform | null = null;
  let showPreview = false;
  let previewPlatform: Platform | null = null;
  let copiedPlatform: Platform | null = null;

  // Platforms
  let platforms: PlatformConfig[] = [
    {
      id: "twitter",
      name: "X (Twitter)",
      icon: Twitter,
      color: "#000000",
      gradient: "from-gray-900 to-gray-700",
      maxChars: 280,
      connected: false,
      tier: "direct",
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      icon: Linkedin,
      color: "#0A66C2",
      gradient: "from-blue-600 to-blue-800",
      maxChars: 3000,
      connected: false,
      tier: "direct",
    },
    {
      id: "bluesky",
      name: "Bluesky",
      icon: Globe,
      color: "#0085FF",
      gradient: "from-sky-400 to-blue-600",
      maxChars: 300,
      connected: false,
      tier: "direct",
    },
    {
      id: "threads",
      name: "Threads",
      icon: MessageCircle,
      color: "#000000",
      gradient: "from-gray-800 to-black",
      maxChars: 500,
      connected: false,
      tier: "direct",
    },
    {
      id: "instagram",
      name: "Instagram",
      icon: Instagram,
      color: "#E4405F",
      gradient: "from-pink-500 via-red-500 to-yellow-500",
      maxChars: 2200,
      connected: false,
      tier: "kit",
    },
    {
      id: "facebook",
      name: "Facebook",
      icon: Facebook,
      color: "#1877F2",
      gradient: "from-blue-500 to-blue-700",
      maxChars: 63206,
      connected: false,
      tier: "kit",
    },
    {
      id: "tiktok",
      name: "TikTok",
      icon: Video,
      color: "#000000",
      gradient: "from-pink-500 via-gray-900 to-cyan-400",
      maxChars: 2200,
      connected: false,
      tier: "kit",
    },
  ];

  let selectedPlatforms: Set<Platform> = new Set();

  // Languages
  let translations: Translation[] = [
    {
      lang: "en",
      name: "English",
      flag: "🇺🇸",
      content: "",
      enabled: true,
      generating: false,
    },
    {
      lang: "es",
      name: "Español",
      flag: "🇪🇸",
      content: "",
      enabled: true,
      generating: false,
    },
    {
      lang: "fr",
      name: "Français",
      flag: "🇫🇷",
      content: "",
      enabled: false,
      generating: false,
    },
    {
      lang: "de",
      name: "Deutsch",
      flag: "🇩🇪",
      content: "",
      enabled: false,
      generating: false,
    },
    {
      lang: "pt",
      name: "Português",
      flag: "🇧🇷",
      content: "",
      enabled: false,
      generating: false,
    },
    {
      lang: "ja",
      name: "日本語",
      flag: "🇯🇵",
      content: "",
      enabled: false,
      generating: false,
    },
    {
      lang: "zh",
      name: "中文",
      flag: "🇨🇳",
      content: "",
      enabled: false,
      generating: false,
    },
  ];

  // Social content versions
  let socialVersions: Record<Platform, SocialVersion> = {
    twitter: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
    linkedin: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
    bluesky: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
    threads: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
    instagram: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
    facebook: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
    tiktok: {
      content: "",
      charCount: 0,
      hashtags: [],
      generating: false,
      edited: false,
    },
  };

  // Publish results
  let publishResults: Record<Platform, PublishResult> = {
    twitter: { status: "idle" },
    linkedin: { status: "idle" },
    bluesky: { status: "idle" },
    threads: { status: "idle" },
    instagram: { status: "idle" },
    facebook: { status: "idle" },
    tiktok: { status: "idle" },
  };

  // Computed
  $: contentStr = typeof content === "string" ? content : "";
  $: plainText = contentStr.replace(/<[^>]*>/g, "").trim();
  $: hasContent = plainText.length > 0;
  $: connectedPlatforms = platforms.filter((p) => p.connected);
  $: selectedCount = [...selectedPlatforms].length;
  $: connectedAndSelected = [...selectedPlatforms].filter(
    (id) => platforms.find((p) => p.id === id)?.connected,
  );
  $: enabledTranslations = translations.filter((t) => t.enabled);
  $: generatedCount = Object.values(socialVersions).filter(
    (v) => v.content.length > 0,
  ).length;
  $: publishedCount = Object.values(publishResults).filter(
    (r) => r.status === "published",
  ).length;

  // Load connected accounts
  onMount(async () => {
    try {
      const response = await api.get<{
        accounts: Array<{ platform: string; platformUsername: string }>;
      }>("/social/accounts");
      if (response.accounts) {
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
      }
    } catch {
      // Silently fail
    }
  });

  // Generate all social content
  async function generateAllContent() {
    if (!hasContent || selectedPlatforms.size === 0) return;

    isGenerating = true;

    for (const platformId of selectedPlatforms) {
      const platform = platforms.find((p) => p.id === platformId);
      if (!platform) continue;

      socialVersions[platformId].generating = true;
      socialVersions = socialVersions;

      try {
        if (aiMode === "cloud") {
          const response = await api.post<{
            content: string;
            hashtags: string[];
          }>("/ai/adapt-social", {
            content: plainText,
            title,
            platform: platformId,
            maxChars: platform.maxChars,
          });

          socialVersions[platformId].content = response.content;
          socialVersions[platformId].hashtags = response.hashtags || [];
        } else {
          await new Promise((r) => setTimeout(r, 300 + Math.random() * 500));
          socialVersions[platformId].content = generateLocalContent(
            platformId,
            plainText,
            platform.maxChars,
          );
          socialVersions[platformId].hashtags = getDefaultHashtags(platformId);
        }

        socialVersions[platformId].charCount =
          socialVersions[platformId].content.length;
      } catch {
        socialVersions[platformId].content = generateLocalContent(
          platformId,
          plainText,
          platform.maxChars,
        );
        socialVersions[platformId].hashtags = getDefaultHashtags(platformId);
        socialVersions[platformId].charCount =
          socialVersions[platformId].content.length;
      }

      socialVersions[platformId].generating = false;
      socialVersions = socialVersions;
    }

    isGenerating = false;
    activeView = "content";
  }

  function generateLocalContent(
    platformId: Platform,
    text: string,
    maxChars: number,
  ): string {
    let result = text;

    switch (platformId) {
      case "twitter":
        result = text.length > 250 ? text.slice(0, 247) + "..." : text + " 🚀";
        break;
      case "linkedin":
        result = `${title}\n\n${text}\n\n💼 What are your thoughts on this?`;
        break;
      case "bluesky":
        result = text.length > 270 ? text.slice(0, 267) + "..." : text + " ✨";
        break;
      case "threads":
        result = text.length > 470 ? text.slice(0, 467) + "..." : text;
        break;
      case "instagram":
        result = `${text}\n\n✨ Double tap if you agree!\n\n`;
        break;
      case "facebook":
        result = text;
        break;
      case "tiktok":
        result = `🔥 ${text.length > 150 ? text.slice(0, 147) + "..." : text}`;
        break;
    }

    return result.slice(0, maxChars);
  }

  function getDefaultHashtags(platformId: Platform): string[] {
    switch (platformId) {
      case "twitter":
        return ["tech", "innovation", "trending"];
      case "linkedin":
        return ["business", "leadership", "growth"];
      case "instagram":
        return ["instagood", "explore", "viral"];
      case "tiktok":
        return ["fyp", "viral", "trending"];
      default:
        return ["tech", "innovation"];
    }
  }

  async function generateTranslation(lang: Language) {
    const translation = translations.find((t) => t.lang === lang);
    if (!translation || !hasContent) return;

    translation.generating = true;
    translations = translations;

    try {
      if (aiMode === "cloud") {
        const response = await api.post<{ translation: string }>(
          "/ai/translate",
          {
            content: plainText,
            targetLanguage: lang,
          },
        );
        translation.content = response.translation;
      } else {
        await new Promise((r) => setTimeout(r, 500));
        translation.content = `[${lang.toUpperCase()}] ${plainText}`;
      }
    } catch {
      translation.content = `[${lang.toUpperCase()}] ${plainText}`;
    }

    translation.generating = false;
    translations = translations;
  }

  async function publishToAll() {
    if (connectedAndSelected.length === 0) return;

    isPublishing = true;

    for (const platformId of connectedAndSelected) {
      publishResults[platformId].status = "publishing";
      publishResults = publishResults;

      try {
        const response = await api.post<{
          success: boolean;
          postUrl?: string;
          error?: string;
        }>("/social/publish", {
          platform: platformId,
          content: socialVersions[platformId].content || plainText,
        });

        if (response.success) {
          publishResults[platformId].status = "published";
          publishResults[platformId].url = response.postUrl;
        } else {
          publishResults[platformId].status = "failed";
          publishResults[platformId].error = response.error;
        }
      } catch (err) {
        publishResults[platformId].status = "failed";
        publishResults[platformId].error =
          err instanceof Error ? err.message : "Unknown error";
      }

      publishResults = publishResults;
    }

    isPublishing = false;
  }

  function togglePlatform(id: Platform) {
    if (selectedPlatforms.has(id)) {
      selectedPlatforms.delete(id);
    } else {
      selectedPlatforms.add(id);
    }
    selectedPlatforms = selectedPlatforms;
  }

  function toggleTranslation(lang: Language) {
    translations = translations.map((t) =>
      t.lang === lang ? { ...t, enabled: !t.enabled } : t,
    );
  }

  async function copyContent(platformId: Platform) {
    const text = socialVersions[platformId].content;
    if (text) {
      await navigator.clipboard.writeText(text);
      copiedPlatform = platformId;
      setTimeout(() => (copiedPlatform = null), 2000);
    }
  }

  function getStatusIcon(status: PublishResult["status"]) {
    switch (status) {
      case "publishing":
        return Loader2;
      case "published":
        return CheckCircle2;
      case "failed":
        return XCircle;
      default:
        return null;
    }
  }
</script>

<div class="universal-publish">
  <!-- Header -->
  <div class="header">
    <div class="header-content">
      <div class="header-icon">
        <Send class="w-5 h-5" />
      </div>
      <div class="header-text">
        <h3>Universal Publish</h3>
        <p>{connectedPlatforms.length} connected · {selectedCount} selected</p>
      </div>
    </div>

    <button
      class="ai-toggle {aiMode}"
      on:click={() => (aiMode = aiMode === "cloud" ? "local" : "cloud")}
      title={aiMode === "cloud" ? "Using Cloud AI" : "Using Local AI"}
    >
      {#if aiMode === "cloud"}
        <Cloud class="w-3.5 h-3.5" />
        <span>Cloud</span>
      {:else}
        <Cpu class="w-3.5 h-3.5" />
        <span>Local</span>
      {/if}
    </button>
  </div>

  <!-- Quick Actions -->
  <div class="quick-actions">
    <button
      class="quick-btn generate"
      disabled={!hasContent || isGenerating || selectedCount === 0}
      on:click={generateAllContent}
    >
      {#if isGenerating}
        <Loader2 class="w-4 h-4 animate-spin" />
        <span>Generating...</span>
      {:else}
        <Sparkles class="w-4 h-4" />
        <span>Generate All</span>
      {/if}
    </button>

    <button
      class="quick-btn publish"
      disabled={connectedAndSelected.length === 0 ||
        isPublishing ||
        !hasContent}
      on:click={publishToAll}
    >
      {#if isPublishing}
        <Loader2 class="w-4 h-4 animate-spin" />
        <span>Publishing...</span>
      {:else if publishedCount > 0}
        <CheckCircle2 class="w-4 h-4" />
        <span>{publishedCount} Published</span>
      {:else}
        <Send class="w-4 h-4" />
        <span>Publish All</span>
      {/if}
    </button>
  </div>

  <!-- Navigation -->
  <div class="nav-tabs">
    <button
      class="nav-tab {activeView === 'overview' ? 'active' : ''}"
      on:click={() => (activeView = "overview")}
    >
      <Zap class="w-3.5 h-3.5" />
      Platforms
    </button>
    <button
      class="nav-tab {activeView === 'content' ? 'active' : ''}"
      on:click={() => (activeView = "content")}
    >
      <Edit3 class="w-3.5 h-3.5" />
      Content
      {#if generatedCount > 0}
        <span class="badge">{generatedCount}</span>
      {/if}
    </button>
    <button
      class="nav-tab {activeView === 'languages' ? 'active' : ''}"
      on:click={() => (activeView = "languages")}
    >
      <Languages class="w-3.5 h-3.5" />
      Languages
      <span class="badge">{enabledTranslations.length}</span>
    </button>
  </div>

  <!-- Content -->
  <div class="panel-content">
    <!-- Platforms View -->
    {#if activeView === "overview"}
      <div class="platforms-list">
        {#each platforms as platform}
          {@const isSelected = selectedPlatforms.has(platform.id)}
          {@const result = publishResults[platform.id]}
          {@const version = socialVersions[platform.id]}
          {@const StatusIcon = getStatusIcon(result.status)}

          <button
            class="platform-item {isSelected
              ? 'selected'
              : ''} {!platform.connected ? 'disconnected' : ''}"
            on:click={() => togglePlatform(platform.id)}
          >
            <div class="platform-icon bg-gradient-to-br {platform.gradient}">
              <svelte:component
                this={platform.icon}
                class="w-4 h-4 text-white"
              />
            </div>

            <div class="platform-info">
              <span class="platform-name">{platform.name}</span>
              {#if platform.connected && platform.username}
                <span class="platform-user">{platform.username}</span>
              {:else if !platform.connected}
                <span class="platform-user disconnected">Not connected</span>
              {:else}
                <span class="platform-user">Ready</span>
              {/if}
            </div>

            <div class="platform-status">
              {#if result.status === "publishing"}
                <div class="status-badge publishing">
                  <Loader2 class="w-3 h-3 animate-spin" />
                </div>
              {:else if result.status === "published"}
                <div class="status-badge published">
                  <CheckCircle2 class="w-3 h-3" />
                </div>
              {:else if result.status === "failed"}
                <div class="status-badge failed">
                  <XCircle class="w-3 h-3" />
                </div>
              {:else if version.content}
                <div class="status-badge ready">
                  <Check class="w-3 h-3" />
                </div>
              {:else if isSelected}
                <div class="status-dot"></div>
              {/if}
            </div>
          </button>
        {/each}
      </div>

      {#if !hasContent}
        <div class="empty-hint">
          <Edit3 class="w-5 h-5" />
          <p>Write some content in your post to get started</p>
        </div>
      {/if}
    {/if}

    <!-- Content View -->
    {#if activeView === "content"}
      <div class="content-list">
        {#each [...selectedPlatforms] as platformId}
          {@const platform = platforms.find((p) => p.id === platformId)}
          {@const version = socialVersions[platformId]}

          {#if platform}
            <div class="content-card">
              <div class="content-header">
                <div class="content-platform">
                  <div class="mini-icon bg-gradient-to-br {platform.gradient}">
                    <svelte:component
                      this={platform.icon}
                      class="w-3 h-3 text-white"
                    />
                  </div>
                  <span>{platform.name}</span>
                </div>

                <div class="content-actions">
                  {#if version.content}
                    <span
                      class="char-count {version.charCount > platform.maxChars
                        ? 'over'
                        : ''}"
                    >
                      {version.charCount}/{platform.maxChars}
                    </span>
                    <button
                      class="action-btn"
                      on:click={() => copyContent(platformId)}
                      title="Copy"
                    >
                      {#if copiedPlatform === platformId}
                        <Check class="w-3.5 h-3.5 text-green-500" />
                      {:else}
                        <Copy class="w-3.5 h-3.5" />
                      {/if}
                    </button>
                  {/if}
                </div>
              </div>

              {#if version.generating}
                <div class="content-loading">
                  <div class="loading-shimmer"></div>
                  <div class="loading-shimmer short"></div>
                </div>
              {:else if version.content}
                <textarea
                  class="content-editor"
                  bind:value={socialVersions[platformId].content}
                  on:input={() => {
                    socialVersions[platformId].charCount =
                      socialVersions[platformId].content.length;
                    socialVersions[platformId].edited = true;
                    socialVersions = socialVersions;
                  }}
                ></textarea>

                {#if version.hashtags.length > 0}
                  <div class="hashtags-row">
                    <Hash class="w-3 h-3" />
                    {#each version.hashtags as tag}
                      <span class="hashtag">{tag}</span>
                    {/each}
                  </div>
                {/if}
              {:else}
                <div class="content-empty">
                  Click "Generate All" to create content
                </div>
              {/if}
            </div>
          {/if}
        {/each}

        {#if selectedPlatforms.size === 0}
          <div class="empty-hint">
            <Zap class="w-5 h-5" />
            <p>Select platforms from the Platforms tab</p>
          </div>
        {/if}
      </div>
    {/if}

    <!-- Languages View -->
    {#if activeView === "languages"}
      <div class="languages-grid">
        {#each translations as translation}
          <div class="language-card {translation.enabled ? 'enabled' : ''}">
            <label class="language-toggle">
              <input
                type="checkbox"
                checked={translation.enabled}
                on:change={() => toggleTranslation(translation.lang)}
              />
              <span class="flag">{translation.flag}</span>
              <span class="lang-name">{translation.name}</span>

              {#if translation.enabled && hasContent}
                <button
                  class="translate-btn"
                  disabled={translation.generating}
                  on:click|stopPropagation={() =>
                    generateTranslation(translation.lang)}
                >
                  {#if translation.generating}
                    <Loader2 class="w-3.5 h-3.5 animate-spin" />
                  {:else if translation.content}
                    <RefreshCw class="w-3.5 h-3.5" />
                  {:else}
                    <Sparkles class="w-3.5 h-3.5" />
                  {/if}
                </button>
              {/if}
            </label>

            {#if translation.enabled && translation.content}
              <p class="translation-preview">
                {translation.content.slice(0, 80)}...
              </p>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .universal-publish {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
    overflow: hidden;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.25rem;
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.08),
      rgba(217, 70, 239, 0.08)
    );
    border-bottom: 1px solid rgba(139, 92, 246, 0.1);
  }

  .header-content {
    display: flex;
    align-items: center;
    gap: 0.875rem;
  }

  .header-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #8b5cf6, #d946ef);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
  }

  .header-text h3 {
    font-weight: 700;
    font-size: 1rem;
    color: var(--text-primary);
    margin: 0;
    letter-spacing: -0.01em;
  }

  .header-text p {
    font-size: 0.75rem;
    color: var(--text-tertiary);
    margin: 0.125rem 0 0;
  }

  .ai-toggle {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.375rem 0.625rem;
    border-radius: 9999px;
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    transition: all 0.2s;
  }

  .ai-toggle.cloud {
    background: rgba(59, 130, 246, 0.15);
    color: #3b82f6;
  }

  .ai-toggle.local {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
  }

  .ai-toggle:hover {
    transform: scale(1.02);
  }

  /* Quick Actions */
  .quick-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--border-default);
  }

  .quick-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem;
    border-radius: 0.75rem;
    font-size: 0.8125rem;
    font-weight: 600;
    transition: all 0.2s;
  }

  .quick-btn.generate {
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.1),
      rgba(217, 70, 239, 0.1)
    );
    border: 1px solid rgba(139, 92, 246, 0.2);
    color: #8b5cf6;
  }

  .quick-btn.generate:hover:not(:disabled) {
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.15),
      rgba(217, 70, 239, 0.15)
    );
    transform: translateY(-1px);
  }

  .quick-btn.publish {
    background: linear-gradient(135deg, #8b5cf6, #d946ef);
    color: white;
    box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
  }

  .quick-btn.publish:hover:not(:disabled) {
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    transform: translateY(-1px);
  }

  .quick-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: none !important;
  }

  /* Navigation */
  .nav-tabs {
    display: flex;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-default);
  }

  .nav-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    padding: 0.75rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--text-tertiary);
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
  }

  .nav-tab:hover {
    color: var(--text-secondary);
    background: var(--bg-hover);
  }

  .nav-tab.active {
    color: #8b5cf6;
    border-bottom-color: #8b5cf6;
  }

  .badge {
    font-size: 0.625rem;
    padding: 0.125rem 0.375rem;
    border-radius: 9999px;
    background: rgba(139, 92, 246, 0.15);
    color: #8b5cf6;
    font-weight: 600;
  }

  /* Panel Content */
  .panel-content {
    max-height: 420px;
    overflow-y: auto;
    padding: 1rem 1.25rem;
  }

  /* Platforms */
  .platforms-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .platform-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    border-radius: 0.75rem;
    border: 1px solid var(--border-default);
    background: var(--bg-surface);
    transition: all 0.2s;
    text-align: left;
  }

  .platform-item:hover:not(.disconnected) {
    border-color: rgba(139, 92, 246, 0.3);
    background: rgba(139, 92, 246, 0.02);
  }

  .platform-item.selected {
    border-color: rgba(139, 92, 246, 0.5);
    background: rgba(139, 92, 246, 0.05);
  }

  .platform-item.disconnected {
    opacity: 0.6;
    border-style: dashed;
  }

  .platform-icon,
  .mini-icon {
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .platform-icon {
    width: 2.25rem;
    height: 2.25rem;
  }

  .mini-icon {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 0.375rem;
  }

  .platform-info {
    flex: 1;
    min-width: 0;
  }

  .platform-name {
    display: block;
    font-weight: 600;
    font-size: 0.8125rem;
    color: var(--text-primary);
  }

  .platform-user {
    display: block;
    font-size: 0.6875rem;
    color: var(--text-tertiary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .platform-user.disconnected {
    color: var(--text-tertiary);
    opacity: 0.7;
  }

  .platform-status {
    flex-shrink: 0;
  }

  .status-badge {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .status-badge.publishing {
    background: rgba(59, 130, 246, 0.15);
    color: #3b82f6;
  }

  .status-badge.published {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
  }

  .status-badge.failed {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }

  .status-badge.ready {
    background: rgba(139, 92, 246, 0.15);
    color: #8b5cf6;
  }

  .status-dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: #8b5cf6;
  }

  /* Content Cards */
  .content-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .content-card {
    border: 1px solid var(--border-default);
    border-radius: 0.75rem;
    overflow: hidden;
    background: var(--bg-surface);
  }

  .content-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.625rem 0.75rem;
    background: var(--bg-card);
    border-bottom: 1px solid var(--border-default);
  }

  .content-platform {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .content-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .char-count {
    font-size: 0.6875rem;
    color: var(--text-tertiary);
    font-variant-numeric: tabular-nums;
  }

  .char-count.over {
    color: #ef4444;
    font-weight: 600;
  }

  .action-btn {
    padding: 0.25rem;
    border-radius: 0.375rem;
    color: var(--text-tertiary);
    transition: all 0.15s;
  }

  .action-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .content-editor {
    width: 100%;
    padding: 0.75rem;
    border: none;
    background: transparent;
    font-size: 0.8125rem;
    line-height: 1.5;
    resize: none;
    min-height: 80px;
    color: var(--text-primary);
  }

  .content-editor:focus {
    outline: none;
  }

  .content-loading {
    padding: 0.75rem;
  }

  .loading-shimmer {
    height: 0.875rem;
    background: linear-gradient(
      90deg,
      var(--bg-hover) 25%,
      var(--bg-surface) 50%,
      var(--bg-hover) 75%
    );
    background-size: 200% 100%;
    border-radius: 0.25rem;
    animation: shimmer 1.5s infinite;
    margin-bottom: 0.5rem;
  }

  .loading-shimmer.short {
    width: 60%;
    margin-bottom: 0;
  }

  @keyframes shimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .content-empty {
    padding: 1.5rem;
    text-align: center;
    color: var(--text-tertiary);
    font-size: 0.8125rem;
  }

  .hashtags-row {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.5rem 0.75rem;
    background: var(--bg-card);
    border-top: 1px solid var(--border-default);
    color: var(--text-tertiary);
  }

  .hashtag {
    font-size: 0.6875rem;
    color: #8b5cf6;
  }

  /* Languages */
  .languages-grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .language-card {
    border: 1px solid var(--border-default);
    border-radius: 0.75rem;
    padding: 0.75rem;
    transition: all 0.2s;
  }

  .language-card.enabled {
    border-color: rgba(59, 130, 246, 0.3);
    background: rgba(59, 130, 246, 0.02);
  }

  .language-toggle {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
  }

  .language-toggle input {
    accent-color: #3b82f6;
  }

  .flag {
    font-size: 1rem;
  }

  .lang-name {
    flex: 1;
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--text-primary);
  }

  .translate-btn {
    padding: 0.25rem;
    border-radius: 0.375rem;
    color: #3b82f6;
    transition: all 0.15s;
  }

  .translate-btn:hover:not(:disabled) {
    background: rgba(59, 130, 246, 0.1);
  }

  .translate-btn:disabled {
    opacity: 0.5;
  }

  .translation-preview {
    margin: 0.5rem 0 0 1.75rem;
    font-size: 0.75rem;
    color: var(--text-tertiary);
    line-height: 1.4;
  }

  /* Empty State */
  .empty-hint {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 2rem;
    color: var(--text-tertiary);
    text-align: center;
  }

  .empty-hint p {
    font-size: 0.8125rem;
    margin: 0;
  }
</style>
