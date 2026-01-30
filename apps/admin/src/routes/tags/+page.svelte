<script lang="ts">
  import { onMount } from "svelte";
  import {
    Tag,
    Plus,
    Search,
    Edit,
    Trash2,
    Hash,
    TrendingUp,
    Loader2,
  } from "lucide-svelte";
  import { tagsStore } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";

  let searchQuery = "";
  let newTagName = "";
  let newTagSlug = "";
  let editingId: string | null = null;
  let isSaving = false;

  onMount(() => {
    tagsStore.fetch();
  });

  $: filteredTags = $tagsStore.items.filter(
    (tag) =>
      tag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tag.slug.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  $: sortedTags = [...filteredTags].sort(
    (a, b) => (b.count || 0) - (a.count || 0),
  );

  function generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleAddTag() {
    if (!newTagName.trim()) return;

    isSaving = true;
    const data = {
      name: newTagName,
      slug: newTagSlug || generateSlug(newTagName),
    };

    let result;
    if (editingId) {
      result = await tagsStore.update(editingId, data);
    } else {
      result = await tagsStore.create(data);
    }

    if (result) {
      toastStore.success(editingId ? "Tag updated" : "Tag created");
      resetForm();
    }
    isSaving = false;
  }

  async function handleDeleteTag(id: string) {
    await handleDelete(id);
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this tag?")) {
      const success = await tagsStore.delete(id);
      if (success) {
        toastStore.success("Tag deleted");
      }
    }
  }

  function startEdit(tag: any) {
    editingId = tag.id;
    newTagName = tag.name;
    newTagSlug = tag.slug;
  }

  function resetForm() {
    editingId = null;
    newTagName = "";
    newTagSlug = "";
  }

  $: if (newTagName && !newTagSlug) {
    newTagSlug = generateSlug(newTagName);
  }
</script>

<svelte:head>
  <title>Tags | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold flex items-center gap-2">
        <Tag class="w-6 h-6" />
        Tags
      </h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Organize your content with tags
      </p>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <!-- Add New Tag -->
    <div class="glass-card p-6 h-fit">
      <h2 class="font-semibold mb-4">Add New Tag</h2>
      <form on:submit|preventDefault={handleAddTag} class="space-y-4">
        <div>
          <label for="tag-name" class="block text-sm font-medium mb-1"
            >Name</label
          >
          <input
            id="tag-name"
            type="text"
            class="input w-full"
            placeholder="Tag name"
            bind:value={newTagName}
          />
        </div>
        <div>
          <label for="tag-slug" class="block text-sm font-medium mb-1"
            >Slug</label
          >
          <input
            id="tag-slug"
            type="text"
            class="input w-full"
            placeholder="tag-slug"
            bind:value={newTagSlug}
          />
          <p class="text-xs text-[var(--text-tertiary)] mt-1">
            URL-friendly version of the name
          </p>
        </div>
        <button type="submit" class="btn-primary w-full">
          <Plus class="w-4 h-4" />
          Add Tag
        </button>
      </form>
    </div>

    <!-- Tags List -->
    <div class="lg:col-span-2 space-y-4">
      <!-- Search -->
      <div class="glass-card p-4">
        <div class="relative">
          <Search
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
          />
          <input
            type="text"
            placeholder="Search tags..."
            class="input pl-10 w-full"
            bind:value={searchQuery}
          />
        </div>
      </div>

      <!-- Popular Tags Cloud -->
      <div class="glass-card p-4">
        <h3 class="font-medium mb-3 flex items-center gap-2">
          <TrendingUp class="w-4 h-4" />
          Popular Tags
        </h3>
        <div class="flex flex-wrap gap-2">
          {#each sortedTags.slice(0, 10) as tag}
            <span
              class="px-3 py-1.5 rounded-full text-sm transition-colors cursor-pointer
                {(tag.count ?? 0) > 30
                ? 'bg-[var(--accent)] text-white'
                : (tag.count ?? 0) > 15
                  ? 'bg-[var(--accent)]/20 text-[var(--accent)]'
                  : 'bg-[var(--bg-elevated)]'}"
            >
              #{tag.name}
              <span class="ml-1 opacity-70">{tag.count ?? 0}</span>
            </span>
          {/each}
        </div>
      </div>

      <!-- Tags Table -->
      <div class="glass-card overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="border-b border-[var(--border-color)]">
              <th class="text-left p-4 font-medium text-sm">Name</th>
              <th class="text-left p-4 font-medium text-sm">Slug</th>
              <th class="text-center p-4 font-medium text-sm">Posts</th>
              <th class="text-right p-4 font-medium text-sm">Actions</th>
            </tr>
          </thead>
          <tbody>
            {#each filteredTags as tag}
              <tr
                class="border-b border-[var(--border-color)] hover:bg-[var(--hover-bg)] transition-colors"
              >
                <td class="p-4">
                  <div class="flex items-center gap-2">
                    <Hash class="w-4 h-4 text-[var(--text-tertiary)]" />
                    <span class="font-medium">{tag.name}</span>
                  </div>
                </td>
                <td class="p-4">
                  <code
                    class="text-sm text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-2 py-1 rounded"
                  >
                    {tag.slug}
                  </code>
                </td>
                <td class="p-4 text-center">
                  <span
                    class="px-2 py-1 rounded-full text-xs bg-[var(--bg-elevated)]"
                  >
                    {tag.count}
                  </span>
                </td>
                <td class="p-4">
                  <div class="flex items-center justify-end gap-1">
                    <button class="btn-ghost p-2" title="Edit">
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      class="btn-ghost p-2 text-[var(--error)]"
                      title="Delete"
                      on:click={() => handleDeleteTag(tag.id)}
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>

        {#if filteredTags.length === 0}
          <div class="p-12 text-center">
            <Tag class="w-12 h-12 mx-auto text-[var(--text-tertiary)] mb-4" />
            <p class="text-[var(--text-secondary)]">No tags found</p>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>
