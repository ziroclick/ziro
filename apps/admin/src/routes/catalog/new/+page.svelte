<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import {
    Package,
    Briefcase,
    ArrowLeft,
    Save,
    Image as ImageIcon,
    Plus,
    X,
    Trash2,
    DollarSign,
    Tag,
    List,
    FileText,
    Link,
    Loader2,
    ChevronDown,
    GripVertical,
  } from "lucide-svelte";
  import { api } from "$lib/api/client";
  import { toastStore } from "$lib/stores/toast";

  // Form state
  let type: "service" | "product" = "service";
  let name = "";
  let slug = "";
  let shortDescription = "";
  let description = "";
  let price: number | null = null;
  let priceDisplay = "";
  let currency = "USD";
  let categoryId = "";
  let status: "draft" | "active" = "draft";
  let featuredImage = "";
  let images: string[] = [];
  let tags: string[] = [];
  let features: string[] = [""];
  let specifications: { key: string; value: string }[] = [];
  let ctaText = "";
  let ctaUrl = "";

  // UI State
  let isSaving = false;
  let newTag = "";
  let categories: Array<{ id: string; name: string; slug: string }> = [];
  let showPriceOptions = false;
  let autoSlug = true;

  // Currencies
  const currencies = [
    { code: "USD", symbol: "$", name: "US Dollar" },
    { code: "EUR", symbol: "€", name: "Euro" },
    { code: "GBP", symbol: "£", name: "British Pound" },
    { code: "MXN", symbol: "$", name: "Mexican Peso" },
    { code: "ARS", symbol: "$", name: "Argentine Peso" },
  ];

  // Generate slug from name
  function generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  // Watch name changes for auto-slug
  $: if (autoSlug && name) {
    slug = generateSlug(name);
  }

  // Add feature
  function addFeature() {
    features = [...features, ""];
  }

  // Remove feature
  function removeFeature(index: number) {
    features = features.filter((_, i) => i !== index);
  }

  // Add specification
  function addSpec() {
    specifications = [...specifications, { key: "", value: "" }];
  }

  // Remove specification
  function removeSpec(index: number) {
    specifications = specifications.filter((_, i) => i !== index);
  }

  // Add tag
  function addTag() {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      tags = [...tags, newTag.trim()];
      newTag = "";
    }
  }

  // Remove tag
  function removeTag(tag: string) {
    tags = tags.filter((t) => t !== tag);
  }

  // Handle image upload (mock - just URL for now)
  function handleImageUrl(url: string) {
    if (url && !images.includes(url)) {
      images = [...images, url];
      if (!featuredImage) featuredImage = url;
    }
  }

  // Save item
  async function handleSave() {
    if (!name.trim()) {
      toastStore.error("Name is required");
      return;
    }

    isSaving = true;

    try {
      const payload = {
        type,
        name: name.trim(),
        slug,
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        price: price || undefined,
        priceDisplay: priceDisplay.trim() || undefined,
        currency,
        category: categoryId || undefined,
        status,
        featuredImage: featuredImage || undefined,
        images: images.filter(Boolean),
        tags: tags.filter(Boolean),
        features: features.filter((f) => f.trim()),
        specifications: Object.fromEntries(
          specifications
            .filter((s) => s.key.trim())
            .map((s) => [s.key.trim(), s.value.trim()]),
        ),
        ctaText: ctaText.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
      };

      const response = await api.post<{
        success: boolean;
        item: { id: string };
      }>("/catalog/items", payload);

      if (response.success) {
        toastStore.success("Item created successfully");
        goto("/catalog");
      }
    } catch (error) {
      console.error("Save error:", error);
      toastStore.error("Failed to save item");
    } finally {
      isSaving = false;
    }
  }

  // Load categories
  async function loadCategories() {
    try {
      const response = await api.get<{
        categories: Array<{ id: string; name: string; slug: string }>;
      }>("/catalog/categories");
      categories = response.categories || [];
    } catch (error) {
      console.error("Load categories error:", error);
    }
  }

  onMount(loadCategories);
</script>

<svelte:head>
  <title>New Catalog Item | ZIRO Admin</title>
</svelte:head>

