<script lang="ts">
  import { onMount } from "svelte";
  import {
    History,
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
    ExternalLink,
    Loader2,
    Trash2,
    Filter,
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    Edit3,
  } from "lucide-svelte";
  import { PLATFORM_SPECS } from "$lib/stores";
  import type { Platform } from "$lib/stores";

  // Helper to safely access PLATFORM_SPECS with string key
  function getPlatformSpec(key: string) {
    return (PLATFORM_SPECS as Record<string, { name: string; color: string }>)[
      key
    ];
  }

  import PostManageModal from "$lib/components/social/PostManageModal.svelte";

  // Modal state
  let showManageModal = false;
  let selectedPost: (typeof posts)[0] | null = null;

  function openManageModal(post: (typeof posts)[0]) {
    selectedPost = post;
    showManageModal = true;
  }

  function handlePostSaved() {
    fetchHistory();
  }

  function handlePostDeleted() {
    if (selectedPost) {
      posts = posts.filter((p) => p.id !== selectedPost?.id);
    }
  }

  function handleModalClose() {
    showManageModal = false;
    selectedPost = null;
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
  let posts: Array<{
    id: string;
    original_content: string;
    link: string | null;
    published_at: string;
    status: string;
    platforms: Array<{
      id: string;
      platform: string;
      status: string;
      platform_post_url: string | null;
      published_at: string | null;
    }>;
    media_count: number;
  }> = [];
  let pagination = { page: 1, limit: 20, total: 0, totalPages: 0 };
  let filterPlatform: string = "";
  let filterStatus: string = "";

  async function fetchHistory() {
    loading = true;

    let url = `/api/social/history?page=${pagination.page}&limit=${pagination.limit}`;
    if (filterPlatform) url += `&platform=${filterPlatform}`;
    if (filterStatus) url += `&status=${filterStatus}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        posts = data.data.posts;
        pagination = data.data.pagination;
      }
    } catch {
      // Handle error
    } finally {
      loading = false;
    }
  }

  async function deletePost(id: string) {
    if (!confirm("Are you sure you want to delete this post from history?"))
      return;

    try {
      const response = await fetch(`/api/social/history/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        posts = posts.filter((p) => p.id !== id);
      }
    } catch {
      // Handle error
    }
  }

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("es", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case "published":
        return CheckCircle;
      case "failed":
        return XCircle;
      case "scheduled":
        return Clock;
      default:
        return Clock;
    }
  }

  function getStatusColor(status: string): string {
    switch (status) {
      case "published":
        return "text-green-500";
      case "failed":
        return "text-red-500";
      case "scheduled":
        return "text-amber-500";
      default:
        return "text-gray-500";
    }
  }

  onMount(fetchHistory);
</script>

<svelte:head>
  <title>Post History | ZIRO Admin</title>
</svelte:head>

