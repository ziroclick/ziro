<script lang="ts">
    import { onMount } from "svelte";
    import {
        Home,
        DollarSign,
        Bed,
        Bath,
        Square,
        MapPin,
        Archive,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";
    import { goto } from "$app/navigation";
    import { CatalogListPage, CatalogItemCard } from "$lib/components/catalog";

    // Types
    interface Property {
        id: string;
        slug: string;
        title: string;
        excerpt: string;
        featuredImage?: string;
        status: "draft" | "published";
        property: {
            price: number | null;
            currency: string;
            location: string | null;
            type: string | null;
            status: string;
            bedrooms: number | null;
            bathrooms: number | null;
            area: number | null;
            areaUnit: string;
        };
    }

    interface Stats {
        total: number;
        forSale: number;
        forRent: number;
        sold: number;
    }

    // State
    let isLoading = true;
    let properties: Property[] = [];
    let stats: Stats = { total: 0, forSale: 0, forRent: 0, sold: 0 };

    // Filters
    let searchQuery = "";
    let selectedType = "";
    let selectedStatus = "";
    let viewMode: "grid" | "list" = "grid";

    // Pagination
    let currentPage = 1;
    let totalItems = 0;
    let itemsPerPage = 12;

    // Computed
    $: isEmpty = !isLoading && properties.length === 0;
    $: hasMore = currentPage * itemsPerPage < totalItems;
    $: formattedStats = [
        { label: "Total", value: stats.total, icon: Home, color: "amber" },
        {
            label: "For Sale",
            value: stats.forSale,
            icon: DollarSign,
            color: "green",
        },
        { label: "For Rent", value: stats.forRent, icon: Home, color: "blue" },
        { label: "Sold", value: stats.sold, icon: Archive, color: "gray" },
    ];

    // Load data
    async function loadData() {
        isLoading = true;
        try {
            await loadProperties();
        } catch (error) {
            console.error("Load error:", error);
            toastStore.error("Failed to load properties");
        } finally {
            isLoading = false;
        }
    }

    async function loadProperties() {
        try {
            const params = new URLSearchParams();
            if (selectedType) params.set("type", selectedType);
            if (selectedStatus) params.set("status", selectedStatus);
            if (searchQuery) params.set("search", searchQuery);
            params.set("page", currentPage.toString());
            params.set("perPage", itemsPerPage.toString());

            const response = await api.get<{
                data: Property[];
                meta: { total: number };
            }>(`/properties?${params.toString()}`);

            properties = response.data;
            totalItems = response.meta?.total || 0;

            // Calculate stats
            stats = {
                total: totalItems,
                forSale: properties.filter(
                    (p) => p.property?.status === "for-sale",
                ).length,
                forRent: properties.filter(
                    (p) => p.property?.status === "for-rent",
                ).length,
                sold: properties.filter((p) => p.property?.status === "sold")
                    .length,
            };
        } catch (error) {
            console.error("Load properties error:", error);
        }
    }

    // Handlers
    function handleSearch(e: CustomEvent<string>) {
        searchQuery = e.detail;
        currentPage = 1;
        loadProperties();
    }

    function handleCreate() {
        goto("/properties/new");
    }

    async function handleDelete(e: CustomEvent<{ id: string }>) {
        if (!confirm("Are you sure you want to delete this property?")) return;

        try {
            await api.delete(`/properties/${e.detail.id}`);
            toastStore.success("Property deleted");
            loadProperties();
        } catch (error) {
            toastStore.error("Failed to delete property");
        }
    }

    function formatPrice(price: number | null, currency: string): string {
        if (!price) return "Price on request";
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency,
        }).format(price);
    }

    function getPropertyMeta(
        prop: Property,
    ): { icon: typeof Bed; label: string }[] {
        const meta: { icon: typeof Bed; label: string }[] = [];
        if (prop.property?.bedrooms) {
            meta.push({ icon: Bed, label: `${prop.property.bedrooms}` });
        }
        if (prop.property?.bathrooms) {
            meta.push({ icon: Bath, label: `${prop.property.bathrooms}` });
        }
        if (prop.property?.area) {
            meta.push({
                icon: Square,
                label: `${prop.property.area} ${prop.property.areaUnit || "m²"}`,
            });
        }
        return meta;
    }

    // Reactive filter updates
    $: if (selectedType !== undefined || selectedStatus !== undefined) {
        if (!isLoading) {
            currentPage = 1;
            loadProperties();
        }
    }

    onMount(loadData);
