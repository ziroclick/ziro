<script lang="ts">
  import { onMount } from "svelte";
  import {
    FileText,
    Eye,
    HardDrive,
    MessageSquare,
    Globe,
    Plus,
    ArrowRight,
    Activity,
    Loader2,
    FileInput,
    Users,
  } from "lucide-svelte";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import { dashboardStore, authStore } from "$lib/stores";
  import { fly, fade } from "svelte/transition";

  // Reactive data from stores
  $: user = $authStore.user;
  $: stats = $dashboardStore.stats;
  $: isLoading = $dashboardStore.isLoading;
  $: recentActivity = stats?.recentActivity || [];

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }

  function timeAgo(date: string) {
    if (!date) return "unknown";
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  }

  onMount(() => {
    // Load all dashboard stats from single API call
    dashboardStore.refresh();
  });
</script>

<div class="space-y-8 animate-in max-w-7xl mx-auto">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-3xl font-bold tracking-tight">
        {getGreeting()}, {user?.name || "Admin"}
      </h1>
      <p class="text-[var(--text-secondary)] mt-1 text-lg">
        Overview of your content and performance.
      </p>
    </div>
    <LiquidButton href="/posts/new" variant="primary">
      <Plus class="w-4 h-4" />
      New Post
    </LiquidButton>
  </div>

  <!-- Stats Grid -->
  <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
    <!-- Posts -->
    <div in:fly={{ y: 20, duration: 400, delay: 0 }}>
      <GlassCard href="/posts" padding="p-5" className="h-full">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-medium text-[var(--text-secondary)]"
            >Total Posts</span
          >
          <FileText class="w-4 h-4 text-[var(--text-tertiary)]" />
        </div>
        <div class="text-3xl font-bold">{stats?.posts?.total || 0}</div>
        <div class="text-xs text-[var(--text-tertiary)] mt-1">
          {stats?.posts?.published || 0} published
        </div>
      </GlassCard>
    </div>

    <!-- Pages -->
    <div in:fly={{ y: 20, duration: 400, delay: 100 }}>
      <GlassCard href="/pages" padding="p-5" className="h-full">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-medium text-[var(--text-secondary)]"
            >Pages</span
          >
          <Globe class="w-4 h-4 text-[var(--text-tertiary)]" />
        </div>
        <div class="text-3xl font-bold">{stats?.pages?.total || 0}</div>
      </GlassCard>
    </div>

    <!-- Comments -->
    <div in:fly={{ y: 20, duration: 400, delay: 200 }}>
      <GlassCard href="/comments" padding="p-5" className="h-full">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-medium text-[var(--text-secondary)]"
            >Comments</span
          >
          <MessageSquare class="w-4 h-4 text-[var(--text-tertiary)]" />
        </div>
        <div class="text-3xl font-bold">{stats?.comments?.total || 0}</div>
        {#if (stats?.comments?.pending || 0) > 0}
          <div class="text-xs text-[var(--warning)] mt-1">
            {stats?.comments?.pending} pending
          </div>
        {/if}
      </GlassCard>
    </div>

    <!-- Views -->
    <div in:fly={{ y: 20, duration: 400, delay: 300 }}>
      <GlassCard padding="p-5" className="h-full">
        <div class="flex items-center justify-between mb-4">
          <span class="text-sm font-medium text-[var(--text-secondary)]"
            >Views Today</span
          >
          <Eye class="w-4 h-4 text-[var(--text-tertiary)]" />
        </div>
        <div class="text-3xl font-bold">
          {(stats?.pageviews?.today || 0).toLocaleString()}
        </div>
        <div class="text-xs text-[var(--text-tertiary)] mt-1">
          {(stats?.pageviews?.week || 0).toLocaleString()} this week
        </div>
      </GlassCard>
    </div>
  </div>

  <!-- Content Grid -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <!-- Recent Activity -->
    <div class="space-y-4" in:fly={{ y: 20, duration: 400, delay: 400 }}>
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold flex items-center gap-2">
          <Activity class="w-4 h-4" />
          Recent Activity
        </h2>
        <a
          href="/posts"
          class="text-sm text-[var(--accent-primary)] hover:underline"
          >View all</a
        >
      </div>

      <div class="glass-card divide-y divide-[var(--border-default)]">
        {#each recentActivity as item}
          <a
            href={`/posts/${item.id}`}
            class="p-4 flex items-center gap-4 hover:bg-[var(--bg-surface)] transition-colors"
          >
            <div
              class="w-8 h-8 rounded-full flex items-center justify-center
              {item.status === 'published'
                ? 'bg-green-500/10 text-green-500'
                : 'bg-amber-500/10 text-amber-500'}
            "
            >
              <FileText class="w-4 h-4" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-medium truncate text-sm">{item.title}</p>
              <p class="text-xs text-[var(--text-secondary)] capitalize">
                {item.type} • {item.status}
              </p>
            </div>
            <span class="text-xs text-[var(--text-tertiary)] whitespace-nowrap"
              >{timeAgo(item.updatedAt)}</span
            >
          </a>
        {:else}
          <div class="p-8 text-center text-[var(--text-tertiary)] text-sm">
            No recent activity
          </div>
        {/each}
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="space-y-4" in:fly={{ y: 20, duration: 400, delay: 500 }}>
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold">Quick Stats</h2>
      </div>

      <div class="glass-card divide-y divide-[var(--border-default)]">
        <!-- Forms -->
        <a
          href="/tools/forms"
          class="p-4 flex items-center justify-between hover:bg-[var(--bg-surface)] transition-colors group"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center"
            >
              <FileInput class="w-4 h-4 text-purple-500" />
            </div>
            <div>
              <p class="font-medium text-sm">Forms</p>
              <p class="text-xs text-[var(--text-tertiary)]">
                {stats?.forms?.submissions || 0} submissions
              </p>
            </div>
          </div>
          <span class="text-xl font-bold">{stats?.forms?.total || 0}</span>
        </a>

        <!-- Media -->
        <a
          href="/media"
          class="p-4 flex items-center justify-between hover:bg-[var(--bg-surface)] transition-colors group"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center"
            >
              <HardDrive class="w-4 h-4 text-blue-500" />
            </div>
            <div>
              <p class="font-medium text-sm">Media Library</p>
              <p class="text-xs text-[var(--text-tertiary)]">
                {stats?.media?.size || "0 B"}
              </p>
            </div>
          </div>
          <span class="text-xl font-bold">{stats?.media?.count || 0}</span>
        </a>

        <!-- Users -->
        <a
          href="/users"
          class="p-4 flex items-center justify-between hover:bg-[var(--bg-surface)] transition-colors group"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center"
            >
              <Users class="w-4 h-4 text-green-500" />
            </div>
            <div>
              <p class="font-medium text-sm">Users</p>
              <p class="text-xs text-[var(--text-tertiary)]">Team members</p>
            </div>
          </div>
          <span class="text-xl font-bold">{stats?.users?.total || 0}</span>
        </a>
      </div>

      <a href="/posts/new" class="btn-primary w-full justify-center">
        <Plus class="w-4 h-4" />
        New Post
      </a>
    </div>
  </div>
</div>