<div class="max-w-4xl mx-auto">
  <!-- Header -->
  <div class="flex items-center justify-between mb-8">
    <div class="flex items-center gap-4">
      <a
        href="/tools/social"
        class="p-2 rounded-lg hover:bg-[var(--bg-surface)] transition-colors"
      >
        <ArrowLeft class="w-5 h-5 text-[var(--text-tertiary)]" />
      </a>
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center"
        >
          <History class="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 class="text-xl font-bold text-[var(--text-primary)]">
            Post History
          </h1>
          <p class="text-sm text-[var(--text-secondary)]">
            {pagination.total} posts published
          </p>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex items-center gap-2">
      <select
        bind:value={filterPlatform}
        on:change={fetchHistory}
        class="input text-sm py-1.5"
      >
        <option value="">All platforms</option>
        {#each Object.entries(PLATFORM_SPECS) as [id, spec]}
          <option value={id}>{spec.name}</option>
        {/each}
      </select>
      <select
        bind:value={filterStatus}
        on:change={fetchHistory}
        class="input text-sm py-1.5"
      >
        <option value="">All status</option>
        <option value="published">Published</option>
        <option value="scheduled">Scheduled</option>
        <option value="failed">Failed</option>
      </select>
    </div>
  </div>

  <!-- Posts List -->
  {#if loading}
    <div class="card p-12 text-center">
      <Loader2
        class="w-8 h-8 animate-spin mx-auto text-[var(--text-tertiary)]"
      />
    </div>
  {:else if posts.length === 0}
    <div class="card p-12 text-center">
      <Calendar class="w-12 h-12 text-[var(--text-tertiary)] mx-auto mb-4" />
      <h2 class="text-lg font-semibold text-[var(--text-primary)] mb-2">
        No posts yet
      </h2>
      <p class="text-[var(--text-secondary)]">
        Posts you publish will appear here
      </p>
      <a href="/tools/social" class="btn-primary inline-flex mt-4"
        >Create Post</a
      >
    </div>
  {:else}
    <div class="space-y-4">
      {#each posts as post}
        <div class="card p-5">
          <div class="flex gap-4">
            <!-- Content -->
            <div class="flex-1 min-w-0">
              <p class="text-[var(--text-primary)] line-clamp-2">
                {post.original_content}
              </p>

              <!-- Platforms -->
              <div class="flex flex-wrap gap-2 mt-3">
                {#each post.platforms as platform}
                  {@const spec = getPlatformSpec(platform.platform)}
                  <div
                    class="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs"
                    style="background: {spec?.color ||
                      '#666'}15; color: {spec?.color || '#666'}"
                  >
                    <svelte:component
                      this={platformIcons[platform.platform] || Globe}
                      class="w-3 h-3"
                    />
                    <span>{spec?.name || platform.platform}</span>
                    <svelte:component
                      this={getStatusIcon(platform.status)}
                      class="w-3 h-3 {getStatusColor(platform.status)}"
                    />
                  </div>
                {/each}
              </div>

              <!-- Meta -->
              <div
                class="flex items-center gap-4 mt-3 text-xs text-[var(--text-tertiary)]"
              >
                <span class="flex items-center gap-1">
                  <Calendar class="w-3 h-3" />
                  {formatDate(post.published_at)}
                </span>
                {#if post.media_count > 0}
                  <span class="flex items-center gap-1">
                    <ImageIcon class="w-3 h-3" />
                    {post.media_count} media
                  </span>
                {/if}
                {#if post.link}
                  <a
                    href={post.link}
                    target="_blank"
                    class="flex items-center gap-1 hover:text-violet-500"
                  >
                    <ExternalLink class="w-3 h-3" />
                    Link
                  </a>
                {/if}
              </div>
            </div>

            <!-- Actions -->
            <div class="flex flex-col gap-2">
              <button
                class="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-violet-500 hover:bg-violet-500/10 transition-colors"
                on:click={() => openManageModal(post)}
                title="Edit / Manage post"
              >
                <Edit3 class="w-4 h-4" />
              </button>
              <button
                class="p-2 rounded-lg text-[var(--text-tertiary)] hover:text-red-500 hover:bg-red-500/10 transition-colors"
                on:click={() => deletePost(post.id)}
                title="Delete from history"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      {/each}
    </div>

    <!-- Pagination -->
    {#if pagination.totalPages > 1}
      <div class="flex items-center justify-center gap-2 mt-6">
        <button
          class="btn-ghost text-sm"
          disabled={pagination.page <= 1}
          on:click={() => {
            pagination.page--;
            fetchHistory();
          }}
        >
          Previous
        </button>
        <span class="text-sm text-[var(--text-tertiary)]">
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button
          class="btn-ghost text-sm"
          disabled={pagination.page >= pagination.totalPages}
          on:click={() => {
            pagination.page++;
            fetchHistory();
          }}
        >
          Next
        </button>
      </div>
    {/if}
  {/if}
</div>

<!-- Manage Modal -->
{#if selectedPost}
  <PostManageModal
    bind:show={showManageModal}
    post={selectedPost}
    on:close={handleModalClose}
    on:saved={handlePostSaved}
    on:deleted={handlePostDeleted}
  />
{/if}

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .input {
    padding: 0.5rem 0.75rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: 0.5rem;
    color: var(--text-primary);
    font-size: 0.875rem;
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
  }

  .btn-ghost {
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
    background: var(--bg-surface);
  }
  .btn-ghost:hover:not(:disabled) {
    background: var(--bg-hover);
  }
  .btn-ghost:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
