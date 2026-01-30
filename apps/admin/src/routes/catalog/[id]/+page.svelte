<script lang="ts">
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import { page } from "$app/stores";
    import {
        Package,
        Briefcase,
        ArrowLeft,
        Save,
        Image as ImageIcon,
        Plus,
        X,
        Trash2,
        Loader2,
        GripVertical,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";

    // Get ID from route
    $: itemId = $page.params.id;

    // Form state
    let isLoading = true;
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
    let isDeleting = false;
    let newTag = "";
    let categories: Array<{ id: string; name: string; slug: string }> = [];
    let autoSlug = false;

    // Currencies
    const currencies = [
        { code: "USD", symbol: "$", name: "US Dollar" },
        { code: "EUR", symbol: "€", name: "Euro" },
        { code: "GBP", symbol: "£", name: "British Pound" },
        { code: "MXN", symbol: "$", name: "Mexican Peso" },
    ];

    // Generate slug
    function generateSlug(text: string): string {
        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
    }

    $: if (autoSlug && name) {
        slug = generateSlug(name);
    }

    // Features
    function addFeature() {
        features = [...features, ""];
    }
    function removeFeature(index: number) {
        features = features.filter((_, i) => i !== index);
    }

    // Specifications
    function addSpec() {
        specifications = [...specifications, { key: "", value: "" }];
    }
    function removeSpec(index: number) {
        specifications = specifications.filter((_, i) => i !== index);
    }

    // Tags
    function addTag() {
        if (newTag.trim() && !tags.includes(newTag.trim())) {
            tags = [...tags, newTag.trim()];
            newTag = "";
        }
    }
    function removeTag(tag: string) {
        tags = tags.filter((t) => t !== tag);
    }

    // Load item
    async function loadItem() {
        isLoading = true;
        try {
            const [itemRes, catRes] = await Promise.all([
                api.get<{ item: any }>(`/catalog/items/${itemId}`),
                api.get<{
                    categories: Array<{
                        id: string;
                        name: string;
                        slug: string;
                    }>;
                }>("/catalog/categories"),
            ]);

            const item = itemRes.item;
            categories = catRes.categories || [];

            type = item.type || "service";
            name = item.name || "";
            slug = item.slug || "";
            shortDescription = item.shortDescription || "";
            description = item.description || "";
            price = item.price;
            priceDisplay = item.priceDisplay || "";
            currency = item.currency || "USD";
            categoryId = item.category_id || "";
            status = item.status || "draft";
            featuredImage = item.featuredImage || "";
            images = item.images || [];
            tags = item.tags || [];
            features = item.features?.length ? item.features : [""];
            specifications = item.specifications
                ? Object.entries(item.specifications).map(([k, v]) => ({
                      key: k,
                      value: v as string,
                  }))
                : [];
            ctaText = item.ctaText || "";
            ctaUrl = item.ctaUrl || "";
        } catch (error) {
            console.error("Load error:", error);
            toastStore.error("Failed to load item");
            goto("/catalog");
        } finally {
            isLoading = false;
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

            await api.put(`/catalog/items/${itemId}`, payload);
            toastStore.success("Item updated successfully");
            goto("/catalog");
        } catch (error) {
            console.error("Save error:", error);
            toastStore.error("Failed to save item");
        } finally {
            isSaving = false;
        }
    }

    // Delete item
    async function handleDelete() {
        if (!confirm("Are you sure you want to delete this item?")) return;

        isDeleting = true;
        try {
            await api.delete(`/catalog/items/${itemId}`);
            toastStore.success("Item deleted");
            goto("/catalog");
        } catch (error) {
            toastStore.error("Failed to delete item");
        } finally {
            isDeleting = false;
        }
    }

    onMount(loadItem);
</script>

<svelte:head>
    <title>Edit Item | ZIRO Admin</title>
</svelte:head>

{#if isLoading}
    <div class="flex items-center justify-center py-20">
        <Loader2 class="w-8 h-8 animate-spin text-emerald-500" />
    </div>
{:else}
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
                        Edit {type === "service" ? "Service" : "Product"}
                    </h1>
                    <p class="text-sm text-[var(--text-secondary)]">
                        {name || "Untitled"}
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <button
                        class="btn-danger"
                        disabled={isDeleting}
                        on:click={handleDelete}
                    >
                        {#if isDeleting}<Loader2
                                class="w-4 h-4 animate-spin"
                            />{:else}<Trash2 class="w-4 h-4" />{/if}
                        <span>Delete</span>
                    </button>
                    <select
                        bind:value={status}
                        class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm"
                    >
                        <option value="draft">Draft</option>
                        <option value="active">Active</option>
                    </select>
                    <button
                        class="btn-primary"
                        disabled={isSaving}
                        on:click={handleSave}
                    >
                        {#if isSaving}<Loader2
                                class="w-4 h-4 animate-spin"
                            />{:else}<Save class="w-4 h-4" />{/if}
                        <span>Save</span>
                    </button>
                </div>
            </div>
        </header>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Main Content -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Type -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Item Type
                    </h2>
                    <div class="grid grid-cols-2 gap-4">
                        <button
                            class="type-card {type === 'service'
                                ? 'selected'
                                : ''}"
                            on:click={() => (type = "service")}
                        >
                            <div class="type-icon service">
                                <Briefcase class="w-6 h-6" />
                            </div>
                            <div>
                                <p
                                    class="font-semibold text-[var(--text-primary)]"
                                >
                                    Service
                                </p>
                            </div>
                        </button>
                        <button
                            class="type-card {type === 'product'
                                ? 'selected'
                                : ''}"
                            on:click={() => (type = "product")}
                        >
                            <div class="type-icon product">
                                <Package class="w-6 h-6" />
                            </div>
                            <div>
                                <p
                                    class="font-semibold text-[var(--text-primary)]"
                                >
                                    Product
                                </p>
                            </div>
                        </button>
                    </div>
                </div>

                <!-- Basic Info -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Basic Information
                    </h2>
                    <div class="space-y-4">
                        <div>
                            <label
                                for="name"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Name *</label
                            >
                            <input
                                id="name"
                                type="text"
                                bind:value={name}
                                placeholder="Enter item name"
                                class="input-field"
                            />
                        </div>
                        <div>
                            <label
                                for="shortDesc"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Short Description</label
                            >
                            <input
                                id="shortDesc"
                                type="text"
                                bind:value={shortDescription}
                                placeholder="Brief description"
                                maxlength="200"
                                class="input-field"
                            />
                        </div>
                        <div>
                            <label
                                for="desc"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Full Description</label
                            >
                            <textarea
                                id="desc"
                                bind:value={description}
                                placeholder="Detailed description..."
                                rows="5"
                                class="input-field resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                <!-- Pricing -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Pricing
                    </h2>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label
                                for="price"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Price</label
                            >
                            <div class="flex">
                                <select
                                    bind:value={currency}
                                    class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-l-lg text-sm border-r-0"
                                >
                                    {#each currencies as cur}<option
                                            value={cur.code}
                                            >{cur.symbol} {cur.code}</option
                                        >{/each}
                                </select>
                                <input
                                    id="price"
                                    type="number"
                                    bind:value={price}
                                    placeholder="0.00"
                                    min="0"
                                    step="0.01"
                                    class="input-field flex-1 rounded-l-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label
                                for="priceDisplay"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Display Text</label
                            >
                            <input
                                id="priceDisplay"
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
                        <h2
                            class="text-sm font-semibold text-[var(--text-primary)]"
                        >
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
                                    class="w-4 h-4 text-[var(--text-tertiary)]"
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
                                    ><X class="w-4 h-4" /></button
                                >
                            </div>
                        {/each}
                    </div>
                </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-6">
                <!-- Featured Image -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Featured Image
                    </h2>
                    {#if featuredImage}
                        <div
                            class="relative aspect-video rounded-lg overflow-hidden mb-3"
                        >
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
                            <ImageIcon
                                class="w-8 h-8 text-[var(--text-tertiary)]"
                            />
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
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Category
                    </h2>
                    <select bind:value={categoryId} class="input-field">
                        <option value="">No category</option>
                        {#each categories as cat}<option value={cat.id}
                                >{cat.name}</option
                            >{/each}
                    </select>
                </div>

                <!-- Tags -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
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
                                    ><X class="w-3 h-3" /></button
                                >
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
                                e.key === "Enter" &&
                                (e.preventDefault(), addTag())}
                        />
                        <button class="btn-secondary text-sm" on:click={addTag}
                            ><Plus class="w-4 h-4" /></button
                        >
                    </div>
                </div>
            </div>
        </div>
    </div>
{/if}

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
    .btn-danger {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.625rem 1.25rem;
        border-radius: 0.75rem;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        color: #ef4444;
        font-weight: 600;
        font-size: 0.875rem;
        transition: all 0.2s;
    }
    .btn-danger:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.1);
        border-color: #ef4444;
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
