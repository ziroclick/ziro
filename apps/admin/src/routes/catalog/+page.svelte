<script lang="ts">
  import { onMount } from "svelte";
  import { Package, Briefcase, FolderOpen, Tag } from "lucide-svelte";
  import { api } from "$lib/api/client";
  import { toastStore } from "$lib/stores/toast";
  import { goto } from "$app/navigation";
  import { CatalogListPage, CatalogItemCard } from "$lib/components/catalog";

  // Types
  interface CatalogItem {
    id: string;
    type: "service" | "product";
    name: string;
    slug: string;
    shortDescription: string;
    price?: number;
    priceDisplay?: string;
    currency: string;
    featuredImage?: string;
    category_name?: string;
    status: "draft" | "active" | "archived";
  }

  interface Category {
    id: string;
    name: string;
    slug: string;
    item_count: number;
  }

  interface Stats {
    totalItems: number;
    services: number;
    products: number;
    categories: number;
  }

  // State
  let isLoading = true;
  let items: CatalogItem[] = [];
  let categories: Category[] = [];
  let stats: Stats = { totalItems: 0, services: 0, products: 0, categories: 0 };

  // Filters
  let searchQuery = "";
  let selectedType: "all" | "service" | "product" = "all";
  let selectedCategory = "";
  let viewMode: "grid" | "list" = "grid";

  // Pagination
  let currentPage = 1;
  let totalItems = 0;
  let itemsPerPage = 12;

  // Computed
  $: hasMore = currentPage * itemsPerPage < totalItems;
  $: isEmpty = !isLoading && items.length === 0;
  $: formattedStats = [
    {
      label: "Total Items",
      value: stats.totalItems,
      icon: Package,
      color: "emerald",
    },
    {
      label: "Services",
      value: stats.services,
      icon: Briefcase,
      color: "blue",
    },
    {
      label: "Products",
      value: stats.products,
      icon: Package,
      color: "violet",
    },
    {
      label: "Categories",
      value: stats.categories,
      icon: FolderOpen,
      color: "amber",
    },
  ];

  // Load data
  async function loadData() {
    isLoading = true;
    try {
      const [statsRes, categoriesRes] = await Promise.all([
        api.get<{ stats: Stats }>("/catalog/stats"),
        api.get<{ categories: Category[] }>("/catalog/categories"),
      ]);

      stats = statsRes.stats;
      categories = categoriesRes.categories;

      await loadItems();
    } catch (error) {
      console.error("Load error:", error);
      toastStore.error("Failed to load catalog");
    } finally {
      isLoading = false;
    }
  }

  async function loadItems() {
    try {
      const params = new URLSearchParams();
      if (selectedType !== "all") params.set("type", selectedType);
      if (selectedCategory) params.set("category", selectedCategory);
      if (searchQuery) params.set("search", searchQuery);
      params.set("limit", itemsPerPage.toString());
      params.set("offset", ((currentPage - 1) * itemsPerPage).toString());

      const response = await api.get<{
        items: CatalogItem[];
        pagination: { total: number };
      }>(`/catalog/items?${params.toString()}`);

      items = response.items;
      totalItems = response.pagination.total;
    } catch (error) {
      console.error("Load items error:", error);
    }
  }

  // Handlers
  function handleSearch(e: CustomEvent<string>) {
    searchQuery = e.detail;
    currentPage = 1;
    loadItems();
  }

  function handleCreate() {
    goto("/catalog/new");
  }

  async function handleDelete(e: CustomEvent<{ id: string }>) {
    if (!confirm("Are you sure you want to archive this item?")) return;

    try {
      await api.delete(`/catalog/items/${e.detail.id}`);
      toastStore.success("Item archived");
      loadItems();
    } catch (error) {
      toastStore.error("Failed to archive item");
    }
  }

  function formatPrice(item: CatalogItem): string | undefined {
    if (item.price) {
      const symbol = item.currency === "USD" ? "$" : item.currency;
      return `${symbol}${item.price}`;
    }
    return item.priceDisplay;
  }

  // Reactive filter updates
  $: if (selectedType || selectedCategory !== undefined) {
    if (!isLoading) {
      currentPage = 1;
      loadItems();
    }
  }

  onMount(loadData);
</script>

<svelte:head>
  <title>Catalog | ZIRO Admin</title>
</svelte:head>

<CatalogListPage
  title="Catalog"
  subtitle="Services & Products showcase"
  icon={Package}
  accentColor="emerald"
  {isLoading}
  {isEmpty}
  emptyTitle="No items yet"
  emptySubtitle="Add your first service or product to get started"
  searchPlaceholder="Search catalog..."
  createLabel="Add Item"
  stats={formattedStats}
  bind:searchQuery
  bind:viewMode
  on:search={handleSearch}
  on:create={handleCreate}
