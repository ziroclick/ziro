<script lang="ts">
  import { onMount } from "svelte";
  import {
    Search,
    Filter,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Trash2,
    Reply,
    MoreHorizontal,
    MessageSquare,
    Clock,
    Loader2,
  } from "lucide-svelte";
  import ThreadView from "$lib/components/comments/ThreadView.svelte";
  import { commentsStore, commentCounts } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";

  let selectedStatus = "all";
  let searchQuery = "";
  let selectedComments: string[] = [];
  let activeThreadId: string | null = null;

  onMount(() => {
    commentsStore.fetch();
  });

  const statusStyles: Record<
    string,
    { class: string; icon: typeof CheckCircle2 }
  > = {
    approved: { class: "badge-success", icon: CheckCircle2 },
    pending: { class: "badge-warning", icon: Clock },
    spam: { class: "badge-error", icon: AlertCircle },
  };

  function handleStatusFilter(status: string) {
    selectedStatus = status;
    commentsStore.setFilters({ status: status === "all" ? undefined : status });
  }

  function handleSearch() {
    commentsStore.search(searchQuery);
  }

  async function handleApprove(id: string) {
    const success = await commentsStore.approve(id);
    if (success) toastStore.success("Comment approved");
  }

  async function handleSpam(id: string) {
    const success = await commentsStore.markSpam(id);
    if (success) toastStore.success("Marked as spam");
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this comment?")) {
      const success = await commentsStore.delete(id);
      if (success) {
        toastStore.success("Comment deleted");
        selectedComments = selectedComments.filter((c) => c !== id);
      }
    }
  }

  async function handleBulkApprove() {
    if (selectedComments.length === 0) return;
    const success = await commentsStore.bulkApprove(selectedComments);
    if (success) {
      toastStore.success(`${selectedComments.length} comments approved`);
      selectedComments = [];
    }
  }

  async function handleBulkDelete() {
    if (selectedComments.length === 0) return;
    if (confirm(`Delete ${selectedComments.length} comments?`)) {
      const success = await commentsStore.bulkDelete(selectedComments);
      if (success) {
        toastStore.success(`${selectedComments.length} comments deleted`);
        selectedComments = [];
      }
    }
  }

  $: filteredComments = $commentsStore.items;
  $: statusFilters = [
    { label: "All", value: "all", count: $commentCounts.all },
    { label: "Pending", value: "pending", count: $commentCounts.pending },
    { label: "Approved", value: "approved", count: $commentCounts.approved },
    { label: "Spam", value: "spam", count: $commentCounts.spam },
  ];
</script>

<svelte:head>
  <title>Comments | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Comments</h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Moderate and manage comments
      </p>
    </div>
  </div>

  <!-- Filters -->
  <div class="glass-card p-4">
    <div
      class="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <!-- Status Tabs -->
      <div class="flex items-center gap-1 p-1 bg-[var(--bg-base)] rounded-lg">
        {#each statusFilters as filter}
          <button
            class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors
              {selectedStatus === filter.value
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
            on:click={() => handleStatusFilter(filter.value)}
          >
            {filter.label}
            <span class="ml-1 text-[var(--text-tertiary)]">{filter.count}</span>
          </button>
        {/each}
      </div>

      <!-- Search -->
      <div class="relative">
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
        />
        <input
          type="text"
          placeholder="Search comments..."
          class="input pl-9 w-64"
          bind:value={searchQuery}
          on:input={handleSearch}
        />
      </div>
    </div>
  </div>

  <!-- Comments List -->
  <div class="space-y-4">
    {#each filteredComments as comment}
      <div class="glass-card p-4 hover:shadow-lg transition-shadow">
        <div class="flex gap-4">
          <!-- Avatar -->
          <div
            class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-medium flex-shrink-0"
          >
            {(comment.authorName || "A").charAt(0).toUpperCase()}
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-4">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-medium"
                    >{comment.authorName || "Anonymous"}</span
                  >
                  <span class={statusStyles[comment.status]?.class || "badge"}>
                    {comment.status}
                  </span>
                </div>
                <div class="text-sm text-[var(--text-secondary)]">
                  on <a
                    href={`/posts/${comment.postId}`}
                    class="text-[var(--accent-primary)] hover:underline"
                    >{comment.post?.title || "Post"}</a
                  >
                  <span class="mx-2">•</span>
                  {new Date(comment.createdAt).toLocaleDateString()}
                </div>
              </div>

              <!-- Actions -->
              <div class="flex items-center gap-1">
                {#if comment.status === "pending"}
                  <button
                    class="btn-icon btn-ghost p-1.5 text-green-500"
                    title="Approve"
                    on:click={() => handleApprove(comment.id)}
                  >
                    <CheckCircle2 class="w-4 h-4" />
                  </button>
                  <button
                    class="btn-icon btn-ghost p-1.5 text-orange-500"
                    title="Spam"
                    on:click={() => handleSpam(comment.id)}
                  >
                    <AlertCircle class="w-4 h-4" />
                  </button>
                {/if}
                <button
                  class="btn-icon btn-ghost p-1.5 text-red-500"
                  title="Delete"
                  on:click={() => handleDelete(comment.id)}
                >
                  <Trash2 class="w-4 h-4" />
                </button>
                <button
                  class="btn-icon btn-ghost p-1.5"
                  title="Reply"
                  on:click={() => (activeThreadId = comment.id)}
                >
                  <Reply class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Comment Text -->
            <p class="mt-2 text-[var(--text-primary)]">{comment.content}</p>

            <!-- Email -->
            <div class="mt-2 text-xs text-[var(--text-tertiary)]">
              {comment.authorEmail || ""}
            </div>
          </div>
        </div>
      </div>
    {/each}

    {#if filteredComments.length === 0}
      <div class="glass-card p-12 text-center">
        <MessageSquare
          class="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4"
        />
        <h3 class="font-medium">No comments found</h3>
        <p class="text-sm text-[var(--text-secondary)] mt-1">
          {selectedStatus === "all"
            ? "No comments yet"
            : `No ${selectedStatus} comments`}
        </p>
      </div>
    {/if}
  </div>

  {#if activeThreadId}
    <ThreadView
      commentId={activeThreadId}
      onClose={() => (activeThreadId = null)}
    />
  {/if}
</div>
