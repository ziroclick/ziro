<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import {
    Save,
    Eye,
    Settings,
    Image,
    Globe,
    Plus,
    X,
    PanelRight,
    ArrowLeft,
    Sparkles,
    LayoutTemplate,
    MoveUp,
    MoveDown,
    Edit2,
    Trash2,
  } from "lucide-svelte";
  import TipTapEditor from "$lib/components/editor/TipTapEditor.svelte";
  import WidgetPicker from "$lib/components/editor/WidgetPicker.svelte";
  import WidgetPropsEditor from "$lib/components/editor/WidgetPropsEditor.svelte";
  import AIWidgetPicker from "$lib/components/editor/AIWidgetPicker.svelte"; // Valid fallback for AI generation
  import { renderBlock } from "$lib/blocks";
  import { postsStore, pagesStore } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import type { Post } from "@ziro/types";

  let id = "";
  $: id = $page.params.id ?? "";

  let isLoading = true;
  let isSaving = false;
  let pageItem: Post | null = null;

  // Page Data
  let title = "";
  let content = "";
  let contentHtml = "";
  let status: "draft" | "published" | "scheduled" = "draft";
  let featuredImage: string | null = null;
  let publishDate = "";
  let seoTitle = "";
  let seoDescription = "";

  // Editor State
  let isBuilderMode = false;
  let blocks: any[] = [];
  let activeBlockIndex: number | null = null; // Index of block being edited
  let showSidebar = true;
  let sidebarMode: "settings" | "block_editor" = "settings";

  // Pickers
  let isWidgetPickerOpen = false;
  let isAIPickerOpen = false; // For the AI generation flow

  // Widget Registry (for schema lookup)
  let widgetRegistry: any[] = [];
  const API_BASE = import.meta.env.VITE_API_URL || "https://api.ziro.click";

  onMount(async () => {
    if (!id) return;
    loadWidgets();

    try {
      const existing = await postsStore.getById(id);
      if (!existing || (existing as any).type !== "page") {
        toastStore.error("Page not found");
        goto("/pages");
        return;
      }

      pageItem = existing;
      const anyPage = existing as any;

      title = existing.title || "";
      const existingContent = anyPage.content || "";
      content = existingContent;
      contentHtml = existingContent;
      status =
        (anyPage.status as "draft" | "published" | "scheduled") || "draft";
      featuredImage = anyPage.featuredImage || null;
      seoTitle = anyPage.seoTitle || existing.title || "";
      seoDescription = anyPage.seoDescription || "";
      publishDate = anyPage.publishedAt || "";

      // Detect Mode
      try {
        if (existingContent.trim().startsWith("[")) {
          blocks = JSON.parse(existingContent);
          isBuilderMode = true;
        }
      } catch (e) {
        // Not JSON, assume HTML
        isBuilderMode = false;
      }
    } catch (error) {
      console.error(error);
      toastStore.error("Error loading page");
      goto("/pages");
    } finally {
      isLoading = false;
    }
  });

  async function loadWidgets() {
    try {
      // In a real app, use a store or cache
      const res = await fetch(`${API_BASE}/api/widgets`); // Assuming Auth header is handled by interceptor or not needed for public list?
      // Wait, admin needs auth. client.ts handles this usually.
      // For now let's hope the cookie is set or we use the client
      // We'll use fetch but might need credentials if blocked.
      // If blocked, we should use the client helper.
      // But /api/widgets is public anyway (or should be for the picker)
      const data = await res.json();
      if (data.success) {
        widgetRegistry = data.data;
      }
    } catch (e) {
      console.error("Failed to load widgets", e);
    }
  }

  async function handleSave() {
    if (!title.trim()) {
      toastStore.error("Please enter a title");
      return;
    }

    isSaving = true;

    try {
      // If in builder mode, serialize blocks to content
      let finalContent = isBuilderMode
        ? JSON.stringify(blocks)
        : contentHtml || content;

      const updated = await pagesStore.update(id, {
        title: title.trim(),
        content: finalContent,
        status,
        featuredImage,
        seoTitle,
        seoDescription,
        publishedAt: publishDate,
      } as any);

      if (updated) {
        toastStore.success("Page updated successfully!");
      } else {
        toastStore.error("Failed to update page");
      }
    } catch (error) {
      console.error(error);
      toastStore.error("An error occurred while saving");
    } finally {
      isSaving = false;
    }
  }

  // --- Block Operations ---

  function handleAddWidget(event: CustomEvent) {
    // event.detail = { type, props }
    blocks = [...blocks, event.detail];
    isWidgetPickerOpen = false;
    // Automatically select the new block for editing
    editBlock(blocks.length - 1);
  }

  function handleAIWidget(event: CustomEvent) {
    // From AI picker
    blocks = [...blocks, event.detail];
    isAIPickerOpen = false;
    editBlock(blocks.length - 1);
  }

  function deleteBlock(index: number) {
    if (!confirm("Are you sure you want to delete this block?")) return;
    blocks = blocks.filter((_, i) => i !== index);
    if (activeBlockIndex === index) {
      activeBlockIndex = null;
      sidebarMode = "settings";
    } else if (activeBlockIndex !== null && activeBlockIndex > index) {
      activeBlockIndex--;
    }
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= blocks.length) return;

    // Swap
    const temp = blocks[index];
    blocks[index] = blocks[newIndex];
    blocks[newIndex] = temp;

    // Update active selection if moved
    if (activeBlockIndex === index) activeBlockIndex = newIndex;
    else if (activeBlockIndex === newIndex) activeBlockIndex = index;
  }

  function editBlock(index: number) {
    activeBlockIndex = index;
    sidebarMode = "block_editor";
    showSidebar = true;
  }

  function updateBlockProps(e: CustomEvent) {
    if (activeBlockIndex === null) return;
    blocks[activeBlockIndex] = { ...blocks[activeBlockIndex], props: e.detail };
  }

  // Get active block and schema safely
  $: activeBlock = activeBlockIndex !== null ? blocks[activeBlockIndex] : null;

  $: activeBlockSchema = activeBlock
    ? widgetRegistry.find((w) => w.type === activeBlock.type)?.schema
    : null;
