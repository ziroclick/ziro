<script lang="ts">
  import {
    Save,
    Eye,
    Settings,
    ChevronDown,
    Image,
    Calendar,
    Globe,
    Search,
    Plus,
    X,
  } from "lucide-svelte";
  import TipTapEditor from "$lib/components/editor/TipTapEditor.svelte";
  import { postsStore } from "$lib/stores";
  import { goto } from "$app/navigation";
  import { toastStore } from "$lib/stores/toast";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

  let title = "";
  let content = "";
  let contentHtml = "";
  let isSaving = false;
  let status: "draft" | "published" | "scheduled" = "draft";
  let showSidebar = true;
  let selectedCategory = "";
  let tags: string[] = [];
  let newTag = "";
  let featuredImage: string | null = null;
  let publishDate = "";
  let seoTitle = "";
  let seoDescription = "";

  const categories = [
    { id: "1", name: "Tutorial" },
    { id: "2", name: "News" },
    { id: "3", name: "Documentation" },
    { id: "4", name: "Tips & Tricks" },
  ];

  function addTag() {
    if (newTag && !tags.includes(newTag)) {
      tags = [...tags, newTag];
      newTag = "";
    }
  }

  function removeTag(tag: string) {
    tags = tags.filter((t) => t !== tag);
  }

  async function handleSave() {
    if (!title.trim()) {
      toastStore.error("Please enter a title");
      return;
    }

    isSaving = true;

    try {
      const post = await postsStore.create({
        title: title.trim(),
        content: contentHtml || content,
        status,
        categoryId: selectedCategory || undefined,
        // tags will be handled separately
      } as any);

      if (post) {
        toastStore.success("Post saved successfully!");
        goto(`/posts/${post.id}`);
      } else {
        toastStore.error("Failed to save post");
      }
    } catch (error) {
      toastStore.error("An error occurred while saving");
      console.error(error);
    } finally {
      isSaving = false;
    }
  }
</script>

<svelte:head>
  <title>New Post | ZIRO Admin</title>
</svelte:head>

