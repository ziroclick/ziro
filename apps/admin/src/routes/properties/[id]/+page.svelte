<script lang="ts">
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import { page } from "$app/stores";
    import {
        Home,
        ArrowLeft,
        Save,
        Image as ImageIcon,
        Plus,
        X,
        MapPin,
        Bed,
        Bath,
        Square,
        Loader2,
        GripVertical,
        Trash2,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";

    // Get ID from route
    $: propertyId = $page.params.id;

    // Form state
    let isLoading = true;
    let title = "";
    let slug = "";
    let excerpt = "";
    let content = "";
    let status: "draft" | "published" = "draft";
    let featuredImage = "";

    // Property specific
    let price: number | null = null;
    let currency = "EUR";
    let location = "";
    let propertyType = "residential";
    let propertyStatus = "for-sale";
    let bedrooms: number | null = null;
    let bathrooms: number | null = null;
    let area: number | null = null;
    let areaUnit = "m2";
    let yearBuilt: number | null = null;
    let features: string[] = [""];
    let virtualTourUrl = "";

    // UI State
    let isSaving = false;
    let isDeleting = false;
    let autoSlug = false;

    // Currencies
    const currencies = [
        { code: "EUR", symbol: "€", name: "Euro" },
        { code: "USD", symbol: "$", name: "US Dollar" },
        { code: "GBP", symbol: "£", name: "British Pound" },
    ];

    // Property Types
    const propertyTypes = [
        { value: "residential", label: "Residential" },
        { value: "commercial", label: "Commercial" },
        { value: "land", label: "Land" },
        { value: "industrial", label: "Industrial" },
    ];

    // Property Statuses
    const propertyStatuses = [
        { value: "for-sale", label: "For Sale" },
        { value: "for-rent", label: "For Rent" },
        { value: "sold", label: "Sold" },
        { value: "rented", label: "Rented" },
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

    $: if (autoSlug && title) {
        slug = generateSlug(title);
    }

    // Add/remove features
    function addFeature() {
        features = [...features, ""];
    }

    function removeFeature(index: number) {
        features = features.filter((_, i) => i !== index);
    }

    // Load property
    async function loadProperty() {
        isLoading = true;
        try {
            const response = await api.get<{ data: any }>(
                `/properties/${propertyId}`,
            );
            const prop = response.data;

            title = prop.title || "";
            slug = prop.slug || "";
            excerpt = prop.excerpt || "";
            content = prop.content?.[0]?.props?.text || "";
            status = prop.status || "draft";
            featuredImage = prop.featuredImage || "";

            // Property data
            if (prop.property) {
                price = prop.property.price;
                currency = prop.property.currency || "EUR";
                location = prop.property.location || "";
                propertyType = prop.property.type || "residential";
                propertyStatus = prop.property.status || "for-sale";
                bedrooms = prop.property.bedrooms;
                bathrooms = prop.property.bathrooms;
                area = prop.property.area;
                areaUnit = prop.property.areaUnit || "m2";
                yearBuilt = prop.property.yearBuilt;
                features = prop.property.features?.length
                    ? prop.property.features
                    : [""];
                virtualTourUrl = prop.property.virtualTourUrl || "";
            }
        } catch (error) {
            console.error("Load error:", error);
            toastStore.error("Failed to load property");
            goto("/properties");
        } finally {
            isLoading = false;
        }
    }

    // Save property
    async function handleSave() {
        if (!title.trim()) {
            toastStore.error("Title is required");
            return;
        }

        isSaving = true;

        try {
            const payload = {
                title: title.trim(),
                slug,
                excerpt: excerpt.trim(),
                content: content
                    ? [
                          {
                              id: "text-1",
                              type: "paragraph",
                              props: { text: content },
                          },
                      ]
                    : undefined,
                status,
                featuredImage: featuredImage || undefined,
                price: price || undefined,
                currency,
                location: location.trim() || undefined,
                type: propertyType,
                propertyStatus,
                bedrooms: bedrooms || undefined,
                bathrooms: bathrooms || undefined,
                area: area || undefined,
                areaUnit,
                yearBuilt: yearBuilt || undefined,
                features: features.filter((f) => f.trim()),
                virtualTourUrl: virtualTourUrl.trim() || undefined,
            };

            await api.put(`/properties/${propertyId}`, payload);
            toastStore.success("Property updated successfully");
            goto("/properties");
        } catch (error) {
            console.error("Save error:", error);
            toastStore.error("Failed to save property");
        } finally {
            isSaving = false;
        }
    }

    // Delete property
    async function handleDelete() {
        if (!confirm("Are you sure you want to delete this property?")) return;

        isDeleting = true;
        try {
            await api.delete(`/properties/${propertyId}`);
            toastStore.success("Property deleted");
            goto("/properties");
        } catch (error) {
            toastStore.error("Failed to delete property");
        } finally {
            isDeleting = false;
        }
    }

    onMount(loadProperty);
</script>

<svelte:head>
    <title>Edit Property | ZIRO Admin</title>
</svelte:head>

{#if isLoading}
    <div class="flex items-center justify-center py-20">
        <Loader2 class="w-8 h-8 animate-spin text-amber-500" />
    </div>
{:else}
    <div class="max-w-4xl mx-auto">
        <!-- Header -->
        <header class="mb-8">
            <div class="flex items-center gap-4">
                <a
                    href="/properties"
                    class="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
                >
                    <ArrowLeft class="w-5 h-5" />
                </a>
                <div class="flex-1">
                    <h1 class="text-2xl font-bold text-[var(--text-primary)]">
                        Edit Property
                    </h1>
                    <p class="text-sm text-[var(--text-secondary)]">
                        {title || "Untitled"}
                    </p>
                </div>
                <div class="flex items-center gap-3">
                    <button
                        class="btn-danger"
                        disabled={isDeleting}
                        on:click={handleDelete}
                    >
                        {#if isDeleting}
                            <Loader2 class="w-4 h-4 animate-spin" />
                        {:else}
                            <Trash2 class="w-4 h-4" />
                        {/if}
                        <span>Delete</span>
                    </button>
                    <select
                        bind:value={status}
                        class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm"
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                    </select>
                    <button
                        class="btn-primary"
                        disabled={isSaving}
                        on:click={handleSave}
                    >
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
                                for="title"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Title *</label
                            >
                            <input
                                id="title"
                                type="text"
                                bind:value={title}
                                placeholder="e.g. Modern Villa in Costa del Sol"
                                class="input-field"
                            />
                        </div>

                        <div>
                            <div
                                class="flex items-center justify-between mb-1.5"
                            >
                                <label
                                    for="slug"
                                    class="text-sm font-medium text-[var(--text-secondary)]"
                                    >URL Slug</label
                                >
                                <label
                                    class="flex items-center gap-2 text-xs text-[var(--text-tertiary)]"
                                >
                                    <input
                                        type="checkbox"
                                        bind:checked={autoSlug}
                                        class="rounded"
                                    />
                                    Auto-generate
                                </label>
                            </div>
                            <div class="flex items-center gap-2">
                                <span
                                    class="text-sm text-[var(--text-tertiary)]"
                                    >/properties/</span
                                >
                                <input
                                    id="slug"
                                    type="text"
                                    bind:value={slug}
                                    disabled={autoSlug}
                                    placeholder="property-slug"
                                    class="input-field flex-1 {autoSlug
                                        ? 'opacity-60'
                                        : ''}"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                for="excerpt"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Short Description</label
                            >
                            <textarea
                                id="excerpt"
                                bind:value={excerpt}
                                placeholder="Brief description for listings..."
                                rows="2"
                                class="input-field resize-none"
                            ></textarea>
                        </div>

                        <div>
                            <label
                                for="content"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Full Description</label
                            >
                            <textarea
                                id="content"
                                bind:value={content}
                                placeholder="Detailed property description..."
                                rows="5"
                                class="input-field resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                <!-- Property Details -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Property Details
                    </h2>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label
                                for="propertyType"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Type</label
                            >
                            <select
                                id="propertyType"
                                bind:value={propertyType}
                                class="input-field"
                            >
                                {#each propertyTypes as type}
                                    <option value={type.value}
                                        >{type.label}</option
                                    >
                                {/each}
                            </select>
                        </div>

                        <div>
                            <label
                                for="propertyStatus"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Status</label
                            >
                            <select
                                id="propertyStatus"
                                bind:value={propertyStatus}
                                class="input-field"
                            >
                                {#each propertyStatuses as s}
                                    <option value={s.value}>{s.label}</option>
                                {/each}
                            </select>
                        </div>

                        <div>
                            <label
                                for="bedrooms"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Bedrooms</label
                            >
                            <div class="flex items-center gap-2">
                                <Bed
                                    class="w-4 h-4 text-[var(--text-tertiary)]"
                                />
                                <input
                                    id="bedrooms"
                                    type="number"
                                    bind:value={bedrooms}
                                    min="0"
                                    placeholder="0"
                                    class="input-field"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                for="bathrooms"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Bathrooms</label
                            >
                            <div class="flex items-center gap-2">
                                <Bath
                                    class="w-4 h-4 text-[var(--text-tertiary)]"
                                />
                                <input
                                    id="bathrooms"
                                    type="number"
                                    bind:value={bathrooms}
                                    min="0"
                                    step="0.5"
                                    placeholder="0"
                                    class="input-field"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                for="area"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Area</label
                            >
                            <div class="flex">
                                <input
                                    id="area"
                                    type="number"
                                    bind:value={area}
                                    min="0"
                                    placeholder="0"
                                    class="input-field flex-1 rounded-r-none"
                                />
                                <select
                                    bind:value={areaUnit}
                                    class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-r-lg text-sm border-l-0"
                                >
                                    <option value="m2">m²</option>
                                    <option value="ft2">ft²</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label
                                for="yearBuilt"
                                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                                >Year Built</label
                            >
                            <input
                                id="yearBuilt"
                                type="number"
                                bind:value={yearBuilt}
                                min="1800"
                                max="2030"
                                placeholder="2020"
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
                            class="text-sm text-amber-500 hover:text-amber-400"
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
                                    placeholder="e.g. Swimming Pool, Garden, Garage..."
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
                            <div class="text-center">
                                <ImageIcon
                                    class="w-8 h-8 text-[var(--text-tertiary)] mx-auto mb-2"
                                />
                                <p class="text-sm text-[var(--text-tertiary)]">
                                    No image
                                </p>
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

                <!-- Pricing -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Pricing
                    </h2>
                    <div class="flex">
                        <select
                            bind:value={currency}
                            class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-l-lg text-sm border-r-0"
                        >
                            {#each currencies as cur}
                                <option value={cur.code}
                                    >{cur.symbol} {cur.code}</option
                                >
                            {/each}
                        </select>
                        <input
                            type="number"
                            bind:value={price}
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                            class="input-field flex-1 rounded-l-none"
                        />
                    </div>
                </div>

                <!-- Location -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Location
                    </h2>
                    <div class="flex items-center gap-2">
                        <MapPin class="w-4 h-4 text-[var(--text-tertiary)]" />
                        <input
                            type="text"
                            bind:value={location}
                            placeholder="e.g. Madrid, Spain"
                            class="input-field flex-1"
                        />
                    </div>
                </div>

                <!-- Virtual Tour -->
                <div class="card p-6">
                    <h2
                        class="text-sm font-semibold text-[var(--text-primary)] mb-4"
                    >
                        Virtual Tour
                    </h2>
                    <input
                        type="url"
                        bind:value={virtualTourUrl}
                        placeholder="https://..."
                        class="input-field text-sm"
                    />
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
        border-color: #f59e0b;
        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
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
        background: linear-gradient(135deg, #f59e0b, #ea580c);
        color: white;
        font-weight: 600;
        font-size: 0.875rem;
        transition: all 0.2s;
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.25);
    }

    .btn-primary:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(245, 158, 11, 0.35);
    }

    .btn-primary:disabled {
        opacity: 0.6;
        cursor: not-allowed;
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

    .btn-danger:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
</style>
