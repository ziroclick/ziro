<script lang="ts">
  import { onMount } from "svelte";
  import {
    Upload,
    Search,
    Grid,
    List,
    MoreHorizontal,
    Image,
    Video,
    FileText,
    Music,
    Plus,
    X,
    Download,
    Trash2,
    Edit,
    Loader2,
  } from "lucide-svelte";
  import { mediaStore } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import MediaDetailsModal from "$lib/components/media/MediaDetailsModal.svelte";

  let viewMode: "grid" | "list" = "grid";
  let searchQuery = "";
  let selectedType = "all";
  let selectedItems: string[] = [];
  let showUploadModal = false;
  let dragOver = false;
  let fileInput: HTMLInputElement;
  let selectedFile: any = null; // Type as any for simplicity in template, cast when passing to modal

  onMount(() => {
    mediaStore.fetch();
  });

  const typeFilters = [
    { label: "All", value: "all", icon: Grid },
    { label: "Images", value: "image", icon: Image },
    { label: "Videos", value: "video", icon: Video },
    { label: "Documents", value: "document", icon: FileText },
    { label: "Audio", value: "audio", icon: Music },
  ];

  function getTypeIcon(type: string) {
    switch (type) {
      case "image":
        return Image;
      case "video":
        return Video;
      case "document":
        return FileText;
      case "audio":
        return Music;
      default:
        return FileText;
    }
  }

  function toggleSelect(id: string) {
    if (selectedItems.includes(id)) {
      selectedItems = selectedItems.filter((i) => i !== id);
    } else {
      selectedItems = [...selectedItems, id];
    }
  }

  function handleTypeFilter(type: string) {
    selectedType = type;
    mediaStore.setFilters({ type: type as any });
  }

  function handleSearch() {
    mediaStore.search(searchQuery);
  }

  async function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = target.files;
    if (!files?.length) return;

    const results = await mediaStore.uploadMultiple(Array.from(files));
    if (results.length > 0) {
      toastStore.success(`Uploaded ${results.length} file(s)`);
      showUploadModal = false;
    }
  }

  async function handleDrop(event: DragEvent) {
    event.preventDefault();
    dragOver = false;

    const files = event.dataTransfer?.files;
    if (!files?.length) return;

    const results = await mediaStore.uploadMultiple(Array.from(files));
    if (results.length > 0) {
      toastStore.success(`Uploaded ${results.length} file(s)`);
    }
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this file?")) {
      const success = await mediaStore.delete(id);
      if (success) {
        toastStore.success("File deleted");
        selectedItems = selectedItems.filter((i) => i !== id);
      }
    }
  }

  $: filteredItems = $mediaStore.items;
</script>

