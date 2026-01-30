<script lang="ts">
  import { onMount } from "svelte";
  import { flip } from "svelte/animate";
  import { goto } from "$app/navigation";
  import { dndzone, type DndEvent } from "svelte-dnd-action";
  import {
    Plus,
    Search,
    MoreHorizontal,
    Edit,
    Trash2,
    Eye,
    Copy,
    Home,
    FileText,
    GripVertical,
    Loader2,
    Sparkles,
  } from "lucide-svelte";
  import { pagesStore, pages } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import PageGeneratorModal from "$lib/components/pages/PageGeneratorModal.svelte";

  let searchQuery = "";
  let dragDisabled = false;
  let showGeneratorModal = false;

  // Local state for DND
  let rootItems: any[] = [];
  let childrenMap: Record<string, any[]> = {};

  // Sync with store
  $: if ($pages) {
    rebuildTree($pages);
  }

  function rebuildTree(allPages: any[]) {
    const sorted = [...allPages].sort(
      (a, b) => (a.menuOrder || 0) - (b.menuOrder || 0),
    );
    rootItems = sorted.filter((p) => !p.parentId);

    childrenMap = {};
    rootItems.forEach((root) => {
      childrenMap[root.id] = sorted.filter((p) => p.parentId === root.id);
    });
  }

  onMount(() => {
    pagesStore.fetch();
  });

  function handleSearch() {
    pagesStore.search(searchQuery);
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this page?")) {
      const success = await pagesStore.delete(id);
      if (success) {
        toastStore.success("Page deleted");
      }
    }
  }

  function handleGenerated(
    event: CustomEvent<{ title: string; content: any[]; pageId?: string }>,
  ) {
    const { pageId } = event.detail;
    if (pageId) {
      toastStore.success("Página generada con AI!");
      pagesStore.fetch(); // Refresh list
      goto(`/pages/${pageId}`); // Go to edit
    }
  }

  // DND Handlers
  const flipDurationMs = 200;

  function handleDndConsiderRoot(e: CustomEvent<DndEvent<any>>) {
    rootItems = e.detail.items;
  }

  async function handleDndFinalizeRoot(e: CustomEvent<DndEvent<any>>) {
    rootItems = e.detail.items;
    await saveOrder(rootItems, null);
  }

  function handleDndConsiderChildren(
    parentId: string,
    e: CustomEvent<DndEvent<any>>,
  ) {
    childrenMap[parentId] = e.detail.items;
  }

  async function handleDndFinalizeChildren(
    parentId: string,
    e: CustomEvent<DndEvent<any>>,
  ) {
    childrenMap[parentId] = e.detail.items;
    await saveOrder(childrenMap[parentId], parentId);
  }

  async function saveOrder(items: any[], parentId: string | null) {
    const updates = items.map((item, index) => ({
      id: item.id,
      menuOrder: index,
      parentId: parentId,
    }));
    await pagesStore.reorder(updates);
    toastStore.success("Order updated");
  }
</script>

