<script lang="ts">
  import { onMount } from "svelte";
  import {
    Send,
    Twitter,
    Instagram,
    Facebook,
    Linkedin,
    Youtube,
    MessageCircle,
    Globe,
    Image as ImageIcon,
    Video,
    Link2,
    Hash,
    Clock,
    Check,
    ChevronDown,
    AlertTriangle,
    Loader2,
    Plus,
    Sparkles,
    Eye,
    X,
    Wand2,
    Copy,
    Upload,
    Zap,
    Package,
    Info,
    Lightbulb,
    Trash2,
    BarChart3,
    Maximize,
    Grid,
    RefreshCw,
  } from "lucide-svelte";
  import {
    socialStore,
    PLATFORM_SPECS,
    canPublish,
    totalWarnings,
  } from "$lib/stores";
  import type { Platform, MediaItem } from "$lib/stores";
  import SocialPreviews from "$lib/components/SocialPreviews.svelte";

  // Local state
  let selectedTab: "main" | Platform = "main";
  let showConnectModal = false;
  let connectingPlatform: Platform | null = null;
  let showBlueskyModal = false;
  let blueskyHandle = "";
  let blueskyAppPassword = "";
  let blueskyError = "";
  let isConnectingBluesky = false;

  async function connectBluesky() {
    isConnectingBluesky = true;
    blueskyError = "";
    try {
      const response = await fetch("/api/social/connect/bluesky", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          handle: blueskyHandle,
          appPassword: blueskyAppPassword,
        }),
      });
      const data = await response.json();

      if (data.success) {
        await socialStore.fetchAccounts();
        socialStore.togglePlatform("bluesky");
        showBlueskyModal = false;
        resetBlueskyForm();
      } else {
        blueskyError = data.error || "Failed to connect to Bluesky";
      }
    } catch (err: any) {
      blueskyError = err.message || "Failed to connect to Bluesky";
    } finally {
      isConnectingBluesky = false;
    }
  }

  function resetBlueskyForm() {
    blueskyHandle = "";
    blueskyAppPassword = "";
    blueskyError = "";
  }

  let fileInput: HTMLInputElement;
  let dragOver = false;
  let previewMode: "single" | "grid" = "single";

  // Platform icons mapping
  const platformIcons: Record<Platform, typeof Twitter> = {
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

  // Load accounts on mount
  function handleCustomContent(e: Event) {
    const value = (e.currentTarget as HTMLTextAreaElement).value;
    if (selectedTab !== "main") {
      socialStore.setCustomContent(selectedTab, value);
    }
  }

  function handleCustomToggle(e: Event) {
    const checked = (e.currentTarget as HTMLInputElement).checked;
    if (selectedTab !== "main") {
      socialStore.toggleCustomContent(selectedTab, checked);
    }
  }

  function getPlatformColor(platform: string): string {
    return (PLATFORM_SPECS as any)[platform]?.color || "#666";
  }

  function handleOpenPlatform(platform: Platform, spec: any) {
    copyToClipboard(platform);
    if (spec.deepLink) window.open(spec.deepLink, "_blank");
    else if (spec.webUrl) window.open(spec.webUrl, "_blank");
  }

  onMount(() => {
    socialStore.fetchAccounts();
  });

  // Reactive state from store
  $: state = $socialStore;
  $: enabledPlatformsList = Object.entries(state.platformPosts)
    .filter(([_, post]) => post.enabled)
    .map(([id]) => id as Platform);
  $: directPlatforms = Object.entries(PLATFORM_SPECS)
    .filter(([_, spec]) => spec.tier === "direct")
    .map(([id]) => id as Platform);
  $: kitPlatforms = Object.entries(PLATFORM_SPECS)
    .filter(([_, spec]) => spec.tier === "kit")
    .map(([id]) => id as Platform);

  // Functions
  function handlePlatformClick(platform: Platform) {
    const account = state.accounts.find(
      (a) => a.platform === platform && a.connected,
    );
    if (!account && !state.platformPosts[platform]?.enabled) {
      if (platform === "bluesky") {
        showBlueskyModal = true;
        blueskyError = "";
        return;
      }
      connectingPlatform = platform;
      showConnectModal = true;
      return;
    }
    socialStore.togglePlatform(platform);
  }

  async function handleConnect(platform: Platform) {
    showConnectModal = false;
    await socialStore.connectAccount(platform);
  }

  function handleFileDrop(e: DragEvent) {
    e.preventDefault();
    dragOver = false;
    const files = e.dataTransfer?.files;
    if (files?.length) {
      handleFileUpload(files[0]);
    }
  }

  function handleFileSelect(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files?.length) {
      handleFileUpload(input.files[0]);
    }
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      return;
    }
    await socialStore.addMedia(file);
  }

  function getContentFor(platform: Platform): string {
    const post = state.platformPosts[platform];
    if (!post) return state.mainContent;

    let content = post.useCustom
      ? post.customContent || state.mainContent
      : state.mainContent;

    if (post.hashtags.length > 0) {
      content += "\n\n" + post.hashtags.map((h) => `#${h}`).join(" ");
    }

    return content;
  }

  function copyToClipboard(platform: Platform) {
    navigator.clipboard.writeText(getContentFor(platform));
  }

  function openPlatformUrl(platform: Platform) {
    const spec = PLATFORM_SPECS[platform];
    if (spec.webUrl) {
      window.open(spec.webUrl, "_blank");
    }
  }

  // Hashtag Logic
  let hashtagInput = "";

  function addHashtag(e: KeyboardEvent) {
    if (e.key === "Enter" && hashtagInput.trim()) {
      e.preventDefault();
      const tag = hashtagInput.trim().replace(/^#/, "");
      if (selectedTab !== "main") {
        const current = state.platformPosts[selectedTab].hashtags;
        if (!current.includes(tag)) {
          socialStore.setHashtags(selectedTab, [...current, tag]);
        }
      }
      hashtagInput = "";
    }
  }

  function removeHashtag(tag: string) {
    if (selectedTab !== "main") {
      const current = state.platformPosts[selectedTab].hashtags;
      socialStore.setHashtags(
        selectedTab,
        current.filter((t) => t !== tag),
      );
    }
  }

  // Kit Modal State
  let showKitModal = false;
  let kitPlatformsToPublish: Platform[] = [];

  function handlePublishClick() {
    // 1. Publish direct platforms
    const directToPublish = enabledPlatformsList.filter((p) =>
      directPlatforms.includes(p),
    );
    if (directToPublish.length > 0) {
      socialStore.publish(directToPublish);
    }

    // 2. Handle Kit platforms
    const kits = enabledPlatformsList.filter((p) => kitPlatforms.includes(p));
    if (kits.length > 0) {
      kitPlatformsToPublish = kits;
      showKitModal = true;
    }
  }

  // Import the modal component
  import BlueskyConnectModal from "$lib/components/social/modals/BlueskyConnectModal.svelte";
  import SocialComposer from "$lib/components/social/SocialComposer.svelte";
</script>

<svelte:head>
  <title>Social Publish | ZIRO Admin</title>
</svelte:head>

<div class="max-w-7xl mx-auto">
  <!-- Header -->
  <header class="mb-8">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/25"
        >
          <Send class="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-[var(--text-primary)]">
            Social Publish
          </h1>
          <p class="text-sm text-[var(--text-secondary)]">
            Write once, publish everywhere
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <a href="/tools/social/analytics" class="btn-ghost text-sm">
          <BarChart3 class="w-4 h-4" />
          Analytics
        </a>
        <a href="/tools/social/history" class="btn-ghost text-sm">
          <Clock class="w-4 h-4" />
          History
        </a>
        {#if state.accounts.filter((a) => a.connected).length > 0}
          <div class="relative group">
            <button class="btn-ghost text-sm">
              <Eye class="w-4 h-4" />
              View Profiles
              <ChevronDown class="w-3 h-3" />
            </button>
            <div
              class="absolute right-0 top-full mt-2 w-48 card p-2 hidden group-hover:block z-10"
            >
              {#each state.accounts.filter((a) => a.connected) as account}
                {@const spec = PLATFORM_SPECS[account.platform]}
                <a
                  href="/tools/social/profile/{account.platform}"
                  class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <svelte:component
                    this={platformIcons[account.platform]}
                    class="w-4 h-4"
                    style="color: {spec?.color}"
                  />
                  <span class="text-sm">{spec?.name}</span>
                </a>
              {/each}
            </div>
          </div>
        {/if}
        {#if $totalWarnings > 0}
          <span
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 text-sm"
          >
            <AlertTriangle class="w-4 h-4" />
            {$totalWarnings} warning{$totalWarnings > 1 ? "s" : ""}
          </span>
        {/if}
      </div>
    </div>
  </header>

  <div class="grid md:grid-cols-3 gap-8">
    <!-- Main Editor Column -->
    <div class="md:col-span-2 space-y-6">
      <SocialComposer bind:selectedTab bind:fileInput bind:dragOver />

      <!-- Warnings & Tips Panel -->

      <!-- Warnings & Tips Panel -->
      {#if enabledPlatformsList.length > 0}
        {@const allWarnings = enabledPlatformsList.flatMap((id) =>
          state.platformPosts[id].warnings.map((w) => ({
            platform: id,
            message: w,
          })),
        )}
        {@const allTips = enabledPlatformsList.flatMap((id) =>
          state.platformPosts[id].tips.map((t) => ({
            platform: id,
            message: t,
          })),
        )}

        {#if allWarnings.length > 0 || allTips.length > 0}
          <div class="card p-5 space-y-3">
            {#each allWarnings as warning}
              <div
                class="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 text-sm text-[var(--text-secondary)]"
              >
                <AlertTriangle class="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span
                  ><span class="font-medium text-[var(--text-primary)]"
                    >{PLATFORM_SPECS[warning.platform].name}:</span
                  >
                  {warning.message}</span
                >
              </div>
            {/each}
            {#each allTips as tip}
              <div
                class="flex items-start gap-3 p-3 rounded-lg bg-violet-500/10 text-sm text-[var(--text-secondary)]"
              >
                <Lightbulb class="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                <span
                  ><span class="font-medium text-[var(--text-primary)]"
                    >{PLATFORM_SPECS[tip.platform].name}:</span
                  >
                  {tip.message}</span
                >
              </div>
            {/each}
          </div>
        {/if}
      {/if}

      <!-- Right Sidebar (Preview & History) -->
      <div class="space-y-6">
        <div class="card p-6">
          <label class="flex items-center justify-between mb-4">
            <span class="font-medium">Preview Mode</span>
            <div class="flex bg-[var(--bg-surface)] rounded-lg p-1">
              <button
                class="p-1.5 rounded {previewMode === 'single'
                  ? 'bg-[var(--bg-card)] shadow text-[var(--text-primary)]'
                  : 'text-[var(--text-tertiary)]'}"
                on:click={() => (previewMode = "single")}
              >
                <Maximize class="w-4 h-4" />
              </button>
              <button
                class="p-1.5 rounded {previewMode === 'grid'
                  ? 'bg-[var(--bg-card)] shadow text-[var(--text-primary)]'
                  : 'text-[var(--text-tertiary)]'}"
                on:click={() => (previewMode = "grid")}
              >
                <Grid class="w-4 h-4" />
              </button>
            </div>
          </label>

          {#if previewMode === "single"}
            <!-- Single Preview Selector -->
            <div
              class="flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar pb-2"
            >
              {#each enabledPlatformsList as platform}
                {@const spec = PLATFORM_SPECS[platform]}
                <button
                  class="flex-shrink-0 p-2 rounded-lg transition-colors border {state.previewPlatform ===
                  platform
                    ? 'border-violet-500 bg-violet-500/5'
                    : 'border-[var(--border-default)] hover:border-[var(--border-hover)]'}"
                  on:click={() => socialStore.setPreviewPlatform(platform)}
                >
                  <svelte:component
                    this={platformIcons[platform]}
                    class="w-5 h-5"
                    style="color: {spec.color}"
                  />
                </button>
              {/each}
            </div>
          {/if}

          <SocialPreviews
            content={state.mainContent}
            image={state.media.length > 0 ? state.media[0].url : null}
            platform={state.previewPlatform}
          />
        </div>

        <!-- Quick Actions -->
        <div class="grid grid-cols-2 gap-4">
          <button
            class="card p-4 hover:border-violet-500/50 transition-colors flex flex-col items-center gap-2 text-center group"
            on:click={socialStore.reset}
          >
            <div
              class="w-10 h-10 rounded-full bg-[var(--bg-surface)] flex items-center justify-center group-hover:bg-violet-500/10 group-hover:text-violet-500 transition-colors"
            >
              <RefreshCw class="w-5 h-5" />
            </div>
            <span class="text-sm font-medium">Reset All</span>
          </button>
          <button
            class="card p-4 hover:border-violet-500/50 transition-colors flex flex-col items-center gap-2 text-center group"
          >
            <div
              class="w-10 h-10 rounded-full bg-[var(--bg-surface)] flex items-center justify-center group-hover:bg-violet-500/10 group-hover:text-violet-500 transition-colors"
            >
              <Sparkles class="w-5 h-5" />
            </div>
            <span class="text-sm font-medium">Magic Fix</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Bluesky Connect Modal -->
    {#if showBlueskyModal}
      <BlueskyConnectModal
        on:close={() => (showBlueskyModal = false)}
        on:success={() => (showBlueskyModal = false)}
      />
    {/if}

    <!-- Generic Connect Modal (for OAuth platforms) -->
    {#if showConnectModal && connectingPlatform}
      {@const spec = PLATFORM_SPECS[connectingPlatform]}
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      >
        <div class="card w-full max-w-md relative p-6">
          <button
            class="absolute top-4 right-4 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            on:click={() => (showConnectModal = false)}
          >
            <X class="w-5 h-5" />
          </button>

          <div class="text-center space-y-4">
            <div
              class="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4"
              style="background: {spec.color}15"
            >
              <svelte:component
                this={platformIcons[connectingPlatform]}
                class="w-8 h-8"
                style="color: {spec.color}"
              />
            </div>

            <h3 class="text-xl font-bold">Connect {spec.name}</h3>
            <p class="text-[var(--text-secondary)]">
              Authorize ZIRO to post content to your {spec.name} account.
            </p>

            <div class="pt-4 flex justify-end gap-3">
              <button class="btn" on:click={() => (showConnectModal = false)}
                >Cancel</button
              >
              <button
                class="btn-primary w-full"
                style="background: {spec.color}; border-color: {spec.color}"
                on:click={() =>
                  connectingPlatform && handleConnect(connectingPlatform)}
              >
                Connect Account
              </button>
            </div>
          </div>
        </div>
      </div>
    {/if}

    <style>
      .platform-card {
        @apply relative p-3 rounded-xl border border-[var(--border-default)]
               bg-[var(--bg-card)] hover:bg-[var(--bg-surface)]
               transition-all duration-200 text-left
               flex flex-col h-full;
      }

      .platform-card.selected {
        @apply border-violet-500 bg-violet-500/5 ring-1 ring-violet-500;
      }

      .platform-card.warning {
        @apply border-amber-500 bg-amber-500/5;
      }

      .platform-card.disconnected {
        @apply opacity-60 hover:opacity-100 grayscale hover:grayscale-0;
      }

      /* Kit Card specific styles */
      .platform-card.kit {
        @apply border-dashed;
      }

      .toolbar-btn {
        @apply p-2 rounded-lg text-[var(--text-tertiary)] hover:text-violet-500
               hover:bg-violet-500/10 transition-colors;
      }

      .toolbar-btn.active {
        @apply text-violet-500 bg-violet-500/10;
      }

      .btn-primary {
        @apply px-4 py-2 bg-violet-500 text-white rounded-lg font-medium
               hover:bg-violet-600 transition-colors flex items-center gap-2
               disabled:opacity-50 disabled:cursor-not-allowed;
      }

      .btn-ai {
        @apply px-3 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white
               rounded-lg text-sm font-medium hover:opacity-90 transition-opacity
               flex items-center gap-2 shadow-lg shadow-indigo-500/20
               disabled:opacity-50 disabled:cursor-not-allowed;
      }

      .btn-ghost {
        @apply flex items-center gap-2 px-3 py-2 rounded-lg
               text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]
               hover:text-[var(--text-primary)] transition-colors;
      }

      /* Hide scrollbar but allow functionality */
      .no-scrollbar::-webkit-scrollbar {
        display: none;
      }
      .no-scrollbar {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
    </style>
  </div>

  <!-- Preview Column -->
  <div class="space-y-6">
    <!-- Live Preview Grid -->
    <div class="card p-5">
      <div class="flex items-center justify-between mb-4">
        <h2
          class="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2"
        >
          <Eye class="w-4 h-4" />
          Live Preview
        </h2>

        <div class="flex items-center gap-2">
          <!-- View Toggles -->
          <div class="flex gap-1 p-1 bg-[var(--bg-surface)] rounded-lg mr-2">
            <button
              class="p-1.5 rounded hover:bg-[var(--bg-hover)] {previewMode ===
              'single'
                ? 'text-violet-500 bg-[var(--bg-card)] shadow-sm'
                : 'text-[var(--text-tertiary)]'}"
              on:click={() => (previewMode = "single")}
              title="Single View"
            >
              <Maximize class="w-4 h-4" />
            </button>
            <button
              class="p-1.5 rounded hover:bg-[var(--bg-hover)] {previewMode ===
              'grid'
                ? 'text-violet-500 bg-[var(--bg-card)] shadow-sm'
                : 'text-[var(--text-tertiary)]'}"
              on:click={() => (previewMode = "grid")}
              title="Grid View"
            >
              <Grid class="w-4 h-4" />
            </button>
          </div>

          {#if enabledPlatformsList.length > 1 && previewMode === "single"}
            <div class="flex gap-1 p-1 bg-[var(--bg-surface)] rounded-lg">
              {#each enabledPlatformsList.slice(0, 5) as platformId}
                {@const spec = PLATFORM_SPECS[platformId]}
                <button
                  class="p-2 rounded-md transition-colors {state.previewPlatform ===
                  platformId
                    ? 'bg-[var(--bg-card)] shadow-sm'
                    : 'hover:bg-[var(--bg-hover)]'}"
                  on:click={() => socialStore.setPreviewPlatform(platformId)}
                  title={spec.name}
                >
                  <svelte:component
                    this={platformIcons[platformId]}
                    class="w-4 h-4"
                    style="color: {state.previewPlatform === platformId
                      ? spec.color
                      : 'var(--text-tertiary)'}"
                  />
                </button>
              {/each}
            </div>
          {/if}
        </div>
      </div>

      {#if state.mainContent || state.media.length > 0}
        {#if previewMode === "single"}
          <div class="flex justify-center transition-all duration-300">
            <SocialPreviews
              platform={state.previewPlatform}
              content={getContentFor(state.previewPlatform)}
              image={state.media[0]?.url || null}
              link={state.link}
              username={state.accounts.find(
                (a) => a.platform === state.previewPlatform,
              )?.username || "@ziro"}
              displayName="ZIRO CMS"
              hashtags={state.platformPosts[state.previewPlatform]?.hashtags ||
                []}
            />
          </div>

          <!-- Quick Actions -->
          <div
            class="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-[var(--border-default)]"
          >
            <button
              class="btn-ghost text-xs"
              on:click={() => copyToClipboard(state.previewPlatform)}
            >
              <Copy class="w-3 h-3" />
              Copy
            </button>
            <button
              class="btn-ghost text-xs"
              on:click={() =>
                socialStore.generateAIContent(state.previewPlatform)}
              disabled={state.isGeneratingAI}
            >
              <Sparkles class="w-3 h-3" />
              AI Adapt
            </button>
            <button
              class="btn-ghost text-xs"
              on:click={() => openPlatformUrl(state.previewPlatform)}
            >
              <Zap class="w-3 h-3" />
              Open
            </button>
          </div>
        {:else}
          <!-- Grid View -->
          <div class="grid grid-cols-1 gap-8 py-4">
            {#each enabledPlatformsList as platform}
              {@const account = state.accounts.find(
                (a) => a.platform === platform,
              )}
              <div class="flex flex-col gap-3">
                <div class="flex items-center gap-2 justify-center">
                  <svelte:component
                    this={platformIcons[platform]}
                    class="w-4 h-4"
                    style="background: {getPlatformColor(
                      platform,
                    )}15; color: {getPlatformColor(platform)}"
                  />
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]"
                    >{PLATFORM_SPECS[platform].name}</span
                  >
                </div>
                <div class="flex justify-center scale-90 origin-top">
                  <SocialPreviews
                    {platform}
                    content={getContentFor(platform)}
                    image={state.media[0]?.url || null}
                    link={state.link}
                    username={account?.username || "@ziro"}
                    displayName="ZIRO CMS"
                    hashtags={state.platformPosts[platform]?.hashtags || []}
                  />
                </div>
              </div>
            {/each}
          </div>
        {/if}
      {:else}
        <div class="text-center py-12 text-[var(--text-tertiary)]">
          <Eye class="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p class="text-sm">Start typing to see the preview</p>
        </div>
      {/if}
    </div>

    <!-- Publish Results -->
    {#if state.publishResults.length > 0}
      <div class="card p-5 space-y-3">
        <h3
          class="font-semibold flex items-center gap-2 text-[var(--text-primary)]"
        >
          <Check class="w-5 h-5 text-green-500" />
          Published!
        </h3>

        {#each state.publishResults as result}
          {@const spec = PLATFORM_SPECS[result.platform]}
          <div
            class="flex items-center justify-between p-3 bg-[var(--bg-surface)] rounded-lg"
          >
            <div class="flex items-center gap-3">
              <svelte:component
                this={platformIcons[result.platform]}
                class="w-5 h-5"
                style="color: {spec.color}"
              />
              <span class="text-sm">{spec.name}</span>
            </div>
            {#if result.status === "publishing"}
              <Loader2
                class="w-4 h-4 animate-spin text-[var(--text-tertiary)]"
              />
            {:else if result.status === "published"}
              {#if result.url}
                <a
                  href={result.url}
                  target="_blank"
                  class="text-xs text-violet-500 hover:underline"
                >
                  View Post →
                </a>
              {:else}
                <Check class="w-4 h-4 text-green-500" />
              {/if}
            {:else if result.status === "failed"}
              <span class="text-xs text-red-400"
                >{result.error || "Failed"}</span
              >
            {/if}
          </div>
        {/each}

        <button
          class="w-full btn-ghost text-sm"
          on:click={() => socialStore.reset()}
        >
          <RefreshCw class="w-4 h-4" />
          New Post
        </button>
      </div>
    {/if}
  </div>
</div>

<!-- Connect Modal -->
{#if showConnectModal && connectingPlatform}
  {@const spec = PLATFORM_SPECS[connectingPlatform]}
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    role="button"
    tabindex="0"
    on:click|self={() => {
      showConnectModal = false;
      connectingPlatform = null;
    }}
    on:keydown={(e) =>
      e.key === "Escape" &&
      ((showConnectModal = false), (connectingPlatform = null))}
  >
    <div class="card p-6 max-w-md w-full space-y-4">
      <div class="flex items-center gap-3">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center"
          style="background: {spec.color}15"
        >
          <svelte:component
            this={platformIcons[connectingPlatform]}
            class="w-6 h-6"
            style="color: {spec.color}"
          />
        </div>
        <div>
          <h2 class="text-lg font-semibold">Connect {spec.name}</h2>
          <p class="text-sm text-[var(--text-tertiary)]">
            Authorize ZIRO to post on your behalf
          </p>
        </div>
      </div>

      <p class="text-sm text-[var(--text-secondary)]">
        You'll be redirected to {spec.name} to authorize the connection. Your credentials
        are never stored by ZIRO.
      </p>

      <div class="flex gap-3">
        <button
          class="flex-1 btn-ghost"
          on:click={() => {
            showConnectModal = false;
            connectingPlatform = null;
          }}
        >
          Cancel
        </button>
        <button
          class="flex-1 btn-primary"
          on:click={() =>
            connectingPlatform && handleConnect(connectingPlatform)}
        >
          Connect
        </button>
      </div>
    </div>
  </div>
{/if}

<!-- Kit Modal -->
{#if showKitModal}
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    role="button"
    tabindex="0"
    on:click|self={() => (showKitModal = false)}
    on:keydown={(e) => e.key === "Escape" && (showKitModal = false)}
  >
    <div
      class="card p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6"
    >
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold flex items-center gap-2">
          <Package class="w-6 h-6 text-amber-500" />
          Content Kit
        </h2>
        <button on:click={() => (showKitModal = false)} class="btn-ghost p-2">
          <X class="w-5 h-5" />
        </button>
      </div>

      <p class="text-[var(--text-secondary)]">
        Your content is ready! Follow these steps for each platform:
      </p>

      <div class="space-y-6">
        {#each kitPlatformsToPublish as platform}
          {@const spec = PLATFORM_SPECS[platform]}
          {@const content = getContentFor(platform)}
          <div
            class="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)]"
          >
            <div class="flex items-center gap-3 mb-4">
              <div
                class="w-10 h-10 rounded-lg flex items-center justify-center"
                style="background: {spec.color}15"
              >
                <svelte:component
                  this={platformIcons[platform]}
                  class="w-5 h-5"
                  style="color: {spec.color}"
                />
              </div>
              <span class="font-semibold">{spec.name}</span>
            </div>

            <div class="grid md:grid-cols-2 gap-4">
              <div class="space-y-2">
                <h3
                  class="text-xs font-semibold uppercase text-[var(--text-tertiary)]"
                >
                  1. Copy Content
                </h3>
                <div class="relative">
                  <textarea
                    readonly
                    class="w-full h-32 text-sm bg-[var(--bg-card)] rounded-lg p-3 resize-none focus:outline-none"
                    >{content}</textarea
                  >
                  <button
                    class="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded hover:bg-black/70 transition-colors"
                    on:click={() => copyToClipboard(platform)}
                    title="Copy"
                  >
                    <Copy class="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <h3
                  class="text-xs font-semibold uppercase text-[var(--text-tertiary)]"
                >
                  2. Finalize
                </h3>
                <div
                  class="h-32 flex flex-col items-center justify-center gap-3 bg-[var(--bg-card)] rounded-lg border border-dashed border-[var(--border-default)]"
                >
                  <button
                    class="btn-primary w-2/3 justify-center text-sm"
                    on:click={() => handleOpenPlatform(platform, spec)}
                  >
                    <Zap class="w-4 h-4" />
                    Open {spec.name}
                  </button>
                  <p
                    class="text-[10px] text-[var(--text-tertiary)] text-center px-4"
                  >
                    Checking "Open" will start the app. Paste your content
                    there.
                  </p>
                </div>
              </div>
            </div>
          </div>
        {/each}
      </div>

      <div
        class="flex justify-end pt-4 border-t border-[var(--border-default)]"
      >
        <button class="btn-primary" on:click={() => (showKitModal = false)}>
          Done
        </button>
      </div>
    </div>
  </div>
{/if}

<!-- Bluesky Modal -->
{#if showBlueskyModal}
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    role="button"
    tabindex="0"
    on:click|self={() => (showBlueskyModal = false)}
    on:keydown={(e) => e.key === "Escape" && (showBlueskyModal = false)}
  >
    <div class="card p-6 max-w-md w-full space-y-4">
      <div class="flex items-center gap-3">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center bg-[#0085FF]/10"
        >
          <Globe class="w-6 h-6 text-[#0085FF]" />
        </div>
        <div>
          <h2 class="text-lg font-semibold">Connect Bluesky</h2>
          <p class="text-sm text-[var(--text-tertiary)]">
            Use an App Password (not your main password)
          </p>
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <label
            for="bluesky-handle"
            class="text-sm text-[var(--text-secondary)] block mb-1"
            >Handle</label
          >
          <input
            id="bluesky-handle"
            type="text"
            bind:value={blueskyHandle}
            placeholder="yourname.bsky.social"
            class="input w-full"
          />
        </div>
        <div>
          <label
            for="bluesky-password"
            class="text-sm text-[var(--text-secondary)] block mb-1"
            >App Password</label
          >
          <input
            id="bluesky-password"
            type="password"
            bind:value={blueskyAppPassword}
            placeholder="xxxx-xxxx-xxxx-xxxx"
            class="input w-full"
          />
          <p class="text-xs text-[var(--text-tertiary)] mt-1">
            Get one from Settings → App Passwords in Bluesky
          </p>
        </div>
      </div>

      {#if blueskyError}
        <div
          class="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-500"
        >
          {blueskyError}
        </div>
      {/if}

      <div class="flex gap-3">
        <button
          class="flex-1 btn-ghost"
          on:click={() => (showBlueskyModal = false)}
        >
          Cancel
        </button>
        <button
          class="flex-1 btn-primary"
          disabled={isConnectingBluesky}
          on:click={connectBluesky}
        >
          {#if isConnectingBluesky}
            <Loader2 class="w-4 h-4 animate-spin" />
          {/if}
          Connect
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
    overflow: hidden;
  }

  .btn-primary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1.25rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    background: var(--accent-primary);
    color: white;
    transition: all 0.15s;
  }
  .btn-primary:hover:not(:disabled) {
    opacity: 0.9;
  }
  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-ghost {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
    background: var(--bg-surface);
    transition: all 0.15s;
  }
  .btn-ghost:hover {
    background: var(--bg-hover);
  }

  .input {
    width: 100%;
    padding: 0.75rem 1rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: 0.5rem;
    color: var(--text-primary);
    font-size: 0.875rem;
  }
  .input:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px var(--accent-primary-light);
  }
</style>