<svelte:head>
  <title>Media Library | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-7xl mx-auto">
  <!-- Header & Actions -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
      <h1 class="text-3xl font-bold tracking-tight">Media</h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Manage your files and assets.
      </p>
    </div>
    <button class="btn-primary" on:click={() => fileInput.click()}>
      <Upload class="w-4 h-4" />
      Upload Files
    </button>
  </div>

  <!-- Filters & Search -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <!-- Type Filters -->
    <div
      class="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar"
    >
      {#each typeFilters as filter}
        <button
          class="px-4 py-2 text-sm font-medium rounded-full transition-all border flex items-center gap-2
            {selectedType === filter.value
            ? 'bg-[var(--text-primary)] text-[var(--bg-base)] border-[var(--text-primary)]'
            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-transparent hover:border-[var(--border-default)]'}"
          on:click={() => handleTypeFilter(filter.value)}
        >
          <svelte:component this={filter.icon} class="w-4 h-4" />
          {filter.label}
        </button>
      {/each}
    </div>

    <!-- Search & View Toggle -->
    <div class="flex items-center gap-3">
      <div class="relative hidden sm:block">
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
        />
        <input
          type="text"
          placeholder="Search files..."
          class="input pl-9 w-64 bg-[var(--bg-surface)]"
          bind:value={searchQuery}
          on:input={handleSearch}
        />
      </div>
      <div
        class="flex items-center gap-1 p-1 bg-[var(--bg-surface)] rounded-lg border border-[var(--border-default)]"
      >
        <button
          class="p-1.5 rounded transition-colors {viewMode === 'grid'
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}"
          on:click={() => (viewMode = "grid")}
        >
          <Grid class="w-4 h-4" />
        </button>
        <button
          class="p-1.5 rounded transition-colors {viewMode === 'list'
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}"
          on:click={() => (viewMode = "list")}
        >
          <List class="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>

  <!-- Hidden file input -->
  <input
    type="file"
    multiple
    accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
    class="hidden"
    bind:this={fileInput}
    on:change={handleFileSelect}
  />

  <!-- Drop Zone (only visible when dragging or empty) -->
  {#if dragOver || filteredItems.length === 0}
    <div
      class="border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200
        {dragOver
        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5 scale-[1.01]'
        : 'border-[var(--border-default)] bg-[var(--bg-surface)]/50'}
        {$mediaStore.isUploading ? 'pointer-events-none opacity-50' : ''}"
      on:dragover|preventDefault={() => (dragOver = true)}
      on:dragleave={() => (dragOver = false)}
      on:drop={handleDrop}
      role="button"
      tabindex="0"
    >
      {#if $mediaStore.isUploading}
        <Loader2
          class="w-8 h-8 mx-auto text-[var(--accent-primary)] mb-4 animate-spin"
        />
        <p class="text-[var(--text-secondary)]">
          Uploading... {$mediaStore.uploadProgress}%
        </p>
      {:else}
        <Upload class="w-10 h-10 mx-auto text-[var(--text-tertiary)] mb-4" />
        <h3 class="text-lg font-medium mb-1">Drop files here</h3>
        <p class="text-[var(--text-secondary)] mb-6">
          Support for images, video, and audio
        </p>
        <button class="btn-secondary" on:click={() => fileInput.click()}
          >Browse Files</button
        >
      {/if}
    </div>
  {/if}

  <!-- Media Grid/List -->
  {#if filteredItems.length > 0}
    {#if viewMode === "grid"}
      <div
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
      >
        {#each filteredItems as item}
          <div
            class="group relative aspect-square rounded-xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-default)] cursor-pointer transition-all hover:border-[var(--border-strong)]
              {selectedItems.includes(item.id)
              ? 'ring-2 ring-[var(--accent-primary)] border-transparent'
              : ''}"
            role="button"
            tabindex="0"
            on:click={() => toggleSelect(item.id)}
            on:keydown={(e) => e.key === "Enter" && toggleSelect(item.id)}
          >
            <!-- Preview -->
            {#if item.type === "image" && item.url}
              <img
                src={item.url}
                alt={item.name}
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            {:else}
              <div
                class="w-full h-full flex items-center justify-center bg-[var(--bg-surface)]"
              >
                <svelte:component
                  this={getTypeIcon(item.type || "file")}
                  class="w-12 h-12 text-[var(--text-tertiary)] opacity-50"
                />
              </div>
            {/if}

            <!-- Overlay -->
            <div
              class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <div class="absolute bottom-0 left-0 right-0 p-3">
                <p class="text-white text-xs font-medium truncate">
                  {item.name}
                </p>
                <p class="text-white/70 text-[10px]">{item.size}</p>
              </div>

              <div class="absolute top-2 right-2 flex gap-1">
                <button
                  class="p-1.5 bg-white/20 backdrop-blur-md rounded-lg hover:bg-white/30 text-white transition-colors"
                  on:click|stopPropagation={() => (selectedFile = item)}
                  title="View Details"
                >
                  <Edit class="w-3.5 h-3.5" />
                </button>
                <button
                  class="p-1.5 bg-white/20 backdrop-blur-md rounded-lg hover:bg-white/30 text-white transition-colors"
                  on:click|stopPropagation={() => handleDelete(item.id)}
                  title="Delete"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- Selection Check -->
            {#if selectedItems.includes(item.id)}
              <div
                class="absolute top-2 left-2 w-5 h-5 bg-[var(--accent-primary)] rounded-full flex items-center justify-center shadow-sm"
              >
                <X class="w-3 h-3 text-white rotate-45" />
                <!-- Using X as checkmark substitute or just checkmark -->
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {:else}
      <!-- List View -->
      <div class="glass-card overflow-hidden">
        <table class="w-full">
          <thead class="bg-[var(--bg-surface)]/50">
            <tr class="border-b border-[var(--border-default)]">
              <th class="text-left p-4 w-10">
                <input
                  type="checkbox"
                  class="rounded border-[var(--border-strong)]"
                />
              </th>
              <th
                class="text-left p-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >Name</th
              >
              <th
                class="text-left p-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >Type</th
              >
              <th
                class="text-left p-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >Size</th
              >
              <th
                class="text-left p-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                >Date</th
              >
              <th class="w-10"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border-default)]">
            {#each filteredItems as item}
              <tr class="hover:bg-[var(--bg-surface)] transition-colors group">
                <td class="p-4">
                  <input
                    type="checkbox"
                    class="rounded border-[var(--border-strong)]"
                    checked={selectedItems.includes(item.id)}
                    on:change={() => toggleSelect(item.id)}
                  />
                </td>
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <div
                      class="w-10 h-10 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] overflow-hidden flex items-center justify-center"
                    >
                      {#if item.type === "image" && item.url}
                        <img
                          src={item.url}
                          alt={item.name}
                          class="w-full h-full object-cover"
                        />
                      {:else}
                        <svelte:component
                          this={getTypeIcon(item.type || "file")}
                          class="w-5 h-5 text-[var(--text-tertiary)]"
                        />
                      {/if}
                    </div>
                    <span class="font-medium text-sm">{item.name}</span>
                  </div>
                </td>
                <td class="p-4 capitalize text-sm text-[var(--text-secondary)]"
                  >{item.type}</td
                >
                <td class="p-4 text-sm text-[var(--text-secondary)]"
                  >{item.size}</td
                >
                <td class="p-4 text-sm text-[var(--text-secondary)]"
                  >{item.date}</td
                >
                <td class="p-4">
                  <div
                    class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <button
                      class="btn-icon btn-ghost p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      on:click={() => (selectedFile = item)}
                      title="Edit"
                    >
                      <Edit class="w-4 h-4" />
                    </button>
                    <button
                      class="btn-icon btn-ghost p-1 text-[var(--error)]"
                      on:click={() => handleDelete(item.id)}
                      title="Delete"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  {/if}

  <!-- Bulk Actions -->
  {#if selectedItems.length > 0}
    <div
      class="fixed bottom-6 left-1/2 -translate-x-1/2 glass-card px-6 py-3 flex items-center gap-4 animate-in shadow-2xl border-[var(--border-strong)]"
    >
      <span class="text-sm font-medium">{selectedItems.length} selected</span>
      <div class="h-4 w-px bg-[var(--border-default)]"></div>
      <button class="btn-ghost text-sm hover:text-[var(--text-primary)]"
        >Download</button
      >
      <button
        class="btn-ghost text-sm text-[var(--error)] hover:bg-[var(--error)]/10"
        on:click={() => {
          if (confirm("Delete selected?")) {
            // Bulk delete logic
            selectedItems = [];
          }
        }}>Delete</button
      >
      <button
        class="btn-icon btn-ghost w-6 h-6 ml-2"
        on:click={() => (selectedItems = [])}
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  {/if}

  {#if selectedFile}
    <MediaDetailsModal
      media={selectedFile}
      onClose={() => (selectedFile = null)}
    />
  {/if}
</div>