<svelte:head>
  <title>Pages | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-7xl mx-auto">
  <!-- Header & Actions -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-3xl font-bold tracking-tight">Pages</h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Manage your site's structure.
      </p>
    </div>
    <div class="flex items-center gap-3">
      <div class="relative hidden sm:block">
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
        />
        <input
          type="text"
          placeholder="Search pages..."
          class="input pl-9 w-64 bg-[var(--bg-surface)]"
          bind:value={searchQuery}
          on:input={handleSearch}
        />
      </div>
      <button
        class="btn-ghost border border-[var(--border-default)] flex items-center gap-2"
        on:click={() => (showGeneratorModal = true)}
      >
        <Sparkles class="w-4 h-4 text-[var(--accent-primary)]" />
        <span class="hidden sm:inline">Generar con AI</span>
      </button>
      <a href="/pages/new" class="btn-primary">
        <Plus class="w-4 h-4" />
        New Page
      </a>
    </div>
  </div>

  <!-- Pages List (Div Table) -->
  <div class="glass-card overflow-hidden">
    <!-- Header -->
    <div
      class="grid grid-cols-[40px_1fr_1fr_1fr_100px_40px] gap-4 p-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/50 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
    >
      <div></div>
      <div>Title</div>
      <div class="hidden md:block">Slug</div>
      <div class="hidden lg:block">Template</div>
      <div>Status</div>
      <div></div>
    </div>

    <!-- Body -->
    <div
      use:dndzone={{ items: rootItems, flipDurationMs, dragDisabled }}
      on:consider={handleDndConsiderRoot}
      on:finalize={handleDndFinalizeRoot}
      class="divide-y divide-[var(--border-default)]"
    >
      {#each rootItems as page (page.id)}
        <div
          class="group bg-[var(--bg-base)] animate:flip={{
            duration: flipDurationMs,
          }}"
        >
          <!-- Row Content -->
          <div
            class="grid grid-cols-[40px_1fr_1fr_1fr_100px_40px] gap-4 p-4 items-center hover:bg-[var(--bg-surface)] transition-colors"
          >
            <div
              class="flex items-center justify-center cursor-grab active:cursor-grabbing text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              <GripVertical class="w-4 h-4" />
            </div>

            <div class="flex items-center gap-2 overflow-hidden">
              <a
                href={`/pages/${page.id}`}
                class="font-medium hover:text-[var(--accent-primary)] flex items-center gap-2 truncate"
              >
                {#if page.slug === "/"}
                  <Home
                    class="w-4 h-4 text-[var(--text-tertiary)] flex-shrink-0"
                  />
                {:else}
                  <FileText
                    class="w-4 h-4 text-[var(--text-tertiary)] flex-shrink-0"
                  />
                {/if}
                {page.title}
              </a>
            </div>

            <div class="hidden md:block truncate">
              <code
                class="text-xs bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded text-[var(--text-secondary)]"
                >{page.slug}</code
              >
            </div>

            <div
              class="hidden lg:block truncate text-sm text-[var(--text-secondary)]"
            >
              {page.template || "Default"}
            </div>

            <div>
              <span
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border {page.status ===
                'published'
                  ? 'text-green-600 bg-green-500/10 border-green-200'
                  : 'text-amber-600 bg-amber-500/10 border-amber-200'}"
              >
                {page.status}
              </span>
            </div>

            <div class="relative">
              <button
                class="btn-icon btn-ghost p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal class="w-4 h-4" />
              </button>
              <!-- Dropdown simplified for now -->
            </div>
          </div>

          <!-- Children -->
          {#if childrenMap[page.id] && childrenMap[page.id].length > 0}
            <div
              class="pl-8 border-t border-[var(--border-default)] bg-[var(--bg-surface)]/30"
              use:dndzone={{
                items: childrenMap[page.id],
                flipDurationMs,
                dragDisabled,
              }}
              on:consider={(e) => handleDndConsiderChildren(page.id, e)}
              on:finalize={(e) => handleDndFinalizeChildren(page.id, e)}
            >
              {#each childrenMap[page.id] as child (child.id)}
                <div
                  class="grid grid-cols-[40px_1fr_1fr_1fr_100px_40px] gap-4 p-4 items-center hover:bg-[var(--bg-surface)]/50 transition-colors animate:flip={{
                    duration: flipDurationMs,
                  }}"
                >
                  <div
                    class="flex items-center justify-center cursor-grab active:cursor-grabbing text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                  >
                    <GripVertical class="w-4 h-4" />
                  </div>

                  <div class="flex items-center gap-2 ml-4 overflow-hidden">
                    <span class="text-[var(--text-tertiary)]">└</span>
                    <FileText
                      class="w-4 h-4 text-[var(--text-tertiary)] flex-shrink-0"
                    />
                    <a
                      href={`/pages/${child.id}`}
                      class="font-medium hover:text-[var(--accent-primary)] truncate"
                    >
                      {child.title}
                    </a>
                  </div>

                  <div class="hidden md:block truncate">
                    <code
                      class="text-xs bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded text-[var(--text-secondary)]"
                      >{child.slug}</code
                    >
                  </div>

                  <div
                    class="hidden lg:block truncate text-sm text-[var(--text-secondary)]"
                  >
                    {child.template || "Default"}
                  </div>

                  <div>
                    <span
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border {child.status ===
                      'published'
                        ? 'text-green-600 bg-green-500/10 border-green-200'
                        : 'text-amber-600 bg-amber-500/10 border-amber-200'}"
                    >
                      {child.status}
                    </span>
                  </div>

                  <div>
                    <button
                      class="btn-icon btn-ghost p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      on:click={() => handleDelete(child.id)}
                    >
                      <Trash2 class="w-4 h-4 text-[var(--error)]" />
                    </button>
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <!-- Help Text -->
  <p class="text-xs text-[var(--text-tertiary)] text-center opacity-60">
    Drag and drop pages to reorder.
  </p>
</div>

<!-- Page Generator Modal -->
<PageGeneratorModal
  bind:isOpen={showGeneratorModal}
  on:close={() => (showGeneratorModal = false)}
  on:generated={handleGenerated}
/>