</script>

<svelte:head>
    <title>Properties | ZIRO Admin</title>
</svelte:head>

<CatalogListPage
    title="Properties"
    subtitle="Real estate listings"
    icon={Home}
    accentColor="amber"
    {isLoading}
    {isEmpty}
    emptyTitle="No properties yet"
    emptySubtitle="Add your first property listing"
    searchPlaceholder="Search properties..."
    createLabel="New Property"
    stats={formattedStats}
    bind:searchQuery
    bind:viewMode
    on:search={handleSearch}
    on:create={handleCreate}
>
    <!-- Custom Filters -->
    <svelte:fragment slot="filters">
        <!-- Type Filter -->
        <select
            bind:value={selectedType}
            class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
        >
            <option value="">All Types</option>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="land">Land</option>
        </select>

        <!-- Status Filter -->
        <select
            bind:value={selectedStatus}
            class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
        >
            <option value="">All Status</option>
            <option value="for-sale">For Sale</option>
            <option value="for-rent">For Rent</option>
            <option value="sold">Sold</option>
        </select>
    </svelte:fragment>

    <!-- Grid View -->
    <svelte:fragment slot="grid">
        {#each properties as prop (prop.id)}
            <CatalogItemCard
                id={prop.id}
                title={prop.title}
                subtitle={prop.property?.location || ""}
                description={prop.excerpt}
                image={prop.featuredImage}
                icon={Home}
                status={prop.property?.status || "for-sale"}
                price={formatPrice(
                    prop.property?.price,
                    prop.property?.currency || "EUR",
                )}
                meta={getPropertyMeta(prop)}
                href="/properties/{prop.id}"
                accentColor="amber"
                on:delete={handleDelete}
            />
        {/each}
    </svelte:fragment>

    <!-- List View -->
    <svelte:fragment slot="list">
        {#each properties as prop (prop.id)}
            <div
                class="flex items-center gap-4 p-4 hover:bg-[var(--bg-hover)] transition-colors border-b border-[var(--border-default)] last:border-b-0"
            >
                <!-- Image -->
                <div
                    class="w-20 h-16 rounded-lg bg-[var(--bg-surface)] overflow-hidden flex-shrink-0"
                >
                    {#if prop.featuredImage}
                        <img
                            src={prop.featuredImage}
                            alt={prop.title}
                            class="w-full h-full object-cover"
                        />
                    {:else}
                        <div
                            class="w-full h-full flex items-center justify-center"
                        >
                            <Home class="w-6 h-6 text-[var(--text-tertiary)]" />
                        </div>
                    {/if}
                </div>

                <!-- Info -->
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <h3
                            class="font-semibold text-[var(--text-primary)] truncate"
                        >
                            {prop.title}
                        </h3>
                        <span
                            class="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase {prop
                                .property?.status === 'for-sale'
                                ? 'bg-green-500/15 text-green-500'
                                : prop.property?.status === 'for-rent'
                                  ? 'bg-blue-500/15 text-blue-500'
                                  : 'bg-gray-500/15 text-gray-500'}"
                        >
                            {prop.property?.status?.replace("-", " ") ||
                                "For Sale"}
                        </span>
                    </div>
                    <p class="text-sm text-[var(--text-secondary)] truncate">
                        {prop.property?.location || "No location"}
                    </p>
                </div>

                <!-- Price -->
                <div class="text-right">
                    <span class="text-lg font-semibold text-amber-500">
                        {formatPrice(
                            prop.property?.price,
                            prop.property?.currency || "EUR",
                        )}
                    </span>
                </div>

                <!-- Actions -->
                <div class="flex items-center gap-2">
                    <a
                        href="/properties/{prop.id}"
                        class="p-2 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                        <MapPin class="w-4 h-4" />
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
                        loadProperties();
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
                        loadProperties();
                    }}
                >
                    Next
                </button>
            </div>
        {/if}
    </svelte:fragment>
</CatalogListPage>
