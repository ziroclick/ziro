<script lang="ts">
  import { onMount } from "svelte";
  import {
    Plus,
    MoreHorizontal,
    Edit,
    Trash2,
    Folder,
    ChevronRight,
  } from "lucide-svelte";
  import { categoriesStore, rootCategories } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

  let showAddForm = false;
  let newCategory = { name: "", slug: "", description: "", parentId: "" };
  let editingId: string | null = null;
  let isSaving = false;

  onMount(() => {
    categoriesStore.fetch();
  });

  function generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  async function handleSubmit() {
    if (!newCategory.name.trim()) return;

    isSaving = true;
    const data = {
      name: newCategory.name,
      slug: newCategory.slug || generateSlug(newCategory.name),
      description: newCategory.description || undefined,
      parentId: newCategory.parentId || undefined,
    };

    let result;
    if (editingId) {
      result = await categoriesStore.update(editingId, data);
    } else {
      result = await categoriesStore.create(data);
    }

    if (result) {
      toastStore.success(editingId ? "Category updated" : "Category created");
      resetForm();
    }
    isSaving = false;
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this category?")) {
      const success = await categoriesStore.delete(id);
      if (success) {
        toastStore.success("Category deleted");
      }
    }
  }

  function startEdit(category: any) {
    editingId = category.id;
    newCategory = {
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      parentId: category.parentId || "",
    };
    showAddForm = true;
  }

  function resetForm() {
    editingId = null;
    newCategory = { name: "", slug: "", description: "", parentId: "" };
  }

  function getChildren(parentId: string | null) {
    return $categoriesStore.items.filter((c) => c.parentId === parentId);
  }
</script>