<div class="max-w-4xl mx-auto">
  <!-- Header -->
  <header class="mb-8">
    <div class="flex items-center gap-4">
      <a
        href="/catalog"
        class="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
      </a>
      <div class="flex-1">
        <h1 class="text-2xl font-bold text-[var(--text-primary)]">
          New Catalog Item
        </h1>
        <p class="text-sm text-[var(--text-secondary)]">
          Add a new service or product to your catalog
        </p>
      </div>
      <div class="flex items-center gap-3">
        <select
          bind:value={status}
          class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm"
        >
          <option value="draft">Draft</option>
          <option value="active">Active</option>
        </select>
        <button class="btn-primary" disabled={isSaving} on:click={handleSave}>
          {#if isSaving}
            <Loader2 class="w-4 h-4 animate-spin" />
          {:else}
            <Save class="w-4 h-4" />
          {/if}
          <span>Save</span>
        </button>
      </div>
    </div>
  </header>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <!-- Main Content -->
    <div class="lg:col-span-2 space-y-6">
      <!-- Type Selection -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Item Type
        </h2>
        <div class="grid grid-cols-2 gap-4">
          <button
            class="type-card {type === 'service' ? 'selected' : ''}"
            on:click={() => (type = "service")}
          >
            <div class="type-icon service">
              <Briefcase class="w-6 h-6" />
            </div>
            <div>
              <p class="font-semibold text-[var(--text-primary)]">Service</p>
              <p class="text-xs text-[var(--text-tertiary)]">
                Consulting, design, etc.
              </p>
            </div>
          </button>
          <button
            class="type-card {type === 'product' ? 'selected' : ''}"
            on:click={() => (type = "product")}
          >
            <div class="type-icon product">
              <Package class="w-6 h-6" />
            </div>
            <div>
              <p class="font-semibold text-[var(--text-primary)]">Product</p>
              <p class="text-xs text-[var(--text-tertiary)]">
                Physical or digital
              </p>
            </div>
          </button>
        </div>
      </div>

      <!-- Basic Info -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Basic Information
        </h2>
        <div class="space-y-4">
          <!-- Name -->
          <div>
            <label
              for="catalog-name"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Name *</label
            >
            <input
              id="catalog-name"
              type="text"
              bind:value={name}
              placeholder="Enter item name"
              class="input-field"
            />
          </div>

          <!-- Slug -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label
                for="catalog-slug"
                class="text-sm font-medium text-[var(--text-secondary)]"
                >URL Slug</label
              >
              <label
                class="flex items-center gap-2 text-xs text-[var(--text-tertiary)]"
              >
                <input
                  id="catalog-auto-slug"
                  type="checkbox"
                  bind:checked={autoSlug}
                  class="rounded"
                />
                Auto-generate
              </label>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-[var(--text-tertiary)]">/catalog/</span>
              <input
                id="catalog-slug"
                type="text"
                bind:value={slug}
                disabled={autoSlug}
                placeholder="item-slug"
                class="input-field flex-1 {autoSlug ? 'opacity-60' : ''}"
              />
            </div>
          </div>

          <!-- Short Description -->
          <div>
            <label
              for="catalog-short-desc"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Short Description</label
            >
            <input
              id="catalog-short-desc"
              type="text"
              bind:value={shortDescription}
              placeholder="Brief description for cards and previews"
              maxlength="200"
              class="input-field"
            />
            <p class="text-xs text-[var(--text-tertiary)] mt-1">
              {shortDescription.length}/200
            </p>
          </div>

          <!-- Full Description -->
          <div>
            <label
              for="catalog-desc"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Full Description</label
            >
            <textarea
              id="catalog-desc"
              bind:value={description}
              placeholder="Detailed description of the item..."
              rows="5"
              class="input-field resize-none"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Pricing -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Pricing
        </h2>
        <div class="grid grid-cols-2 gap-4">
          <!-- Price -->
          <div>
            <label
              for="catalog-price"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Price</label
            >
            <div class="flex">
              <select
                bind:value={currency}
                class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-l-lg text-sm border-r-0"
              >
                {#each currencies as cur}
                  <option value={cur.code}>{cur.symbol} {cur.code}</option>
                {/each}
              </select>
              <input
                id="catalog-price"
                type="number"
                bind:value={price}
                placeholder="0.00"
                min="0"
                step="0.01"
                class="input-field flex-1 rounded-l-none"
              />
            </div>
          </div>

          <!-- Price Display -->
          <div>
            <label
              for="catalog-price-display"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Display Text (optional)</label
            >
            <input
              id="catalog-price-display"
              type="text"
              bind:value={priceDisplay}
              placeholder="From $99, Contact us, etc."
              class="input-field"
            />
          </div>
        </div>
      </div>

      <!-- Features -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-semibold text-[var(--text-primary)]">
            Features
          </h2>
          <button
            class="text-sm text-emerald-500 hover:text-emerald-400"
            on:click={addFeature}
          >
            <Plus class="w-4 h-4 inline" /> Add Feature
          </button>
        </div>
        <div class="space-y-2">
          {#each features as feature, i}
            <div class="flex items-center gap-2">
              <GripVertical
                class="w-4 h-4 text-[var(--text-tertiary)] cursor-grab"
              />
              <input
                type="text"
                bind:value={features[i]}
                placeholder="Feature description..."
                class="input-field flex-1"
              />
              <button
                class="p-2 text-[var(--text-tertiary)] hover:text-red-500"
                on:click={() => removeFeature(i)}
              >
                <X class="w-4 h-4" />
              </button>
            </div>
          {/each}
        </div>
      </div>

      <!-- Specifications (for products) -->
      {#if type === "product"}
        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-[var(--text-primary)]">
              Specifications
            </h2>
            <button
              class="text-sm text-emerald-500 hover:text-emerald-400"
              on:click={addSpec}
            >
              <Plus class="w-4 h-4 inline" /> Add Spec
            </button>
          </div>
          <div class="space-y-2">
            {#each specifications as spec, i}
              <div class="flex items-center gap-2">
                <input
                  type="text"
                  bind:value={specifications[i].key}
                  placeholder="Attribute (e.g., Weight)"
                  class="input-field flex-1"
                />
                <input
                  type="text"
                  bind:value={specifications[i].value}
                  placeholder="Value (e.g., 500g)"
                  class="input-field flex-1"
                />
                <button
                  class="p-2 text-[var(--text-tertiary)] hover:text-red-500"
                  on:click={() => removeSpec(i)}
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            {/each}
            {#if specifications.length === 0}
              <p class="text-sm text-[var(--text-tertiary)] text-center py-4">
                No specifications added
              </p>
            {/if}
          </div>
        </div>
      {/if}

      <!-- CTA -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Call to Action
        </h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label
              for="catalog-cta-text"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Button Text</label
            >
            <input
              id="catalog-cta-text"
              type="text"
              bind:value={ctaText}
              placeholder="Learn More, Contact Us, etc."
              class="input-field"
            />
          </div>
          <div>
            <label
              for="catalog-cta-url"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Button URL</label
            >
            <input
              id="catalog-cta-url"
              type="url"
              bind:value={ctaUrl}
              placeholder="https://..."
              class="input-field"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Sidebar -->
    <div class="space-y-6">
      <!-- Featured Image -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Featured Image
        </h2>
        {#if featuredImage}
          <div class="relative aspect-video rounded-lg overflow-hidden mb-3">
            <img
              src={featuredImage}
              alt="Featured"
              class="w-full h-full object-cover"
            />
            <button
              class="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white hover:bg-black/70"
              on:click={() => (featuredImage = "")}
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        {:else}
          <div
            class="aspect-video rounded-lg border-2 border-dashed border-[var(--border-default)] flex items-center justify-center mb-3"
          >
            <div class="text-center">
              <ImageIcon
                class="w-8 h-8 text-[var(--text-tertiary)] mx-auto mb-2"
              />
              <p class="text-sm text-[var(--text-tertiary)]">No image</p>
            </div>
          </div>
        {/if}
        <input
          type="url"
          bind:value={featuredImage}
          placeholder="Image URL..."
          class="input-field text-sm"
        />
      </div>

      <!-- Category -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Category
        </h2>
        <select bind:value={categoryId} class="input-field">
          <option value="">No category</option>
          {#each categories as cat}
            <option value={cat.id}>{cat.name}</option>
          {/each}
        </select>
      </div>

      <!-- Tags -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Tags
        </h2>
        <div class="flex flex-wrap gap-2 mb-3">
          {#each tags as tag}
            <span
              class="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs"
            >
              {tag}
              <button
                on:click={() => removeTag(tag)}
                class="hover:text-emerald-300"
              >
                <X class="w-3 h-3" />
              </button>
            </span>
          {/each}
        </div>
        <div class="flex gap-2">
          <input
            type="text"
            bind:value={newTag}
            placeholder="Add tag..."
            class="input-field flex-1 text-sm"
            on:keydown={(e) =>
              e.key === "Enter" && (e.preventDefault(), addTag())}
          />
          <button class="btn-secondary text-sm" on:click={addTag}>
            <Plus class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Gallery -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Gallery
        </h2>
        <div class="grid grid-cols-3 gap-2 mb-3">
          {#each images as img, i}
            <div
              class="relative aspect-square rounded-lg overflow-hidden group"
            >
              <img
                src={img}
                alt="Gallery {i}"
                class="w-full h-full object-cover"
              />
              <button
                class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                on:click={() => (images = images.filter((_, idx) => idx !== i))}
              >
                <Trash2 class="w-4 h-4 text-white" />
              </button>
            </div>
          {/each}
        </div>
        <input
          type="url"
          placeholder="Add image URL..."
          class="input-field text-sm"
          on:keydown={(e) => {
            if (e.key === "Enter") {
              handleImageUrl(e.currentTarget.value);
              e.currentTarget.value = "";
            }
          }}
        />
      </div>
    </div>
  </div>
</div>

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .input-field {
    width: 100%;
    padding: 0.625rem 0.875rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: 0.5rem;
    color: var(--text-primary);
    font-size: 0.875rem;
    transition: all 0.2s;
  }

  .input-field:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }

  .input-field::placeholder {
    color: var(--text-tertiary);
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #10b981, #14b8a6);
    color: white;
    font-weight: 600;
    font-size: 0.875rem;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
  }

  .btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
  }

  .btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.625rem;
    border-radius: 0.5rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .btn-secondary:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .type-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    border-radius: 0.75rem;
    border: 2px solid var(--border-default);
    background: var(--bg-surface);
    text-align: left;
    transition: all 0.2s;
  }

  .type-card:hover {
    border-color: var(--text-tertiary);
  }

  .type-card.selected {
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.05);
  }

  .type-icon {
    width: 3rem;
    height: 3rem;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .type-icon.service {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }

  .type-icon.product {
    background: rgba(139, 92, 246, 0.1);
    color: #8b5cf6;
  }
</style>