<div class="h-full flex flex-col">
  <!-- Header -->
  <div
    class="flex items-center justify-between py-4 px-6 border-b border-[var(--border-default)] bg-[var(--bg-surface)] backdrop-blur-md"
  >
    <div class="flex items-center gap-4">
      <LiquidButton variant="ghost" size="sm" href="/posts">
        ← Back to Posts
      </LiquidButton>
      <div class="h-4 w-px bg-[var(--border-default)]"></div>
      <span class="text-sm text-[var(--text-secondary)]">
        {status === "draft"
          ? "Draft"
          : status === "scheduled"
            ? "Scheduled"
            : "Published"}
      </span>
    </div>
    <div class="flex items-center gap-3">
      <LiquidButton variant="secondary" size="sm">
        <Eye class="w-4 h-4" />
        Preview
      </LiquidButton>
      <LiquidButton
        variant="primary"
        size="sm"
        on:click={handleSave}
        loading={isSaving}
      >
        <Save class="w-4 h-4" />
        {status === "draft" ? "Save Draft" : "Publish"}
      </LiquidButton>
    </div>
  </div>

  <!-- Editor Area -->
  <div class="flex-1 flex overflow-hidden">
    <!-- Main Editor -->
    <div class="flex-1 overflow-y-auto p-8">
      <div class="max-w-3xl mx-auto space-y-6">
        <!-- Title -->
        <input
          type="text"
          placeholder="Post title"
          class="w-full text-4xl font-bold bg-transparent border-none outline-none placeholder:text-[var(--text-tertiary)]"
          bind:value={title}
        />

        <!-- TipTap WYSIWYG Editor -->
        {#await import('$lib/components/editor/TipTapEditor.svelte') then { default: TipTapEditor }}
          <svelte:component
            this={TipTapEditor}
            {content}
            placeholder="Start writing your masterpiece..."
            on:update={(e) => {
              contentHtml = e.detail.html;
              content = e.detail.html;
            }}
          />
        {:catch}
          <div class="glass-card p-4">
            <textarea
              placeholder="Start writing your post..."
              class="w-full min-h-[400px] bg-transparent border-none outline-none resize-none text-lg"
              bind:value={content}
            ></textarea>
          </div>
        {/await}
      </div>
    </div>

    <!-- Sidebar -->
    {#if showSidebar}
      <aside
        class="w-80 border-l border-[var(--border-default)] bg-[var(--bg-surface)] overflow-y-auto"
      >
        <div class="p-4 space-y-6">
          <!-- Publish Settings -->
          <div class="space-y-3">
            <h3 class="font-medium flex items-center gap-2">
              <Settings class="w-4 h-4" />
              Publish
            </h3>
            <div class="space-y-3">
              <div>
                <label
                  for="post-status"
                  class="text-sm text-[var(--text-secondary)] ml-1"
                  >Status</label
                >
                <div class="relative mt-1">
                  <select
                    id="post-status"
                    class="w-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-transparent focus:border-violet-500/50 rounded-xl px-4 py-2.5 outline-none transition-all"
                    bind:value={status}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>
              {#if status === "scheduled"}
                <div>
                  <GlossInput
                    label="Publish Date"
                    type="datetime-local"
                    bind:value={publishDate}
                  />
                </div>
              {/if}
            </div>
          </div>

          <hr class="border-[var(--border-default)]" />

          <!-- Featured Image -->
          <div class="space-y-3">
            <h3 class="font-medium flex items-center gap-2">
              <Image class="w-4 h-4" />
              Featured Image
            </h3>
            {#if featuredImage}
              <div class="relative">
                <img
                  src={featuredImage}
                  alt="Featured"
                  class="w-full rounded-lg shadow-sm"
                />
                <button
                  class="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-black/70 transition-colors"
                  on:click={() => (featuredImage = null)}
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            {:else}
              <button
                class="w-full h-32 border-2 border-dashed border-[var(--border-default)] rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-surface)] transition-all duration-300"
              >
                <Plus class="w-5 h-5 mr-2" />
                Add Image
              </button>
            {/if}
          </div>

          <hr class="border-[var(--border-default)]" />

          <!-- Category -->
          <div class="space-y-3">
            <h3 class="font-medium">Category</h3>
            <div class="relative">
              <select
                class="w-full bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-transparent focus:border-violet-500/50 rounded-xl px-4 py-2.5 outline-none transition-all"
                bind:value={selectedCategory}
              >
                <option value="">Select category</option>
                {#each categories as cat}
                  <option value={cat.id}>{cat.name}</option>
                {/each}
              </select>
            </div>
          </div>

          <hr class="border-[var(--border-default)]" />

          <!-- Tags -->
          <div class="space-y-3">
            <h3 class="font-medium">Tags</h3>
            <div class="flex gap-2">
              <GlossInput
                placeholder="Add tag"
                className="flex-1"
                bind:value={newTag}
                on:keydown={(e) => e.key === "Enter" && addTag()}
              />
              <LiquidButton variant="secondary" size="sm" on:click={addTag}
                >Add</LiquidButton
              >
            </div>
            {#if tags.length > 0}
              <div class="flex flex-wrap gap-2">
                {#each tags as tag}
                  <span
                    class="px-2 py-1 bg-[var(--bg-elevated)] rounded-md text-sm flex items-center gap-1"
                  >
                    {tag}
                    <button
                      on:click={() => removeTag(tag)}
                      class="hover:text-[var(--error)]"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  </span>
                {/each}
              </div>
            {/if}
          </div>

          <hr class="border-[var(--border-default)]" />

          <!-- SEO -->
          <div class="space-y-3">
            <h3 class="font-medium flex items-center gap-2">
              <Search class="w-4 h-4" />
              SEO
            </h3>
            <div class="space-y-3">
              <div>
                <GlossInput
                  label="SEO Title"
                  placeholder={title || "Post title"}
                  bind:value={seoTitle}
                />
                <div class="text-xs text-[var(--text-tertiary)] mt-1 ml-1">
                  {seoTitle.length || title.length}/60
                </div>
              </div>
              <div>
                <label
                  for="post-seo-desc"
                  class="text-sm text-[var(--text-secondary)] ml-1"
                  >Meta Description</label
                >
                <textarea
                  id="post-seo-desc"
                  class="w-full mt-1 h-20 resize-none bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-transparent focus:border-violet-500/50 rounded-xl px-4 py-2.5 outline-none transition-all placeholder:text-[var(--text-tertiary)]"
                  bind:value={seoDescription}
                  placeholder="Brief description for search engines..."
                ></textarea>
                <div class="text-xs text-[var(--text-tertiary)] mt-1 ml-1">
                  {seoDescription.length}/160
                </div>
              </div>
            </div>
          </div>

          <hr class="border-[var(--border-default)]" />

          <!-- Languages -->
          <div class="space-y-3">
            <h3 class="font-medium flex items-center gap-2">
              <Globe class="w-4 h-4" />
              Languages
            </h3>
            <div class="space-y-2">
              <div
                class="flex items-center justify-between p-2 bg-[var(--bg-elevated)] rounded-md"
              >
                <span class="text-sm">🇺🇸 English</span>
                <span class="badge-success text-xs">Current</span>
              </div>
              <button
                class="w-full text-left p-2 text-sm text-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] rounded-md transition-colors"
              >
                + Add translation
              </button>
            </div>
          </div>
        </div>
      </aside>
    {/if}
  </div>
</div>
