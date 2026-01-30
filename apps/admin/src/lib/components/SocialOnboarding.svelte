<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import {
    Twitter,
    Instagram,
    Facebook,
    Linkedin,
    Youtube,
    MessageCircle,
    Globe,
    Check,
    ChevronRight,
    ChevronLeft,
    ExternalLink,
    Loader2,
    Sparkles,
    Rocket,
    PartyPopper,
  } from "lucide-svelte";

  const dispatch = createEventDispatcher();

  export let show = false;

  type Platform =
    | "twitter"
    | "instagram"
    | "facebook"
    | "linkedin"
    | "youtube"
    | "threads"
    | "tiktok"
    | "bluesky";

  interface PlatformConfig {
    name: string;
    icon: any;
    color: string;
    createUrl: string;
    connectUrl: string;
    benefits: string[];
    audience: string;
    bestFor: string;
  }

  const platforms: Record<Platform, PlatformConfig> = {
    twitter: {
      name: "Twitter / X",
      icon: Twitter,
      color: "#1DA1F2",
      createUrl: "https://twitter.com/i/flow/signup",
      connectUrl: "/api/social/connect/twitter",
      benefits: [
        "Reach tech audience",
        "Real-time engagement",
        "Viral potential",
      ],
      audience: "450M+ users",
      bestFor: "News, updates, engagement",
    },
    instagram: {
      name: "Instagram",
      icon: Instagram,
      color: "#E4405F",
      createUrl: "https://www.instagram.com/accounts/emailsignup/",
      connectUrl: "/api/social/connect/instagram",
      benefits: ["Visual storytelling", "Young audience", "Brand awareness"],
      audience: "2B+ users",
      bestFor: "Visual content, stories",
    },
    facebook: {
      name: "Facebook",
      icon: Facebook,
      color: "#1877F2",
      createUrl: "https://www.facebook.com/pages/create",
      connectUrl: "/api/social/connect/facebook",
      benefits: ["Largest audience", "Business tools", "Community groups"],
      audience: "3B+ users",
      bestFor: "Community, ads, events",
    },
    linkedin: {
      name: "LinkedIn",
      icon: Linkedin,
      color: "#0A66C2",
      createUrl: "https://www.linkedin.com/company/setup/new/",
      connectUrl: "/api/social/connect/linkedin",
      benefits: [
        "B2B networking",
        "Professional audience",
        "Thought leadership",
      ],
      audience: "900M+ users",
      bestFor: "B2B, recruiting, professional",
    },
    youtube: {
      name: "YouTube",
      icon: Youtube,
      color: "#FF0000",
      createUrl: "https://www.youtube.com/channel_switcher",
      connectUrl: "/api/social/connect/youtube",
      benefits: ["Video content", "SEO benefits", "Monetization"],
      audience: "2.5B+ users",
      bestFor: "Video, tutorials, vlogs",
    },
    threads: {
      name: "Threads",
      icon: MessageCircle,
      color: "#000000",
      createUrl: "https://www.threads.net/",
      connectUrl: "/api/social/connect/threads",
      benefits: ["Growing platform", "Instagram integration", "Text-first"],
      audience: "150M+ users",
      bestFor: "Conversations, updates",
    },
    tiktok: {
      name: "TikTok",
      icon: Youtube, // Using as placeholder
      color: "#000000",
      createUrl: "https://www.tiktok.com/signup",
      connectUrl: "/api/social/connect/tiktok",
      benefits: ["Viral potential", "Gen Z audience", "Creative content"],
      audience: "1B+ users",
      bestFor: "Short videos, trends",
    },
    bluesky: {
      name: "Bluesky",
      icon: Globe,
      color: "#0085FF",
      createUrl: "https://bsky.app/",
      connectUrl: "/api/social/connect/bluesky",
      benefits: ["Decentralized", "Tech-savvy audience", "Open protocol"],
      audience: "5M+ users",
      bestFor: "Tech community, open web",
    },
  };

  // Helper to get typed platform entries for iteration
  const platformEntries = Object.entries(platforms) as [
    Platform,
    PlatformConfig,
  ][];

  let step: "intro" | "select" | "connect" | "complete" = "intro";
  let selectedPlatforms: Platform[] = [];
  let connectingPlatform: Platform | null = null;
  let connectedPlatforms: Platform[] = [];
  let isConnecting = false;

  // Recommended platforms for a CMS
  const recommendedPlatforms: Platform[] = [
    "twitter",
    "linkedin",
    "facebook",
    "threads",
  ];

  function togglePlatform(platform: Platform) {
    if (selectedPlatforms.includes(platform)) {
      selectedPlatforms = selectedPlatforms.filter((p) => p !== platform);
    } else {
      selectedPlatforms = [...selectedPlatforms, platform];
    }
  }

  function selectRecommended() {
    selectedPlatforms = [...recommendedPlatforms];
  }

  async function startConnecting() {
    step = "connect";
    connectingPlatform = selectedPlatforms[0];
  }

  async function connectPlatform(platform: Platform) {
    isConnecting = true;

    // Simulate OAuth flow
    // In production, this would redirect to the OAuth URL
    await new Promise((r) => setTimeout(r, 1500));

    connectedPlatforms = [...connectedPlatforms, platform];
    isConnecting = false;

    // Move to next platform or complete
    const remainingPlatforms = selectedPlatforms.filter(
      (p) => !connectedPlatforms.includes(p),
    );
    if (remainingPlatforms.length > 0) {
      connectingPlatform = remainingPlatforms[0];
    } else {
      step = "complete";
    }
  }

  function skipPlatform() {
    const remainingPlatforms = selectedPlatforms.filter(
      (p) => !connectedPlatforms.includes(p) && p !== connectingPlatform,
    );
    if (remainingPlatforms.length > 0) {
      connectingPlatform = remainingPlatforms[0];
    } else {
      step = "complete";
    }
  }

  function openCreateAccount(platform: Platform) {
    window.open(platforms[platform].createUrl, "_blank");
  }

  function finish() {
    dispatch("complete", { connectedPlatforms });
    show = false;
  }

  function close() {
    dispatch("close");
    show = false;
  }
