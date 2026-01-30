<script lang="ts">
  import { onMount } from "svelte";
  import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    Heart,
    Share2,
    MessageSquare,
    Eye,
    MousePointer,
    ArrowLeft,
    Loader2,
    Twitter,
    Instagram,
    Facebook,
    Linkedin,
    Youtube,
    Globe,
    MessageCircle,
    Video,
    Image as ImageIcon,
  } from "lucide-svelte";
  import { PLATFORM_SPECS } from "$lib/stores";
  import type { Platform } from "$lib/stores";

  // Helper to safely access PLATFORM_SPECS with string key
  function getPlatformSpec(key: string) {
    return (PLATFORM_SPECS as Record<string, { name: string; color: string }>)[
      key
    ];
  }

  // Platform icons
  const platformIcons: Record<string, typeof Twitter> = {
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

  // State
  let loading = true;
  let data: {
    postsByPlatform: Array<{ platform: string; count: number }>;
    totalEngagement: {
      likes: number;
      shares: number;
      comments: number;
      views: number;
      clicks: number;
    };
    postsThisWeek: number;
    postsLastWeek: number;
    weekOverWeekChange: number;
    topPosts: Array<{
      id: string;
      content: string;
      platform: string;
      engagement: number;
    }>;
  } | null = null;

  async function fetchAnalytics() {
    loading = true;
    try {
      const response = await fetch("/api/social/history/analytics/overview");
      const result = await response.json();
      if (result.success) {
        data = result.data;
      }
    } catch {
      // Handle error
    } finally {
      loading = false;
    }
  }

  function formatNumber(n: number): string {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return n.toString();
  }

  onMount(fetchAnalytics);
</script>

<svelte:head>
  <title>Social Analytics | ZIRO Admin</title>
</svelte:head>

<div class="max-w-6xl mx-auto">
  <!-- Header -->
  <div class="flex items-center gap-4 mb-8">
    <a
      href="/tools/social"
      class="p-2 rounded-lg hover:bg-[var(--bg-surface)] transition-colors"
    >
      <ArrowLeft class="w-5 h-5 text-[var(--text-tertiary)]" />
    </a>
    <div class="flex items-center gap-3">
      <div
        class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center"
      >
        <BarChart3 class="w-5 h-5 text-white" />
      </div>
      <div>
        <h1 class="text-xl font-bold text-[var(--text-primary)]">
          Social Analytics
        </h1>
        <p class="text-sm text-[var(--text-secondary)]">
          Track your performance across platforms
        </p>
      </div>
    </div>
  </div>

  {#if loading}
    <div class="card p-12 text-center">
      <Loader2
        class="w-8 h-8 animate-spin mx-auto text-[var(--text-tertiary)]"
      />
    </div>
  {:else if data}
    <!-- Stats Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <!-- Posts This Week -->
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm text-[var(--text-tertiary)]"
            >Posts This Week</span
          >
          {#if data.weekOverWeekChange > 0}
            <span class="flex items-center gap-1 text-xs text-green-500">
              <TrendingUp class="w-3 h-3" />
              +{data.weekOverWeekChange}%
            </span>
          {:else if data.weekOverWeekChange < 0}
            <span class="flex items-center gap-1 text-xs text-red-500">
              <TrendingDown class="w-3 h-3" />
              {data.weekOverWeekChange}%
            </span>
          {/if}
        </div>
        <p class="text-3xl font-bold text-[var(--text-primary)]">
          {data.postsThisWeek}
        </p>
      </div>

      <!-- Total Likes -->
      <div class="card p-5">
        <div class="flex items-center gap-2 mb-3">
          <Heart class="w-4 h-4 text-red-500" />
          <span class="text-sm text-[var(--text-tertiary)]">Total Likes</span>
        </div>
        <p class="text-3xl font-bold text-[var(--text-primary)]">
          {formatNumber(data.totalEngagement.likes)}
        </p>
      </div>

      <!-- Total Shares -->
      <div class="card p-5">
        <div class="flex items-center gap-2 mb-3">
          <Share2 class="w-4 h-4 text-green-500" />
          <span class="text-sm text-[var(--text-tertiary)]">Total Shares</span>
        </div>
        <p class="text-3xl font-bold text-[var(--text-primary)]">
          {formatNumber(data.totalEngagement.shares)}
        </p>
      </div>

      <!-- Total Comments -->
      <div class="card p-5">
        <div class="flex items-center gap-2 mb-3">
          <MessageSquare class="w-4 h-4 text-blue-500" />
          <span class="text-sm text-[var(--text-tertiary)]">Total Comments</span
          >
        </div>
        <p class="text-3xl font-bold text-[var(--text-primary)]">
          {formatNumber(data.totalEngagement.comments)}
        </p>
      </div>
    </div>

    <div class="grid lg:grid-cols-2 gap-6">
      <!-- Posts by Platform -->
      <div class="card p-6">
        <h2 class="font-semibold text-[var(--text-primary)] mb-4">
          Posts by Platform
        </h2>

        {#if data.postsByPlatform.length === 0}
          <p class="text-[var(--text-tertiary)] text-center py-8">
            No posts yet
          </p>
        {:else}
          <div class="space-y-3">
            {#each data.postsByPlatform as item}
              {@const spec = getPlatformSpec(item.platform)}
              {@const maxCount = Math.max(
                ...data.postsByPlatform.map((p) => p.count),
              )}
              <div class="flex items-center gap-3">
                <div
                  class="w-8 h-8 rounded-lg flex items-center justify-center"
                  style="background: {spec?.color || '#666'}15"
                >
                  <svelte:component
                    this={platformIcons[item.platform] || Globe}
                    class="w-4 h-4"
                    style="color: {spec?.color || '#666'}"
                  />
                </div>
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-sm font-medium text-[var(--text-primary)]"
                      >{spec?.name || item.platform}</span
                    >
                    <span class="text-sm text-[var(--text-tertiary)]"
                      >{item.count} posts</span
                    >
                  </div>
                  <div
                    class="h-2 bg-[var(--bg-surface)] rounded-full overflow-hidden"
                  >
                    <div
                      class="h-full rounded-full transition-all"
                      style="width: {(item.count / maxCount) *
                        100}%; background: {spec?.color || '#666'}"
                    ></div>
                  </div>
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Top Performing Posts -->
      <div class="card p-6">
        <h2 class="font-semibold text-[var(--text-primary)] mb-4">
          Top Performing Posts
        </h2>

        {#if data.topPosts.length === 0}
          <p class="text-[var(--text-tertiary)] text-center py-8">
            No posts yet
          </p>
        {:else}
          <div class="space-y-3">
            {#each data.topPosts as post, i}
              {@const spec = getPlatformSpec(post.platform)}
              <a
                href="/tools/social/history"
                class="flex items-start gap-3 p-3 rounded-lg hover:bg-[var(--bg-surface)] transition-colors"
              >
                <div
                  class="w-6 h-6 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-500 font-bold text-sm shrink-0"
                >
                  {i + 1}
                </div>
                <div class="flex-1 min-w-0">
                  <p
                    class="text-sm text-[var(--text-primary)] line-clamp-2 mb-1"
                  >
                    {post.content}
                  </p>
                  <div class="flex items-center gap-2">
                    <svelte:component
                      this={platformIcons[post.platform] || Globe}
                      class="w-3 h-3"
                      style="color: {spec?.color || '#666'}"
                    />
                    <span class="text-xs text-[var(--text-tertiary)]"
                      >{post.engagement} engagement</span
                    >
                  </div>
                </div>
              </a>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Detailed Engagement -->
    <div class="card p-6 mt-6">
      <h2 class="font-semibold text-[var(--text-primary)] mb-4">
        Detailed Engagement
      </h2>

      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="text-center p-4 bg-[var(--bg-surface)] rounded-xl">
          <Heart class="w-6 h-6 text-red-500 mx-auto mb-2" />
          <p class="text-2xl font-bold text-[var(--text-primary)]">
            {formatNumber(data.totalEngagement.likes)}
          </p>
          <p class="text-xs text-[var(--text-tertiary)]">Likes</p>
        </div>
        <div class="text-center p-4 bg-[var(--bg-surface)] rounded-xl">
          <Share2 class="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p class="text-2xl font-bold text-[var(--text-primary)]">
            {formatNumber(data.totalEngagement.shares)}
          </p>
          <p class="text-xs text-[var(--text-tertiary)]">Shares</p>
        </div>
        <div class="text-center p-4 bg-[var(--bg-surface)] rounded-xl">
          <MessageSquare class="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p class="text-2xl font-bold text-[var(--text-primary)]">
            {formatNumber(data.totalEngagement.comments)}
          </p>
          <p class="text-xs text-[var(--text-tertiary)]">Comments</p>
        </div>
        <div class="text-center p-4 bg-[var(--bg-surface)] rounded-xl">
          <Eye class="w-6 h-6 text-purple-500 mx-auto mb-2" />
          <p class="text-2xl font-bold text-[var(--text-primary)]">
            {formatNumber(data.totalEngagement.views)}
          </p>
          <p class="text-xs text-[var(--text-tertiary)]">Views</p>
        </div>
        <div class="text-center p-4 bg-[var(--bg-surface)] rounded-xl">
          <MousePointer class="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <p class="text-2xl font-bold text-[var(--text-primary)]">
            {formatNumber(data.totalEngagement.clicks)}
          </p>
          <p class="text-xs text-[var(--text-tertiary)]">Clicks</p>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
