<script lang="ts">
  import { onMount } from "svelte";
  import {
    FileText,
    Plus,
    Search,
    Edit,
    Trash2,
    Eye,
    Calendar,
    Tag,
    Filter,
  } from "lucide-svelte";
  import { postsStore } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
  import { goto } from "$app/navigation";

  let searchQuery = "";
  let statusFilter: string = "all";

  onMount(() => {
    postsStore.fetch();
  });

  function handleSearch() {
    postsStore.search(searchQuery);
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this post?")) {
      const success = await postsStore.delete(id);
      if (success) {
        toastStore.success("Post deleted");
      }
    }
  }

  function handleEdit(id: string) {
    goto(`/posts/${id}`);
  }

  $: filteredPosts = $postsStore.items;
</script>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold flex items-center gap-2">
        <FileText class="w-6 h-6" />
        Posts
      </h1>
      <p class="text-[var(--text-secondary)] mt-1">Manage your blog content</p>
    </div>
    <LiquidButton variant="primary" on:click={() => goto("/posts/new")}>
      <Plus class="w-4 h-4 mr-2" />
      New Post
    </LiquidButton>
  </div>

  <!-- Filters -->
  <GlassCard className="p-4">
    <div class="flex items-center gap-4">
      <div class="relative flex-1 max-w-md">
        <GlossInput
          placeholder="Search posts..."
          className="w-full"
          bind:value={searchQuery}
          on:input={handleSearch}
        >
          <Search slot="icon" class="w-4 h-4 text-[var(--text-tertiary)]" />
        </GlossInput>
      </div>
    </div>
  </GlassCard>

  <!-- Posts Grid -->
  {#if $postsStore.isLoading}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {#each Array(6) as _}
        <GlassCard className="p-4 h-48 animate-pulse">
          <div class="h-6 bg-[var(--bg-surface)] rounded w-3/4 mb-4"></div>
          <div class="h-4 bg-[var(--bg-surface)] rounded w-full mb-2"></div>
          <div class="h-4 bg-[var(--bg-surface)] rounded w-2/3 mb-4"></div>
          <div class="mt-auto flex justify-between items-center pt-8">
            <div class="h-6 bg-[var(--bg-surface)] rounded w-16"></div>
            <div class="flex gap-2">
              <div class="h-8 w-8 bg-[var(--bg-surface)] rounded-lg"></div>
              <div class="h-8 w-8 bg-[var(--bg-surface)] rounded-lg"></div>
            </div>
          </div>
        </GlassCard>
      {/each}
    </div>
  {:else if filteredPosts.length === 0}
    <GlassCard className="p-12 text-center">
      <FileText class="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
      <h3 class="text-lg font-medium mb-2">No posts found</h3>
      <LiquidButton variant="primary" on:click={() => goto("/posts/new")}>
        <Plus class="w-4 h-4 mr-2" />
        Create your first post
      </LiquidButton>
    </GlassCard>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {#each filteredPosts as post, i}
        <div
          class="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-backwards"
          style="animation-delay: {i * 100}ms"
        >
          <GlassCard
            className="p-4 hover:border-violet-500/30 transition-colors group h-full"
          >
            <div class="flex flex-col h-full">
              <h3 class="font-medium text-lg mb-2 line-clamp-2">
                {post.title}
              </h3>
              <p class="text-sm text-[var(--text-secondary)] mb-4 line-clamp-3">
                {post.excerpt || "No excerpt"}
              </p>

              <div
                class="mt-auto flex items-center justify-between pt-4 border-t border-[var(--border-default)]"
              >
                <span
                  class="text-xs px-2 py-1 rounded-full bg-[var(--bg-surface)]"
                >
                  {post.status}
                </span>
                <div class="flex gap-1">
                  <LiquidButton
                    variant="ghost"
                    size="icon"
                    on:click={(e) => {
                      e.stopPropagation();
                      handleEdit(post.id);
                    }}
                  >
                    <Edit class="w-4 h-4" />
                  </LiquidButton>
                  <LiquidButton
                    variant="ghost"
                    size="icon"
                    className="text-red-500"
                    on:click={(e) => {
                      e.stopPropagation();
                      handleDelete(post.id);
                    }}
                  >
                    <Trash2 class="w-4 h-4" />
                  </LiquidButton>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      {/each}
    </div>
  {/if}
</div>