</script>

{#if show}
  <div
    class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
  >
    <div
      class="bg-[var(--bg-primary)] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
    >
      <!-- Header Progress -->
      <div class="px-6 pt-6">
        <div class="flex gap-2">
          {#each ["intro", "select", "connect", "complete"] as s, i}
            <div
              class="flex-1 h-1 rounded-full {step === s ||
              ['intro', 'select', 'connect', 'complete'].indexOf(step) > i
                ? 'bg-purple-500'
                : 'bg-gray-700'}"
            ></div>
          {/each}
        </div>
      </div>

      <div class="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
        <!-- Step 1: Intro -->
        {#if step === "intro"}
          <div class="text-center space-y-6">
            <div
              class="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"
            >
              <Rocket class="w-10 h-10 text-white" />
            </div>

            <div>
              <h2 class="text-2xl font-bold">Welcome to Social Publishing!</h2>
              <p class="text-[var(--text-secondary)] mt-2">
                Connect your social accounts to publish content everywhere with
                a single click.
              </p>
            </div>

            <div class="grid grid-cols-2 gap-4 text-left">
              <div class="p-4 bg-[var(--bg-surface)] rounded-xl">
                <Sparkles class="w-6 h-6 text-purple-400 mb-2" />
                <h3 class="font-semibold">Write Once</h3>
                <p class="text-sm text-[var(--text-secondary)]">
                  Create your content once and publish to all platforms
                </p>
              </div>
              <div class="p-4 bg-[var(--bg-surface)] rounded-xl">
                <Globe class="w-6 h-6 text-blue-400 mb-2" />
                <h3 class="font-semibold">Reach Everyone</h3>
                <p class="text-sm text-[var(--text-secondary)]">
                  Maximize your reach across multiple audiences
                </p>
              </div>
            </div>

            <div class="flex gap-3 pt-4">
              <button class="flex-1 btn-ghost" on:click={close}>
                Maybe Later
              </button>
              <button
                class="flex-1 btn-primary"
                on:click={() => (step = "select")}
              >
                Let's Go!
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Step 2: Select Platforms -->
        {:else if step === "select"}
          <div class="space-y-6">
            <div class="text-center">
              <h2 class="text-xl font-bold">Choose Your Platforms</h2>
              <p class="text-[var(--text-secondary)] mt-1">
                Select the platforms where you want to publish
              </p>
            </div>

            <!-- Quick Select -->
            <div class="flex items-center justify-center gap-2">
              <button
                class="text-sm text-purple-400 hover:text-purple-300"
                on:click={selectRecommended}
              >
                ✨ Select recommended for business
              </button>
            </div>

            <!-- Platform Grid -->
            <div class="grid grid-cols-2 gap-3">
              {#each platformEntries as [key, platform]}
                {@const isSelected = selectedPlatforms.includes(key)}
                {@const isRecommended = recommendedPlatforms.includes(key)}
                <button
                  class="relative p-4 rounded-xl border-2 transition-all text-left {isSelected
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-[var(--border-default)] hover:border-purple-500/50'}"
                  on:click={() => togglePlatform(key)}
                >
                  {#if isRecommended}
                    <span
                      class="absolute -top-2 -right-2 px-2 py-0.5 bg-purple-500 text-white text-xs rounded-full"
                    >
                      Recommended
                    </span>
                  {/if}

                  <div class="flex items-start gap-3">
                    <div
                      class="w-10 h-10 rounded-lg flex items-center justify-center"
                      style="background: {platform.color}20"
                    >
                      <svelte:component
                        this={platform.icon}
                        class="w-5 h-5"
                        style="color: {platform.color}"
                      />
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2">
                        <span class="font-medium">{platform.name}</span>
                        {#if isSelected}
                          <Check class="w-4 h-4 text-purple-500" />
                        {/if}
                      </div>
                      <p class="text-xs text-[var(--text-tertiary)] mt-0.5">
                        {platform.audience}
                      </p>
                      <p class="text-xs text-[var(--text-secondary)] mt-1">
                        {platform.bestFor}
                      </p>
                    </div>
                  </div>
                </button>
              {/each}
            </div>

            <div class="flex gap-3 pt-4">
              <button class="btn-ghost" on:click={() => (step = "intro")}>
                <ChevronLeft class="w-4 h-4" />
                Back
              </button>
              <button
                class="flex-1 btn-primary"
                disabled={selectedPlatforms.length === 0}
                on:click={startConnecting}
              >
                Connect {selectedPlatforms.length} Platform{selectedPlatforms.length !==
                1
                  ? "s"
                  : ""}
                <ChevronRight class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Step 3: Connect Each Platform -->
        {:else if step === "connect" && connectingPlatform}
          {@const platform = platforms[connectingPlatform]}
          <div class="space-y-6">
            <!-- Progress -->
            <div
              class="flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]"
            >
              <span
                >Connecting {connectedPlatforms.length + 1} of {selectedPlatforms.length}</span
              >
            </div>

            <div class="text-center">
              <div
                class="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4"
                style="background: {platform.color}20"
              >
                <svelte:component
                  this={platform.icon}
                  class="w-8 h-8"
                  style="color: {platform.color}"
                />
              </div>
              <h2 class="text-xl font-bold">Connect {platform.name}</h2>
              <p class="text-[var(--text-secondary)] mt-1">
                {platform.audience} • {platform.bestFor}
              </p>
            </div>

            <!-- Benefits -->
            <div class="bg-[var(--bg-surface)] rounded-xl p-4">
              <h3 class="font-medium text-sm mb-3">Why {platform.name}?</h3>
              <ul class="space-y-2">
                {#each platform.benefits as benefit}
                  <li
                    class="flex items-center gap-2 text-sm text-[var(--text-secondary)]"
                  >
                    <Check class="w-4 h-4 text-green-500" />
                    {benefit}
                  </li>
                {/each}
              </ul>
            </div>

            <!-- Actions -->
            <div class="space-y-3">
              <button
                class="w-full btn-primary py-4"
                style="background: {platform.color}"
                disabled={isConnecting || !connectingPlatform}
                on:click={() =>
                  connectingPlatform && connectPlatform(connectingPlatform)}
              >
                {#if isConnecting}
                  <Loader2 class="w-5 h-5 animate-spin" />
                  Connecting...
                {:else}
                  <svelte:component this={platform.icon} class="w-5 h-5" />
                  Connect {platform.name}
                {/if}
              </button>

              <div class="flex items-center gap-4 text-sm">
                <button
                  class="flex-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-2"
                  on:click={() =>
                    connectingPlatform && openCreateAccount(connectingPlatform)}
                >
                  <ExternalLink class="w-4 h-4" />
                  Don't have an account? Create one
                </button>
              </div>

              <button
                class="w-full text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                on:click={skipPlatform}
              >
                Skip for now
              </button>
            </div>
          </div>

          <!-- Step 4: Complete -->
        {:else if step === "complete"}
          <div class="text-center space-y-6">
            <div
              class="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center"
            >
              <PartyPopper class="w-10 h-10 text-white" />
            </div>

            <div>
              <h2 class="text-2xl font-bold">You're All Set!</h2>
              <p class="text-[var(--text-secondary)] mt-2">
                {#if connectedPlatforms.length > 0}
                  You connected {connectedPlatforms.length} platform{connectedPlatforms.length !==
                  1
                    ? "s"
                    : ""}. Now you can publish content everywhere!
                {:else}
                  You can connect platforms anytime from the Social Publish
                  page.
                {/if}
              </p>
            </div>

            <!-- Connected Platforms -->
            {#if connectedPlatforms.length > 0}
              <div class="flex flex-wrap justify-center gap-2">
                {#each connectedPlatforms as p}
                  {@const platform = platforms[p]}
                  <div
                    class="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/20 rounded-lg"
                  >
                    <svelte:component
                      this={platform.icon}
                      class="w-4 h-4"
                      style="color: {platform.color}"
                    />
                    <span class="text-sm">{platform.name}</span>
                    <Check class="w-4 h-4 text-green-500" />
                  </div>
                {/each}
              </div>
            {/if}

            <button class="btn-primary w-full py-4" on:click={finish}>
              <Sparkles class="w-5 h-5" />
              Start Publishing!
            </button>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .btn-primary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background: linear-gradient(135deg, #8b5cf6, #ec4899);
    color: white;
    border-radius: 0.75rem;
    font-weight: 500;
    transition: all 0.2s;
  }

  .btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-ghost {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: 0.75rem;
    transition: all 0.2s;
  }

  .btn-ghost:hover {
    background: var(--bg-hover);
  }
</style>