</script>

<svelte:head>
  <title>{title ? `${title} | Edit Page` : "Edit Page"} | ZIRO Admin</title>
</svelte:head>

{#if isLoading}
  <div class="h-full flex items-center justify-center">
    <div class="text-[var(--text-secondary)]">Loading page...</div>
  </div>
{:else if !pageItem}
  <div class="h-full flex items-center justify-center">
    <div class="glass-card p-8 text-center">
      <h1 class="text-xl font-semibold mb-2">Page not found</h1>
      <a href="/pages" class="btn-primary">Back to Pages</a>
    </div>
  </div>
{:else}
  <div class="h-full flex flex-col bg-[var(--bg-base)]">
    <!-- Header -->
    <header
      class="h-14 flex items-center justify-between px-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)] backdrop-blur-md z-10 shrink-0"
    >
      <div class="flex items-center gap-4">
        <a href="/pages" class="btn-icon btn-ghost" title="Back">
          <ArrowLeft class="w-5 h-5" />
        </a>
        <div class="flex items-center gap-2">
          {#if title}
            <span class="font-semibold text-gray-700 truncate max-w-[200px]"
              >{title}</span
            >
          {:else}
            <span class="text-gray-400 italic">Untitled Page</span>
          {/if}

          <span
            class="px-2 py-0.5 rounded-full text-xs font-medium
                {status === 'published'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-600'}"
          >
            {status}
          </span>
          {#if isSaving}
            <span class="text-xs text-[var(--text-tertiary)] animate-pulse"
              >Saving...</span
            >
          {/if}
        </div>
      </div>

      <div class="flex items-center gap-2">
        <!-- Mode Toggle -->
        <button
          class="btn-ghost text-sm flex items-center gap-2 px-3"
          on:click={() => {
            if (
              isBuilderMode &&
              blocks.length > 0 &&
              !confirm(
                "Switching to HTML editor will lose your block strcuture. Continue?",
              )
            )
              return;
            isBuilderMode = !isBuilderMode;
            if (isBuilderMode) blocks = [];
          }}
        >
          {#if isBuilderMode}
            <LayoutTemplate class="w-4 h-4 text-purple-600" />
            <span class="text-purple-600 font-medium">Builder Mode</span>
          {:else}
            <Globe class="w-4 h-4" />
            <span>HTML Mode</span>
          {/if}
        </button>

        <div class="w-px h-6 bg-[var(--border-default)] mx-2"></div>

        <button class="btn-ghost text-sm hidden sm:flex" title="Preview">
          <Eye class="w-4 h-4 mr-2" />
          Preview
        </button>
        <button
          class="btn-primary text-sm"
          on:click={handleSave}
          disabled={isSaving}
        >
          <Save class="w-4 h-4 mr-2" />
          Save
        </button>
        <div class="w-px h-6 bg-[var(--border-default)] mx-2"></div>
        <button
          class="btn-icon btn-ghost {showSidebar
            ? 'bg-[var(--bg-elevated)]'
            : ''}"
          on:click={() => (showSidebar = !showSidebar)}
          title="Toggle Settings"
        >
          <PanelRight class="w-5 h-5" />
        </button>
      </div>
    </header>

    <!-- Editor Area -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Main Content -->
      <div
        class="flex-1 overflow-y-auto bg-gray-50/50"
        on:click={() => {
          // Deselect block if clicking background
          activeBlockIndex = null;
          sidebarMode = "settings";
        }}
      >
        <div
          class="max-w-5xl mx-auto py-12 px-8 space-y-8"
          on:click|stopPropagation
        >
          <!-- Title Input -->
          <input
            type="text"
            placeholder="Page Title"
            class="w-full text-4xl md:text-5xl font-bold bg-transparent border-none outline-none placeholder:text-[var(--text-tertiary)]"
            bind:value={title}
          />

          {#if isBuilderMode}
            <!-- BLOCK EDITOR -->
            <div class="space-y-6 pb-20">
              {#if blocks.length === 0}
                <div
                  class="p-12 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-center space-y-4 bg-white/50"
                >
                  <div class="bg-purple-100 p-4 rounded-full text-purple-600">
                    <Sparkles size={32} />
                  </div>
                  <h3 class="text-xl font-bold text-gray-800">
                    Start Building
                  </h3>
                  <p class="text-gray-500 max-w-md">
                    Add generic widgets or ask AI to generate content for you.
                  </p>
                  <div class="flex gap-2">
                    <button
                      class="btn-primary"
                      on:click={() => (isWidgetPickerOpen = true)}
                    >
                      <Plus class="w-4 h-4 mr-2" /> Add Widget
                    </button>
                    <button
                      class="btn-secondary"
                      on:click={() => (isAIPickerOpen = true)}
                    >
                      <Sparkles class="w-4 h-4 mr-2" /> Generate with AI
                    </button>
                  </div>
                </div>
              {:else}
                <!-- Render Blocks -->
                <div class="space-y-4">
                  {#each blocks as block, i}
                    <!-- svelte-ignore a11y-click-events-have-key-events -->
                    <div
                      class="relative group rounded-xl transition-all duration-200 border-2
                        {activeBlockIndex === i
                        ? 'border-purple-500 shadow-lg ring-4 ring-purple-500/10'
                        : 'border-transparent hover:border-gray-200 hover:shadow-sm'}"
                      on:click|stopPropagation={() => editBlock(i)}
                    >
                      <!-- Block Controls (Visible on hover or active) -->
                      <div
                        class="absolute -top-3 right-4 flex items-center gap-1 bg-white shadow-sm border border-gray-200 rounded-lg p-1 z-20 transition-opacity
                        {activeBlockIndex === i
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100'}"
                      >
                        <button
                          class="p-1.5 text-gray-500 hover:text-gray-900 rounded hover:bg-gray-100"
                          title="Move Up"
                          disabled={i === 0}
                          on:click|stopPropagation={() => moveBlock(i, -1)}
                        >
                          <MoveUp size={14} />
                        </button>
                        <button
                          class="p-1.5 text-gray-500 hover:text-gray-900 rounded hover:bg-gray-100"
                          title="Move Down"
                          disabled={i === blocks.length - 1}
                          on:click|stopPropagation={() => moveBlock(i, 1)}
                        >
                          <MoveDown size={14} />
                        </button>
                        <div class="w-px h-3 bg-gray-200 mx-0.5"></div>
                        <button
                          class="p-1.5 text-blue-500 hover:text-blue-700 rounded hover:bg-blue-50"
                          title="Edit"
                          on:click|stopPropagation={() => editBlock(i)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          class="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50"
                          title="Delete"
                          on:click|stopPropagation={() => deleteBlock(i)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <!-- Block Preview -->
                      <div
                        class="pointer-events-none origin-top bg-white rounded-lg overflow-hidden"
                      >
                        <svelte:component
                          this={renderBlock(block.type)}
                          {...block.props}
                        />
                      </div>

                      <!-- Type Label -->
                      <div
                        class="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                      >
                        {block.type}
                      </div>
                    </div>
                  {/each}
                </div>

                <!-- Add More Button -->
                <div class="flex justify-center py-8">
                  <button
                    class="group flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all w-full max-w-xl"
                    on:click={() => (isWidgetPickerOpen = true)}
                  >
                    <Plus
                      class="w-6 h-6 text-gray-300 group-hover:text-purple-500 transition-colors"
                    />
                    <span
                      class="text-sm font-medium text-gray-400 group-hover:text-purple-600"
                      >Add Section</span
                    >
                  </button>
                </div>
              {/if}
            </div>

            <WidgetPicker
              isOpen={isWidgetPickerOpen}
              apiBase={API_BASE}
              on:close={() => (isWidgetPickerOpen = false)}
              on:select={handleAddWidget}
              on:openai={() => {
                isWidgetPickerOpen = false;
                isAIPickerOpen = true;
              }}
            />

            <AIWidgetPicker
              isOpen={isAIPickerOpen}
              on:close={() => (isAIPickerOpen = false)}
              on:add={handleAIWidget}
            />
          {:else}
            <!-- HTML/TipTap Mode -->
            {#await import("$lib/components/editor/TipTapEditor.svelte") then { default: TipTapEditor }}
              <div class="prose prose-lg dark:prose-invert max-w-none">
                <svelte:component
                  this={TipTapEditor}
                  {content}
                  placeholder="Start writing your page..."
                  on:update={(e) => {
                    contentHtml = e.detail.html;
                    content = e.detail.html;
                  }}
                />
              </div>
            {:catch}
              <textarea
                placeholder="Start writing HTML..."
                class="w-full min-h-[500px] bg-transparent border-none outline-none resize-none text-lg font-mono p-4 bg-white border rounded"
                bind:value={content}
              ></textarea>
            {/await}
          {/if}
        </div>
      </div>

      <!-- Sidebar -->
      {#if showSidebar}
        <aside
          class="w-80 border-l border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col shadow-xl z-20"
        >
          <!-- Sidebar Header -->
          <div
            class="h-14 border-b border-[var(--border-default)] flex items-center px-4 bg-gray-50"
          >
            <h3
              class="font-semibold text-gray-700 text-sm uppercase tracking-wide"
            >
              {sidebarMode === "settings" ? "Page Settings" : "Edit Block"}
            </h3>

            {#if sidebarMode === "block_editor"}
              <button
                class="ml-auto text-xs text-blue-600 hover:underline"
                on:click={() => (sidebarMode = "settings")}
              >
                Back to Settings
              </button>
            {/if}
          </div>

          <div class="flex-1 overflow-y-auto p-5 space-y-8">
            {#if sidebarMode === "settings"}
              <!-- PAGE SETTINGS -->
              <div class="space-y-4">
                <div>
                  <label
                    for="page-status"
                    class="text-sm font-medium block mb-1.5">Status</label
                  >
                  <select
                    id="page-status"
                    class="input w-full"
                    bind:value={status}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>

                {#if status === "scheduled"}
                  <div class="animate-in slide-in-from-top-2">
                    <label
                      for="page-publish-date"
                      class="text-sm font-medium block mb-1.5"
                      >Publish Date</label
                    >
                    <input
                      id="page-publish-date"
                      type="datetime-local"
                      class="input w-full"
                      bind:value={publishDate}
                    />
                  </div>
                {/if}

                <div>
                  <label class="text-sm font-medium block mb-1.5"
                    >Featured Image</label
                  >
                  {#if featuredImage}
                    <div class="relative group">
                      <img
                        src={featuredImage}
                        alt="Featured"
                        class="w-full rounded-lg border border-[var(--border-default)]"
                      />
                      <button
                        class="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-full text-white"
                        on:click={() => (featuredImage = null)}
                      >
                        <X class="w-4 h-4" />
                      </button>
                    </div>
                  {:else}
                    <button
                      class="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-purple-500 hover:text-purple-500 transition-all"
                      on:click={() => {
                        const url = prompt("Enter image URL:");
                        if (url) featuredImage = url;
                      }}
                    >
                      <Image class="w-6 h-6 mb-2" />
                      <span class="text-sm font-medium">Add Image URL</span>
                    </button>
                  {/if}
                </div>

                <div class="space-y-3">
                  <label class="text-sm font-medium block">SEO</label>
                  <input
                    type="text"
                    class="input w-full"
                    bind:value={seoTitle}
                    placeholder="Meta Title"
                  />
                  <textarea
                    class="input w-full min-h-[100px]"
                    bind:value={seoDescription}
                    placeholder="Meta Description"
                  ></textarea>
                </div>
              </div>
            {:else if sidebarMode === "block_editor"}
              <!-- BLOCK EDITOR -->
              {#if activeBlockIndex !== null && blocks[activeBlockIndex]}
                {#if activeBlockSchema}
                  <WidgetPropsEditor
                    schema={activeBlockSchema}
                    values={blocks[activeBlockIndex].props}
                    on:change={updateBlockProps}
                  />
                {:else}
                  <div class="text-center py-8 text-gray-500">
                    <p>No visual editor available for this block type.</p>
                    <p class="text-xs mt-2 font-mono bg-gray-100 p-2 rounded">
                      {blocks[activeBlockIndex].type}
                    </p>
                  </div>
                {/if}
              {:else}
                <div class="text-center text-gray-400">
                  Select a block to edit
                </div>
              {/if}
            {/if}
          </div>
        </aside>
      {/if}
    </div>
  </div>
{/if}