<svelte:head>
  <title>Categories | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold flex items-center gap-2">
        <Folder class="w-6 h-6" />
        Categories
      </h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Organize your content with categories
      </p>
    </div>
    <LiquidButton
      variant="primary"
      on:click={() => (showAddForm = !showAddForm)}
    >
      <Plus class="w-4 h-4 mr-2" />
      Add Category
    </LiquidButton>
  </div>

  <div class="grid lg:grid-cols-3 gap-6">
    <!-- Add/Edit Form -->
    <div class="lg:col-span-1">
      <GlassCard className="p-6 {showAddForm ? '' : 'hidden lg:block'}">
        <h2 class="font-semibold mb-4">
          {editingId ? "Edit" : "Add New"} Category
        </h2>

        <form class="space-y-4" on:submit|preventDefault={handleSubmit}>
          <GlossInput
            id="cat-name"
            label="Name"
            placeholder="Category name"
            bind:value={newCategory.name}
          />

          <GlossInput
            id="cat-slug"
            label="Slug"
            placeholder="category-slug"
            bind:value={newCategory.slug}
          />

          <div>
            <label
              for="cat-parent"
              class="block text-xs font-medium text-secondary ml-1 mb-1.5"
              >Parent Category</label
            >
            <select
              id="cat-parent"
              class="select-glass"
              bind:value={newCategory.parentId}
            >
              <option value="">None (top level)</option>
              {#each $rootCategories as cat}
                <option value={cat.id}>{cat.name}</option>
              {/each}
            </select>
          </div>

          <div>
            <label
              for="cat-desc"
              class="block text-xs font-medium text-secondary ml-1 mb-1.5"
              >Description</label
            >
            <textarea
              id="cat-desc"
              class="textarea-glass"
              bind:value={newCategory.description}
              placeholder="Optional description"
            ></textarea>
          </div>

          <LiquidButton
            type="submit"
            variant="primary"
            className="w-full"
            loading={isSaving}
            disabled={isSaving}
          >
            {editingId ? "Update" : "Add"} Category
          </LiquidButton>
        </form>
      </GlassCard>
    </div>

    <!-- Categories List -->
    <div class="lg:col-span-2">
      <GlassCard className="overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="border-b border-[var(--border-default)]">
              <th
                class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]"
                >Name</th
              >
              <th
                class="text-left p-4 text-sm font-medium text-[var(--text-secondary)] hidden md:table-cell"
                >Description</th
              >
              <th
                class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]"
                >Slug</th
              >
              <th
                class="text-left p-4 text-sm font-medium text-[var(--text-secondary)] text-center"
                >Count</th
              >
              <th class="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {#each $rootCategories as category}
              <tr
                class="border-b border-[var(--border-default)] hover:bg-[var(--bg-surface)]"
              >
                <td class="p-4">
                  <div class="flex items-center gap-2">
                    <Folder class="w-4 h-4 text-[var(--text-tertiary)]" />
                    <span class="font-medium">{category.name}</span>
                  </div>
                </td>
                <td
                  class="p-4 text-sm text-[var(--text-secondary)] hidden md:table-cell"
                  >{category.description}</td
                >
                <td class="p-4">
                  <code class="text-sm text-[var(--text-secondary)]"
                    >{category.slug}</code
                  >
                </td>
                <td class="p-4 text-center">
                  <span
                    class="px-2 py-1 text-xs rounded-full bg-[var(--bg-surface)]"
                    >{category.count}</span
                  >
                </td>
                <td class="p-4">
                  <div class="flex gap-1">
                    <LiquidButton
                      variant="ghost"
                      size="icon"
                      on:click={() => startEdit(category)}
                      title="Edit"
                    >
                      <Edit class="w-4 h-4" />
                    </LiquidButton>
                    <LiquidButton
                      variant="ghost"
                      size="icon"
                      className="text-red-500"
                      on:click={() => handleDelete(category.id)}
                      title="Delete"
                    >
                      <Trash2 class="w-4 h-4" />
                    </LiquidButton>
                  </div>
                </td>
              </tr>

              <!-- Children -->
              {#each getChildren(category.id) as child}
                <tr
                  class="border-b border-[var(--border-default)] hover:bg-[var(--bg-surface)] bg-[var(--bg-surface)]/30"
                >
                  <td class="p-4 pl-8">
                    <div class="flex items-center gap-2">
                      <ChevronRight
                        class="w-3 h-3 text-[var(--text-tertiary)]"
                      />
                      <Folder class="w-4 h-4 text-[var(--text-tertiary)]" />
                      <span class="font-medium">{child.name}</span>
                    </div>
                  </td>
                  <td
                    class="p-4 text-sm text-[var(--text-secondary)] hidden md:table-cell"
                    >{child.description}</td
                  >
                  <td class="p-4">
                    <code class="text-sm text-[var(--text-secondary)]"
                      >{child.slug}</code
                    >
                  </td>
                  <td class="p-4 text-center">
                    <span
                      class="px-2 py-1 text-xs rounded-full bg-[var(--bg-surface)]"
                      >{child.count}</span
                    >
                  </td>
                  <td class="p-4">
                    <div class="flex gap-1">
                      <LiquidButton
                        variant="ghost"
                        size="icon"
                        on:click={() => startEdit(child)}
                        title="Edit"
                      >
                        <Edit class="w-4 h-4" />
                      </LiquidButton>
                      <LiquidButton
                        variant="ghost"
                        size="icon"
                        className="text-red-500"
                        on:click={() => handleDelete(child.id)}
                        title="Delete"
                      >
                        <Trash2 class="w-4 h-4" />
                      </LiquidButton>
                    </div>
                  </td>
                </tr>
              {/each}
            {/each}
          </tbody>
        </table>
      </GlassCard>
    </div>
  </div>
</div>

<style>
  .select-glass {
    width: 100%;
    padding: 0.625rem 1rem;
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid transparent;
    border-radius: 0.75rem;
    font-size: 0.875rem;
    color: var(--text-primary);
    backdrop-filter: blur(8px);
    transition: all 0.3s ease;
  }

  :global(.dark) .select-glass {
    background: rgba(0, 0, 0, 0.2);
  }

  .select-glass:focus {
    outline: none;
    border-color: rgba(139, 92, 246, 0.5);
    box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
  }

  .textarea-glass {
    width: 100%;
    min-height: 5rem;
    padding: 0.625rem 1rem;
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid transparent;
    border-radius: 0.75rem;
    font-size: 0.875rem;
    color: var(--text-primary);
    backdrop-filter: blur(8px);
    transition: all 0.3s ease;
    resize: none;
  }

  :global(.dark) .textarea-glass {
    background: rgba(0, 0, 0, 0.2);
  }

  .textarea-glass:focus {
    outline: none;
    border-color: rgba(139, 92, 246, 0.5);
    box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
  }
</style>
