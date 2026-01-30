<script lang="ts">
    import { renderBlock } from "$lib/blocks";
    import AIWidgetPicker from "$lib/components/editor/AIWidgetPicker.svelte";
    import { Plus } from "lucide-svelte";

    // Initial mock blocks
    let blocks = [
        {
            type: "ziro:hero",
            props: {
                title: "AI Widget Editor Demo",
                subtitle:
                    "Click the button below to generate new sections using AI.",
                style: "gradient",
                cta: { text: "Try It Out", href: "#", variant: "secondary" },
            },
        },
    ];

    let isPickerOpen = false;

    function handleAddWidget(event: CustomEvent) {
        blocks = [...blocks, event.detail];
    }
</script>

<div class="bg-gray-50 min-h-screen pb-32">
    <!-- Render Blocks -->
    {#each blocks as block}
        <div class="relative group">
            <svelte:component this={renderBlock(block.type)} {...block.props} />
            <!-- Hover overlay for edit actions (concept) -->
            <div
                class="absolute inset-0 border-2 border-transparent group-hover:border-blue-400 pointer-events-none transition-colors"
            ></div>
        </div>
    {/each}

    <!-- Add Button -->
    <div class="container mx-auto px-4 py-8 flex justify-center">
        <button
            on:click={() => (isPickerOpen = true)}
            class="group flex flex-col items-center gap-2 p-8 rounded-2xl border-2 border-dashed border-gray-300 hover:border-purple-500 hover:bg-purple-50 transition-all w-full max-w-2xl"
        >
            <div
                class="bg-purple-100 text-purple-600 p-4 rounded-full group-hover:scale-110 transition-transform"
            >
                <Plus size={32} />
            </div>
            <span class="font-bold text-gray-600 group-hover:text-purple-700"
                >Add New Section</span
            >
            <span class="text-sm text-gray-400"
                >Describe what you want, and AI will build it.</span
            >
        </button>
    </div>

    <!-- AI Picker Modal -->
    <AIWidgetPicker
        isOpen={isPickerOpen}
        on:close={() => (isPickerOpen = false)}
        on:add={handleAddWidget}
    />
</div>
