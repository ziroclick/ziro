<script lang="ts">
    /**
     * WidgetPicker - Visual catalog of available widgets
     * Fetches from /api/widgets and displays as a grid
     */
    import { createEventDispatcher, onMount } from "svelte";
    import { X, Loader2, Sparkles } from "lucide-svelte";
    import * as LucideIcons from "lucide-svelte";

    interface WidgetDefinition {
        type: string;
        name: string;
        description?: string;
        category: string;
        icon?: string;
        defaultProps: Record<string, any>;
    }

    export let isOpen = false;
    export let apiBase = "";

    const dispatch = createEventDispatcher();

    let widgets: WidgetDefinition[] = [];
    let loading = true;
    let error = "";
    let selectedCategory: string | null = null;

    const CATEGORY_LABELS: Record<string, string> = {
        layout: "Layout",
        content: "Content",
        media: "Media",
        interactive: "Interactive",
        commerce: "Commerce",
        form: "Forms",
    };

    const CATEGORY_COLORS: Record<string, string> = {
        layout: "bg-blue-100 text-blue-700",
        content: "bg-green-100 text-green-700",
        media: "bg-orange-100 text-orange-700",
        interactive: "bg-purple-100 text-purple-700",
        commerce: "bg-pink-100 text-pink-700",
        form: "bg-yellow-100 text-yellow-700",
    };

    onMount(async () => {
        await loadWidgets();
    });

    async function loadWidgets() {
        loading = true;
        error = "";

        try {
            const response = await fetch(`${apiBase}/api/widgets`);
            const data = await response.json();

            if (data.success) {
                widgets = data.data;
            } else {
                error = data.error || "Failed to load widgets";
            }
        } catch (e) {
            error = "Network error loading widgets";
            console.error(e);
        } finally {
            loading = false;
        }
    }

    function selectWidget(widget: WidgetDefinition) {
        dispatch("select", {
            type: widget.type,
            props: { ...widget.defaultProps },
        });
        close();
    }

    function close() {
        isOpen = false;
        dispatch("close");
    }

    function openAIPicker() {
        dispatch("openai");
        close();
    }

    // Get unique categories from widgets
    $: categories = [...new Set(widgets.map((w) => w.category))];

    // Filter widgets by category
    $: filteredWidgets = selectedCategory
        ? widgets.filter((w) => w.category === selectedCategory)
        : widgets;

    // Dynamic icon component
    function getIcon(iconName: string | undefined) {
        if (!iconName) return null;
        return (LucideIcons as any)[iconName] || null;
    }
</script>

{#if isOpen}
    <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        role="dialog"
        aria-modal="true"
    >
        <div
            class="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        >
            <!-- Header -->
            <div
                class="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
            >
                <div>
                    <h2 class="font-bold text-lg text-gray-900">Add Widget</h2>
                    <p class="text-sm text-gray-500">
                        Choose a widget to add to your page
                    </p>
                </div>
                <div class="flex items-center gap-2">
                    <button
                        on:click={openAIPicker}
                        class="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
                    >
                        <Sparkles size={16} />
                        Generate with AI
                    </button>
                    <button
                        on:click={close}
                        class="text-gray-400 hover:text-gray-600 transition-colors p-2"
                    >
                        <X size={24} />
                    </button>
                </div>
            </div>

            <!-- Category Filter -->
            <div
                class="px-4 py-3 border-b border-gray-100 flex gap-2 flex-wrap"
            >
                <button
                    on:click={() => (selectedCategory = null)}
                    class="px-3 py-1.5 rounded-full text-sm font-medium transition-colors {selectedCategory ===
                    null
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}"
                >
                    All
                </button>
                {#each categories as category}
                    <button
                        on:click={() => (selectedCategory = category)}
                        class="px-3 py-1.5 rounded-full text-sm font-medium transition-colors {selectedCategory ===
                        category
                            ? 'bg-gray-900 text-white'
                            : `${CATEGORY_COLORS[category] || 'bg-gray-100 text-gray-600'} hover:opacity-80`}"
                    >
                        {CATEGORY_LABELS[category] || category}
                    </button>
                {/each}
            </div>

            <!-- Content -->
            <div class="flex-1 overflow-y-auto p-4">
                {#if loading}
                    <div class="flex items-center justify-center h-64">
                        <Loader2
                            size={32}
                            class="animate-spin text-purple-500"
                        />
                    </div>
                {:else if error}
                    <div class="flex items-center justify-center h-64">
                        <div class="text-center">
                            <p class="text-red-500 mb-2">{error}</p>
                            <button
                                on:click={loadWidgets}
                                class="text-purple-600 hover:underline text-sm"
                            >
                                Try again
                            </button>
                        </div>
                    </div>
                {:else}
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {#each filteredWidgets as widget}
                            {@const IconComponent = getIcon(widget.icon)}
                            <button
                                on:click={() => selectWidget(widget)}
                                class="group p-4 border-2 border-gray-100 rounded-xl hover:border-purple-300 hover:shadow-lg transition-all text-left bg-white"
                            >
                                <div class="flex items-start gap-3">
                                    <div
                                        class="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center group-hover:bg-purple-100 transition-colors shrink-0"
                                    >
                                        {#if IconComponent}
                                            <svelte:component
                                                this={IconComponent}
                                                size={20}
                                                class="text-gray-600 group-hover:text-purple-600 transition-colors"
                                            />
                                        {:else}
                                            <div
                                                class="w-4 h-4 bg-gray-300 rounded group-hover:bg-purple-400"
                                            ></div>
                                        {/if}
                                    </div>
                                    <div class="min-w-0">
                                        <h3
                                            class="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors truncate"
                                        >
                                            {widget.name}
                                        </h3>
                                        {#if widget.description}
                                            <p
                                                class="text-xs text-gray-500 mt-1 line-clamp-2"
                                            >
                                                {widget.description}
                                            </p>
                                        {/if}
                                        <span
                                            class="inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium {CATEGORY_COLORS[
                                                widget.category
                                            ] || 'bg-gray-100 text-gray-600'}"
                                        >
                                            {CATEGORY_LABELS[widget.category] ||
                                                widget.category}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        {/each}
                    </div>

                    {#if filteredWidgets.length === 0}
                        <div class="text-center py-12 text-gray-500">
                            No widgets found in this category.
                        </div>
                    {/if}
                {/if}
            </div>
        </div>
    </div>
{/if}