>
  <!-- Custom Filters -->
  <svelte:fragment slot="filters">
    <!-- Type Filter -->
    <div
      class="flex items-center gap-1 bg-[rgba(255,255,255,0.05)] rounded-lg p-1"
    >
      <button
        class="px-3 py-1.5 rounded-md text-sm font-medium transition-colors {selectedType ===
        'all'
          ? 'bg-[rgba(255,255,255,0.1)] shadow-sm text-[var(--text-primary)]'
          : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}"
        on:click={() => (selectedType = "all")}
      >
        All
      </button>
      <button
        class="px-3 py-1.5 rounded-md text-sm font-medium transition-colors {selectedType ===
        'service'
          ? 'bg-[rgba(255,255,255,0.1)] shadow-sm text-blue-500'
          : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}"
        on:click={() => (selectedType = "service")}
      >
        Services
      </button>
      <button
        class="px-3 py-1.5 rounded-md text-sm font-medium transition-colors {selectedType ===
        'product'
          ? 'bg-[rgba(255,255,255,0.1)] shadow-sm text-violet-500'
          : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'}"
        on:click={() => (selectedType = "product")}
      >
        Products
      </button>
    </div>

    <!-- Category Filter -->
    {#if categories.length > 0}
      <select
        bind:value={selectedCategory}
        class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
      >
        <option value="">All Categories</option>
        {#each categories as cat}
          <option value={cat.slug}>{cat.name} ({cat.item_count})</option>
        {/each}
      </select>
    {/if}
  </svelte:fragment>

  <!-- Grid View -->
  <svelte:fragment slot="grid">
    {#each items as item (item.id)}
      <CatalogItemCard
        id={item.id}
        title={item.name}
        description={item.shortDescription}
        image={item.featuredImage}
        icon={item.type === "service" ? Briefcase : Package}
        status={item.status}
        type={item.type}
        price={formatPrice(item)}
        subtitle={item.category_name}
        href="/catalog/{item.id}"
        accentColor="emerald"
        on:delete={handleDelete}
      />
    {/each}
  </svelte:fragment>

  <!-- List View -->
  <svelte:fragment slot="list">
    {#each items as item (item.id)}
      <div
        class="flex items-center gap-4 p-4 hover:bg-[var(--bg-hover)] transition-colors border-b border-[var(--border-default)] last:border-b-0"
      >
        <!-- Image -->
        <div
          class="w-16 h-16 rounded-lg bg-[var(--bg-surface)] overflow-hidden flex-shrink-0"
        >
          {#if item.featuredImage}
            <img
              src={item.featuredImage}
              alt={item.name}
              class="w-full h-full object-cover"
            />
          {:else}
            <div class="w-full h-full flex items-center justify-center">
              {#if item.type === "service"}
                <Briefcase class="w-6 h-6 text-[var(--text-tertiary)]" />
              {:else}
                <Package class="w-6 h-6 text-[var(--text-tertiary)]" />
              {/if}
            </div>
          {/if}
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <h3 class="font-semibold text-[var(--text-primary)] truncate">
              {item.name}
            </h3>
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase {item.status ===
              'active'
                ? 'bg-green-500/15 text-green-500'
                : 'bg-yellow-500/15 text-yellow-500'}"
            >
              {item.status}
            </span>
            <span
              class="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase {item.type ===
              'service'
                ? 'bg-blue-500/15 text-blue-500'
                : 'bg-violet-500/15 text-violet-500'}"
            >
              {item.type}
            </span>
          </div>
          <p class="text-sm text-[var(--text-secondary)] truncate">
            {item.shortDescription || "No description"}
          </p>
        </div>

        <!-- Price -->
        <div class="text-right">
          {#if formatPrice(item)}
            <span class="text-lg font-semibold text-emerald-500">
              {formatPrice(item)}
            </span>
          {/if}
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2">
          <a
            href="/catalog/{item.id}"
            class="p-2 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Tag class="w-4 h-4" />
          </a>
        </div>
      </div>
    {/each}
  </svelte:fragment>

  <!-- Pagination -->
  <svelte:fragment slot="pagination">
    {#if totalItems > itemsPerPage}
      <div class="flex items-center justify-center gap-2 mt-8">
        <button
          class="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-sm disabled:opacity-50"
          disabled={currentPage === 1}
          on:click={() => {
            currentPage--;
            loadItems();
          }}
        >
          Previous
        </button>
        <span class="text-sm text-[var(--text-secondary)]">
          Page {currentPage} of {Math.ceil(totalItems / itemsPerPage)}
        </span>
        <button
          class="px-4 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-sm disabled:opacity-50"
          disabled={!hasMore}
          on:click={() => {
            currentPage++;
            loadItems();
          }}
        >
          Next
        </button>
      </div>
    {/if}
  </svelte:fragment>
</CatalogListPage>
