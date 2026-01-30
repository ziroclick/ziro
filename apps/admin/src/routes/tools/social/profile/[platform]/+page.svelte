<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import { 
    Twitter, 
    Instagram, 
    Facebook, 
    Linkedin,
    Youtube,
    Globe,
    MessageCircle,
    Video,
    Image as ImageIcon,
    ArrowLeft,
    Heart,
    MessageSquare,
    Share2,
    Eye,
    ExternalLink,
    Loader2,
    RefreshCw,
    Calendar,
    Users,
    UserPlus
  } from 'lucide-svelte';
  import { PLATFORM_SPECS } from '$lib/stores';
  import type { Platform } from '$lib/stores';
  
  // Get platform from URL
  $: platform = $page.params.platform as Platform;
  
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
    pinterest: ImageIcon
  };
  
  // State
  let loading = true;
  let error = '';
  let profile: {
    username: string;
    displayName: string;
    avatar: string | null;
    bio: string | null;
    followers: number;
    following: number;
    postsCount: number;
  } | null = null;
  let posts: Array<{
    id: string;
    content: string;
    platformUrl: string | null;
    publishedAt: string;
    status: string;
    metrics: { likes: number; shares: number; comments: number };
  }> = [];
  let syncing = false;
  
  // Fetch profile data
  async function fetchProfile() {
    loading = true;
    error = '';
    
    try {
      const response = await fetch(`/api/social/history/profile/${platform}`);
      const data = await response.json();
      
      if (data.success) {
        profile = data.data.profile;
        posts = data.data.posts;
      } else {
        error = data.error || 'Failed to load profile';
      }
    } catch {
      error = 'Network error';
    } finally {
      loading = false;
    }
  }
  
  async function syncMetrics(postId: string) {
    syncing = true;
    try {
      const response = await fetch(`/api/social/history/${postId}/sync-metrics`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        // Refresh to get updated metrics
        await fetchProfile();
      }
    } catch {
      // Ignore errors
    } finally {
      syncing = false;
    }
  }
  
  function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours === 0) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        return `${diffMins}m`;
      }
      return `${diffHours}h`;
    }
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('es', { month: 'short', day: 'numeric' });
  }
  
  function formatNumber(n: number): string {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  }
  
  onMount(fetchProfile);
  $: if (platform) fetchProfile();
  
  // Get platform spec
  $: spec = PLATFORM_SPECS[platform] || { name: platform, color: '#000' };
</script>

<svelte:head>
  <title>{spec?.name || platform} Profile | ZIRO Admin</title>
</svelte:head>

