<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import { SECTION_TEMPLATES } from "$lib/templates/sections";
    import { X } from "lucide-svelte";

    export let isOpen = false;

    const dispatch = createEventDispatcher<{
        select: (typeof SECTION_TEMPLATES)[number];
        close: void;
    }>();
</script>

{#if isOpen}
    <div
        class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
        <div
            class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        >
            <!-- Header -->
            <div
                class="flex items-center justify-between p-6 border-b border-gray-100"
            >
                <div>
                    <h2 class="text-xl font-bold text-gray-900">Add Section</h2>
                    <p class="text-sm text-gray-500 mt-1">
                        Choose a pre-built section to add to your page
                    </p>
                </div>
                <button
                    on:click={() => dispatch("close")}
                    class="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 hover:text-gray-900"
                >
                    <X class="w-5 h-5" />
                </button>
            </div>

            <!-- Grid -->
            <div class="flex-1 overflow-y-auto p-6 bg-gray-50/50">
                <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {#each SECTION_TEMPLATES as template}
                        <button
                            on:click={() => dispatch("select", template)}
                            class="group text-left bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-blue-500 hover:ring-2 hover:ring-blue-500/20 transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            <!-- Preview Placeholder (could be image later) -->
                            <div
                                class="aspect-video bg-gray-100 relative overflow-hidden flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors"
                            >
                                {#if template.type === "hero"}
                                    <div
                                        class="w-2/3 h-1/3 bg-current rounded opacity-20 transform -translate-y-2"
                                    ></div>
                                    <div
                                        class="absolute bottom-8 w-1/3 h-2 bg-current rounded opacity-20"
                                    ></div>
                                {:else if template.type === "features"}
                                    <div
                                        class="grid grid-cols-3 gap-2 p-4 w-full opacity-20"
                                    >
                                        <div
                                            class="aspect-square bg-current rounded"
                                        ></div>
                                        <div
                                            class="aspect-square bg-current rounded"
                                        ></div>
                                        <div
                                            class="aspect-square bg-current rounded"
                                        ></div>
                                    </div>
                                {:else if template.type === "pricing"}
                                    <div
                                        class="flex gap-2 p-8 w-full items-end justify-center opacity-20"
                                    >
                                        <div
                                            class="w-8 h-16 bg-current rounded"
                                        ></div>
                                        <div
                                            class="w-8 h-24 bg-current rounded"
                                        ></div>
                                        <div
                                            class="w-8 h-16 bg-current rounded"
                                        ></div>
                                    </div>
                                {:else}
                                    <span class="text-4xl opacity-20">Aa</span>
                                {/if}
                            </div>

                            <div class="p-4">
                                <div
                                    class="flex items-center justify-between mb-1"
                                >
                                    <span
                                        class="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 uppercase tracking-wider"
                                    >
                                        {template.type}
                                    </span>
                                </div>
                                <h3
                                    class="font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors"
                                >
                                    {template.title}
                                </h3>
                                <p class="text-sm text-gray-500 line-clamp-2">
                                    Pre-built {template.type} section template.
                                </p>
                            </div>
                        </button>
                    {/each}
                </div>
            </div>
        </div>
    </div>
{/if}
