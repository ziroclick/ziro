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
    Clock,
    AlertCircle,
    Loader2,
    ChevronDown,
    ChevronUp,
    Languages,
    Copy,
    ExternalLink,
    RefreshCw,
    Zap,
    Cloud,
    Cpu,
    Eye,
    Edit3,
    Settings2,
    CheckCircle2,
    XCircle,
    Wifi,
    WifiOff,
  } from "lucide-svelte";
  import { api } from "$lib/api/client";

  export let title: string = "";
  export let content: string = "";

  type Platform =
    | "twitter"
    | "linkedin"
    | "bluesky"
    | "threads"
    | "instagram"
    | "facebook"
    | "tiktok";
  type Language = "en" | "es" | "fr" | "de" | "pt" | "it" | "ja" | "zh";
  type AIMode = "cloud" | "local";

  interface PlatformConfig {
    id: Platform;
    name: string;
    icon: typeof Twitter;
    color: string;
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
    platform: Platform;
    status: "pending" | "publishing" | "published" | "scheduled" | "failed";
    url?: string;
    error?: string;
    scheduledAt?: string;
  }

  // State
  let activeTab: "platforms" | "content" | "translations" = "platforms";
  let aiMode: AIMode = "cloud";
  let isGenerating = false;
  let isPublishing = false;
  let showSettings = false;
  let selectedPlatform: Platform | null = null;

  // Platforms with real connection status
  let platforms: PlatformConfig[] = [
    {
      id: "twitter",
      name: "X",
      icon: Twitter,
      color: "#000000",
      maxChars: 280,
      connected: false,
      tier: "direct",
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      icon: Linkedin,
      color: "#0A66C2",
      maxChars: 3000,
      connected: false,
      tier: "direct",
    },
    {
      id: "bluesky",
      name: "Bluesky",
      icon: Globe,
      color: "#0085FF",
      maxChars: 300,
      connected: false,
      tier: "direct",
    },
    {
      id: "threads",
      name: "Threads",
      icon: MessageCircle,
      color: "#000000",
      maxChars: 500,
      connected: false,
      tier: "direct",
    },
    {
      id: "instagram",
      name: "Instagram",
      icon: Instagram,
      color: "#E4405F",
      maxChars: 2200,
      connected: false,
      tier: "kit",
    },
    {
      id: "facebook",
      name: "Facebook",
      icon: Facebook,
      color: "#1877F2",
      maxChars: 63206,
      connected: false,
      tier: "kit",
    },
    {
      id: "tiktok",
      name: "TikTok",
      icon: Video,
      color: "#000000",
      maxChars: 2200,
      connected: false,
      tier: "kit",
    },
  ];

  let selectedPlatforms: Set<Platform> = new Set();

  // Translations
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
      lang: "it",
      name: "Italiano",
      flag: "🇮🇹",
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

  // Social versions per platform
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
    twitter: { platform: "twitter", status: "pending" },
    linkedin: { platform: "linkedin", status: "pending" },
    bluesky: { platform: "bluesky", status: "pending" },
    threads: { platform: "threads", status: "pending" },
    instagram: { platform: "instagram", status: "pending" },
    facebook: { platform: "facebook", status: "pending" },
    tiktok: { platform: "tiktok", status: "pending" },
  };

  // Computed
  $: contentStr = typeof content === "string" ? content : "";
  $: plainText = contentStr.replace(/<[^>]*>/g, "").trim();
  $: hasContent = plainText.length > 0;
  $: connectedPlatforms = platforms.filter((p) => p.connected);
  $: selectedCount = [...selectedPlatforms].filter(
    (id) => platforms.find((p) => p.id === id)?.connected,
  ).length;
  $: enabledTranslations = translations.filter((t) => t.enabled);
  $: allGenerated = Object.values(socialVersions).every(
    (v) => v.content.length > 0,
  );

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
          }
        });
        platforms = platforms;

        // Auto-select connected platforms
        platforms
          .filter((p) => p.connected)
          .forEach((p) => selectedPlatforms.add(p.id));
        selectedPlatforms = selectedPlatforms;
      }
    } catch {
      // Silently fail - accounts might not be loaded yet
    }
  });

  // Generate social content with AI
  async function generateAllContent() {
    if (!hasContent) return;

    isGenerating = true;

    // Generate for each selected platform
    for (const platformId of selectedPlatforms) {
      const platform = platforms.find((p) => p.id === platformId);
      if (!platform) continue;

      socialVersions[platformId].generating = true;
      socialVersions = socialVersions;

      try {
        if (aiMode === "cloud") {
          // Use Cloudflare AI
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
          // Local simulation (would use web-llm in production)
          await new Promise((r) => setTimeout(r, 500));
          socialVersions[platformId].content = generateLocalContent(
            platformId,
            plainText,
            platform.maxChars,
          );
          socialVersions[platformId].hashtags = generateHashtags(platformId);
        }

        socialVersions[platformId].charCount =
          socialVersions[platformId].content.length;
      } catch {
        // Fallback to local generation
        socialVersions[platformId].content = generateLocalContent(
          platformId,
          plainText,
          platform.maxChars,
        );
        socialVersions[platformId].hashtags = generateHashtags(platformId);
        socialVersions[platformId].charCount =
          socialVersions[platformId].content.length;
      }

      socialVersions[platformId].generating = false;
      socialVersions = socialVersions;
    }

    isGenerating = false;
    activeTab = "content";
  }

  // Local content generation
  function generateLocalContent(
    platformId: Platform,
    text: string,
    maxChars: number,
  ): string {
    let result = text;

    switch (platformId) {
      case "twitter":
        result = text.length > 250 ? text.slice(0, 247) + "..." : text;
        result += " 🚀";
        break;
      case "linkedin":
        result = `${title}\n\n${text}\n\n💼 What are your thoughts?`;
        break;
      case "bluesky":
        result = text.length > 270 ? text.slice(0, 267) + "..." : text;
        result += " ✨";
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

  function generateHashtags(platformId: Platform): string[] {
    const commonHashtags = ["tech", "innovation", "digital"];

    switch (platformId) {
      case "twitter":
        return [...commonHashtags, "trending"];
      case "linkedin":
        return ["business", "leadership", "growth"];
      case "instagram":
        return ["instagood", "photooftheday", "explore", "viral"];
      case "tiktok":
        return ["fyp", "viral", "trending", "foryou"];
      default:
        return commonHashtags;
    }
  }

  // Generate translation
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
        // Local fallback
        await new Promise((r) => setTimeout(r, 500));
        translation.content = `[${lang.toUpperCase()}] ${plainText}`;
      }
    } catch {
      translation.content = `[${lang.toUpperCase()}] ${plainText}`;
    }

    translation.generating = false;
    translations = translations;
  }

  // Publish to platforms
  async function publishToAll() {
    if (selectedCount === 0) return;

    isPublishing = true;

    for (const platformId of selectedPlatforms) {
      const platform = platforms.find((p) => p.id === platformId);
      if (!platform?.connected) continue;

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

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }
</script>

<div class="social-panel">
  <!-- Header -->
  <div class="panel-header">
    <div class="header-left">
      <div class="header-icon">
        <Send class="w-4 h-4" />
      </div>
      <div>
        <h3 class="header-title">Universal Publish</h3>
        <p class="header-subtitle">
          {connectedPlatforms.length} platforms connected
        </p>
      </div>
    </div>
    <div class="header-actions">
      <button
        class="ai-mode-btn"
        on:click={() => (aiMode = aiMode === "cloud" ? "local" : "cloud")}
        title="AI Mode"
      >
        {#if aiMode === "cloud"}
          <Cloud class="w-4 h-4 text-blue-500" />
        {:else}
          <Cpu class="w-4 h-4 text-green-500" />
        {/if}
      </button>
      <button
        class="settings-btn"
        on:click={() => (showSettings = !showSettings)}
      >
        <Settings2 class="w-4 h-4" />
      </button>
    </div>
  </div>

  <!-- AI Mode Indicator -->
  <div class="ai-indicator {aiMode}">
    {#if aiMode === "cloud"}
      <Wifi class="w-3 h-3" />
      <span>Cloud AI (Cloudflare)</span>
    {:else}
      <WifiOff class="w-3 h-3" />
      <span>Local AI (web-llm)</span>
    {/if}
  </div>

  <!-- Tabs -->
  <div class="tabs">
    <button
      class="tab {activeTab === 'platforms' ? 'active' : ''}"
      on:click={() => (activeTab = "platforms")}
    >
      <Zap class="w-3.5 h-3.5" />
      <span>Platforms</span>
      {#if selectedCount > 0}
        <span class="tab-badge">{selectedCount}</span>
      {/if}
    </button>
    <button
      class="tab {activeTab === 'content' ? 'active' : ''}"
      on:click={() => (activeTab = "content")}
    >
      <Edit3 class="w-3.5 h-3.5" />
      <span>Content</span>
      {#if allGenerated}
        <Check class="w-3 h-3 text-green-500" />
      {/if}
    </button>
    <button
      class="tab {activeTab === 'translations' ? 'active' : ''}"
      on:click={() => (activeTab = "translations")}
    >
      <Languages class="w-3.5 h-3.5" />
      <span>Languages</span>
      <span class="tab-badge">{enabledTranslations.length}</span>
    </button>
  </div>

  <!-- Tab Content -->
  <div class="tab-content">
    <!-- Platforms Tab -->
    {#if activeTab === "platforms"}
      <div class="platforms-grid">
        {#each platforms as platform}
          {@const isSelected = selectedPlatforms.has(platform.id)}
          {@const result = publishResults[platform.id]}

          <button
            class="platform-card {isSelected
              ? 'selected'
              : ''} {!platform.connected
              ? 'disconnected'
              : ''} {platform.tier === 'kit' ? 'kit' : ''}"
            on:click={() => platform.connected && togglePlatform(platform.id)}
          >
            <div
              class="platform-icon"
              style="background: {platform.color}10; color: {platform.color}"
            >
              <svelte:component this={platform.icon} class="w-4 h-4" />
            </div>
            <div class="platform-info">
              <span class="platform-name">{platform.name}</span>
              {#if platform.connected}
                <span class="platform-username">{platform.username}</span>
              {:else}
                <span class="platform-status">Not connected</span>
              {/if}
            </div>
            <div class="platform-indicator">
              {#if result.status === "published"}
                <CheckCircle2 class="w-4 h-4 text-green-500" />
              {:else if result.status === "publishing"}
                <Loader2 class="w-4 h-4 text-blue-500 animate-spin" />
              {:else if result.status === "failed"}
                <XCircle class="w-4 h-4 text-red-500" />
              {:else if isSelected}
                <div class="selected-dot"></div>
              {:else if !platform.connected}
                <span class="connect-hint">Connect →</span>
              {/if}
            </div>
          </button>
        {/each}
      </div>

      <!-- Generate Button -->
      <button
        class="generate-btn"
        disabled={!hasContent || isGenerating || selectedCount === 0}
        on:click={generateAllContent}
      >
        {#if isGenerating}
          <Loader2 class="w-4 h-4 animate-spin" />
          <span>Generating for {selectedCount} platforms...</span>
        {:else}
          <Sparkles class="w-4 h-4" />
          <span>Generate Content with AI</span>
        {/if}
      </button>
    {/if}

    <!-- Content Tab -->
    {#if activeTab === "content"}
      <div class="content-list">
        {#each [...selectedPlatforms] as platformId}
          {@const platform = platforms.find((p) => p.id === platformId)}
          {@const version = socialVersions[platformId]}

          {#if platform}
            <div class="content-card">
              <div class="content-header">
                <div class="content-platform">
                  <div
                    class="platform-icon-sm"
                    style="background: {platform.color}10; color: {platform.color}"
                  >
                    <svelte:component this={platform.icon} class="w-3 h-3" />
                  </div>
                  <span>{platform.name}</span>
                </div>
                <div class="content-meta">
                  <span
                    class="char-count {version.charCount > platform.maxChars
                      ? 'over'
                      : ''}"
                  >
                    {version.charCount}/{platform.maxChars}
                  </span>
                  <button
                    class="icon-btn"
                    on:click={() => copyToClipboard(version.content)}
                    title="Copy"
                  >
                    <Copy class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {#if version.generating}
                <div class="content-loading">
                  <Loader2 class="w-5 h-5 animate-spin text-violet-500" />
                  <span>Generating...</span>
                </div>
              {:else if version.content}
                <textarea
                  class="content-textarea"
                  bind:value={socialVersions[platformId].content}
                  on:input={() => {
                    socialVersions[platformId].charCount =
                      socialVersions[platformId].content.length;
                    socialVersions[platformId].edited = true;
                  }}
                  rows="3"
                ></textarea>

                {#if version.hashtags.length > 0}
                  <div class="hashtags">
                    {#each version.hashtags as tag}
                      <span class="hashtag">#{tag}</span>
                    {/each}
                  </div>
                {/if}
              {:else}
                <div class="content-empty">
                  <span>Click "Generate" to create content</span>
                </div>
              {/if}
            </div>
          {/if}
        {/each}

        {#if selectedPlatforms.size === 0}
          <div class="empty-state">
            <Zap class="w-8 h-8 text-[var(--text-tertiary)]" />
            <p>Select platforms to generate content</p>
          </div>
        {/if}
      </div>
    {/if}

    <!-- Translations Tab -->
    {#if activeTab === "translations"}
      <div class="translations-grid">
        {#each translations as translation}
          <div class="translation-card {translation.enabled ? 'enabled' : ''}">
            <label class="translation-header">
              <input
                type="checkbox"
                checked={translation.enabled}
                on:change={() => toggleTranslation(translation.lang)}
              />
              <span class="translation-flag">{translation.flag}</span>
              <span class="translation-name">{translation.name}</span>

              {#if translation.enabled && hasContent}
                <button
                  class="translate-btn"
                  disabled={translation.generating}
                  on:click|stopPropagation={() =>
                    generateTranslation(translation.lang)}
                >
                  {#if translation.generating}
                    <Loader2 class="w-3 h-3 animate-spin" />
                  {:else if translation.content}
                    <RefreshCw class="w-3 h-3" />
                  {:else}
                    <Sparkles class="w-3 h-3" />
                  {/if}
                </button>
              {/if}
            </label>

            {#if translation.enabled && translation.content}
              <p class="translation-preview">
                {translation.content.slice(0, 100)}...
              </p>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </div>

  <!-- Footer / Publish -->
  <div class="panel-footer">
    <div class="publish-info">
      {#if Object.values(publishResults).some((r) => r.status === "published")}
        <div class="publish-success">
          <CheckCircle2 class="w-4 h-4 text-green-500" />
          <span
            >Published to {Object.values(publishResults).filter(
              (r) => r.status === "published",
            ).length} platforms</span
          >
        </div>
      {:else}
        <span class="text-sm text-[var(--text-tertiary)]">
          {selectedCount} platform{selectedCount !== 1 ? "s" : ""} selected
        </span>
      {/if}
    </div>

    <button
      class="publish-btn"
      disabled={selectedCount === 0 || isPublishing || !hasContent}
      on:click={publishToAll}
    >
      {#if isPublishing}
        <Loader2 class="w-4 h-4 animate-spin" />
        <span>Publishing...</span>
      {:else}
        <Send class="w-4 h-4" />
        <span>Publish Now</span>
      {/if}
    </button>
  </div>
</div>

<style>
  .social-panel {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
    overflow: hidden;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.05),
      rgba(217, 70, 239, 0.05)
    );
    border-bottom: 1px solid var(--border-default);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .header-icon {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 0.625rem;
    background: linear-gradient(135deg, #8b5cf6, #d946ef);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }

  .header-title {
    font-weight: 600;
    font-size: 0.9375rem;
    color: var(--text-primary);
    margin: 0;
  }

  .header-subtitle {
    font-size: 0.75rem;
    color: var(--text-tertiary);
    margin: 0;
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }

  .ai-mode-btn,
  .settings-btn {
    width: 2rem;
    height: 2rem;
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-tertiary);
    transition: all 0.2s;
  }

  .ai-mode-btn:hover,
  .settings-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .ai-indicator {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    padding: 0.375rem;
    font-size: 0.6875rem;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .ai-indicator.cloud {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }

  .ai-indicator.local {
    background: rgba(34, 197, 94, 0.1);
    color: #22c55e;
  }

  .tabs {
    display: flex;
    border-bottom: 1px solid var(--border-default);
    background: var(--bg-surface);
  }

  .tab {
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

  .tab:hover {
    color: var(--text-secondary);
    background: var(--bg-hover);
  }

  .tab.active {
    color: #8b5cf6;
    border-bottom-color: #8b5cf6;
  }

  .tab-badge {
    font-size: 0.625rem;
    padding: 0.125rem 0.375rem;
    border-radius: 9999px;
    background: rgba(139, 92, 246, 0.1);
    color: #8b5cf6;
  }

  .tab-content {
    padding: 1rem;
    max-height: 400px;
    overflow-y: auto;
  }

  .platforms-grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1rem;
  }

  .platform-card {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    border-radius: 0.625rem;
    border: 1px solid var(--border-default);
    background: var(--bg-surface);
    transition: all 0.2s;
    text-align: left;
  }

  .platform-card:hover:not(.disconnected) {
    border-color: var(--border-hover);
    background: var(--bg-hover);
  }

  .platform-card.selected {
    border-color: #8b5cf6;
    background: rgba(139, 92, 246, 0.05);
  }

  .platform-card.disconnected {
    opacity: 0.6;
    border-style: dashed;
    cursor: default;
  }

  .platform-card.kit {
    border-color: #f59e0b;
  }

  .platform-card.kit.selected {
    background: rgba(245, 158, 11, 0.05);
  }

  .platform-icon {
    width: 2rem;
    height: 2rem;
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .platform-icon-sm {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 0.375rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .platform-info {
    flex: 1;
    min-width: 0;
  }

  .platform-name {
    display: block;
    font-weight: 500;
    font-size: 0.8125rem;
    color: var(--text-primary);
  }

  .platform-username {
    display: block;
    font-size: 0.6875rem;
    color: var(--text-tertiary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .platform-status {
    font-size: 0.6875rem;
    color: var(--text-tertiary);
  }

  .platform-indicator {
    flex-shrink: 0;
  }

  .selected-dot {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: #8b5cf6;
  }

  .connect-hint {
    font-size: 0.625rem;
    color: var(--text-tertiary);
  }

  .generate-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.875rem;
    border-radius: 0.625rem;
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.1),
      rgba(217, 70, 239, 0.1)
    );
    border: 1px solid rgba(139, 92, 246, 0.2);
    color: #8b5cf6;
    font-weight: 600;
    font-size: 0.875rem;
    transition: all 0.2s;
  }

  .generate-btn:hover:not(:disabled) {
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.15),
      rgba(217, 70, 239, 0.15)
    );
  }

  .generate-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .content-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .content-card {
    border: 1px solid var(--border-default);
    border-radius: 0.625rem;
    overflow: hidden;
  }

  .content-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.625rem 0.75rem;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-default);
  }

  .content-platform {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--text-primary);
  }

  .content-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .char-count {
    font-size: 0.6875rem;
    color: var(--text-tertiary);
  }

  .char-count.over {
    color: #ef4444;
  }

  .icon-btn {
    padding: 0.25rem;
    border-radius: 0.25rem;
    color: var(--text-tertiary);
    transition: all 0.2s;
  }

  .icon-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .content-textarea {
    width: 100%;
    padding: 0.75rem;
    border: none;
    background: transparent;
    font-size: 0.8125rem;
    line-height: 1.5;
    resize: none;
    color: var(--text-primary);
  }

  .content-textarea:focus {
    outline: none;
  }

  .content-loading,
  .content-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 1.5rem;
    color: var(--text-tertiary);
    font-size: 0.8125rem;
  }

  .hashtags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    padding: 0.5rem 0.75rem;
    background: var(--bg-surface);
    border-top: 1px solid var(--border-default);
  }

  .hashtag {
    font-size: 0.6875rem;
    color: #8b5cf6;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 2rem;
    color: var(--text-tertiary);
    font-size: 0.8125rem;
  }

  .translations-grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .translation-card {
    border: 1px solid var(--border-default);
    border-radius: 0.625rem;
    padding: 0.75rem;
    transition: all 0.2s;
  }

  .translation-card.enabled {
    border-color: rgba(59, 130, 246, 0.3);
    background: rgba(59, 130, 246, 0.02);
  }

  .translation-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
  }

  .translation-header input {
    accent-color: #3b82f6;
  }

  .translation-flag {
    font-size: 1rem;
  }

  .translation-name {
    flex: 1;
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--text-primary);
  }

  .translate-btn {
    padding: 0.25rem;
    border-radius: 0.25rem;
    color: #3b82f6;
    transition: all 0.2s;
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

  .panel-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    background: var(--bg-surface);
    border-top: 1px solid var(--border-default);
  }

  .publish-info {
    flex: 1;
  }

  .publish-success {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8125rem;
    color: #22c55e;
  }

  .publish-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    border-radius: 0.625rem;
    background: linear-gradient(135deg, #8b5cf6, #d946ef);
    color: white;
    font-weight: 600;
    font-size: 0.875rem;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.25);
    transition: all 0.2s;
  }

  .publish-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(139, 92, 246, 0.35);
  }

  .publish-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }
</style>