<div class="max-w-2xl mx-auto">
  <!-- Back Button -->
  <a 
    href="/tools/social"
    class="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
  >
    <ArrowLeft class="w-4 h-4" />
    Back to Social Publish
  </a>
  
  {#if loading}
    <div class="card p-12 text-center">
      <Loader2 class="w-8 h-8 animate-spin mx-auto text-[var(--text-tertiary)]" />
      <p class="mt-4 text-[var(--text-secondary)]">Loading profile...</p>
    </div>
  {:else if error}
    <div class="card p-8 text-center">
      <div class="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
        <svelte:component this={platformIcons[platform] || Globe} class="w-8 h-8 text-red-500" />
      </div>
      <h2 class="text-lg font-semibold text-[var(--text-primary)] mb-2">{error}</h2>
      {#if error.includes('not connected')}
        <p class="text-sm text-[var(--text-secondary)] mb-4">Connect your {spec?.name} account to view your profile</p>
        <a href="/tools/social" class="btn-primary inline-flex">Connect Account</a>
      {/if}
    </div>
  {:else if profile}
    <!-- Profile Header (Like a real social profile) -->
    <div class="card overflow-hidden mb-6">
      <!-- Banner -->
      <div 
        class="h-32 bg-gradient-to-r" 
        style="background: linear-gradient(135deg, {spec?.color}40 0%, {spec?.color}20 100%)"
      ></div>
      
      <!-- Profile Info -->
      <div class="px-6 pb-6 relative">
        <!-- Avatar -->
        <div 
          class="absolute -top-12 left-6 w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-3xl font-bold border-4 border-[var(--bg-card)]"
        >
          {#if profile.avatar}
            <img src={profile.avatar} alt="" class="w-full h-full rounded-full object-cover" />
          {:else}
            {profile.displayName?.[0] || '?'}
          {/if}
        </div>
        
        <!-- Platform badge -->
        <div class="flex justify-end pt-3">
          <div 
            class="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
            style="background: {spec?.color}15; color: {spec?.color}"
          >
            <svelte:component this={platformIcons[platform] || Globe} class="w-4 h-4" />
            {spec?.name}
          </div>
        </div>
        
        <!-- Name & Username -->
        <div class="mt-8">
          <h1 class="text-xl font-bold text-[var(--text-primary)]">{profile.displayName}</h1>
          <p class="text-[var(--text-secondary)]">{profile.username}</p>
          {#if profile.bio}
            <p class="mt-3 text-[var(--text-primary)]">{profile.bio}</p>
          {/if}
        </div>
        
        <!-- Stats -->
        <div class="flex gap-6 mt-4 pt-4 border-t border-[var(--border-default)]">
          <div class="text-center">
            <p class="text-lg font-bold text-[var(--text-primary)]">{formatNumber(profile.postsCount)}</p>
            <p class="text-xs text-[var(--text-tertiary)]">Posts</p>
          </div>
          <div class="text-center">
            <p class="text-lg font-bold text-[var(--text-primary)]">{formatNumber(profile.followers)}</p>
            <p class="text-xs text-[var(--text-tertiary)]">Followers</p>
          </div>
          <div class="text-center">
            <p class="text-lg font-bold text-[var(--text-primary)]">{formatNumber(profile.following)}</p>
            <p class="text-xs text-[var(--text-tertiary)]">Following</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Posts Timeline -->
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">Posts</h2>
        <button 
          class="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] flex items-center gap-1"
          on:click={fetchProfile}
        >
          <RefreshCw class="w-3 h-3" />
          Refresh
        </button>
      </div>
      
      {#if posts.length === 0}
        <div class="card p-8 text-center">
          <Calendar class="w-8 h-8 text-[var(--text-tertiary)] mx-auto mb-3" />
          <p class="text-[var(--text-secondary)]">No posts yet</p>
          <p class="text-sm text-[var(--text-tertiary)]">Posts you publish will appear here</p>
        </div>
      {:else}
        {#each posts as post}
          <div class="card p-5">
            <!-- Post Header -->
            <div class="flex items-start gap-3">
              <div 
                class="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold shrink-0"
              >
                {profile.displayName?.[0] || '?'}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-[var(--text-primary)]">{profile.displayName}</span>
                  <span class="text-[var(--text-tertiary)]">{profile.username}</span>
                  <span class="text-[var(--text-tertiary)]">·</span>
                  <span class="text-[var(--text-tertiary)]">{formatDate(post.publishedAt)}</span>
                </div>
                
                <!-- Post Content -->
                <p class="mt-2 text-[var(--text-primary)] whitespace-pre-wrap">{post.content}</p>
                
                <!-- Metrics -->
                <div class="flex items-center gap-6 mt-4 text-[var(--text-tertiary)]">
                  <button class="flex items-center gap-1.5 hover:text-red-500 transition-colors">
                    <Heart class="w-4 h-4" />
                    <span class="text-sm">{formatNumber(post.metrics.likes)}</span>
                  </button>
                  <button class="flex items-center gap-1.5 hover:text-blue-500 transition-colors">
                    <MessageSquare class="w-4 h-4" />
                    <span class="text-sm">{formatNumber(post.metrics.comments)}</span>
                  </button>
                  <button class="flex items-center gap-1.5 hover:text-green-500 transition-colors">
                    <Share2 class="w-4 h-4" />
                    <span class="text-sm">{formatNumber(post.metrics.shares)}</span>
                  </button>
                  {#if post.platformUrl}
                    <a 
                      href={post.platformUrl} 
                      target="_blank" 
                      class="flex items-center gap-1.5 hover:text-violet-500 transition-colors ml-auto"
                    >
                      <ExternalLink class="w-4 h-4" />
                      <span class="text-sm">View</span>
                    </a>
                  {/if}
                </div>
              </div>
            </div>
          </div>
        {/each}
      {/if}
    </div>
  {/if}
</div>

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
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
  .btn-primary:hover {
    opacity: 0.9;
  }
</style>
