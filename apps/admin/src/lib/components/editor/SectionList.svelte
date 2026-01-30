<script lang="ts">
    import { editorStore } from "$lib/stores/editor";
    import SectionPicker from "./SectionPicker.svelte";
    import { Plus, GripVertical, Trash2, Wand2, Hash } from "lucide-svelte";

    // Drag and drop not fully implemented for simplicity in this artifact
    let showPicker = false;

    function handleAddSection(e: CustomEvent) {
        const template = e.detail;
        editorStore.addSection(template.type, template.content);
    }
</script>

<div
    class="w-64 border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col h-full backdrop-blur-sm"
>
    <div class="p-4 border-b border-[var(--border-default)]">
        <div class="flex items-center gap-2">
            <Hash class="w-4 h-4 text-[var(--text-tertiary)]" />
            <h2
                class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider"
            >
                Page Sections
            </h2>
        </div>
    </div>

    <div class="flex-1 overflow-y-auto p-2 space-y-2">
        {#each $editorStore.sections as section, i}
            <button
                class="w-full flex items-center gap-2 p-3 rounded-lg text-left transition-all group relative border
          {$editorStore.selectedSectionId === section.id
                    ? 'bg-blue-50/50 dark:bg-blue-900/20 text-blue-600 border-blue-200 shadow-sm'
                    : 'hover:bg-[var(--bg-hover)] text-[var(--text-primary)] border-transparent'}"
                on:click={() => editorStore.selectSection(section.id)}
            >
                <span
                    class="text-[10px] text-[var(--text-tertiary)] font-mono w-4"
                    >{i + 1}</span
                >
                <GripVertical
                    class="w-4 h-4 text-[var(--text-tertiary)] cursor-move opacity-30 group-hover:opacity-100 transition-opacity"
                />
                <span class="flex-1 text-sm font-medium truncate"
                    >{section.title}</span
                >

                {#if section.isAiGenerated}
                    <div title="AI Generated">
                        <Wand2 class="w-3 h-3 text-purple-500" />
                    </div>
                {/if}

                <button
                    class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-red-50 text-red-500 transition-all"
                    on:click|stopPropagation={() =>
                        editorStore.removeSection(section.id)}
                    title="Remove Section"
                >
                    <Trash2 class="w-3 h-3" />
                </button>
            </button>
        {/each}

        {#if $editorStore.sections.length === 0}
            <div class="text-center py-8 px-4 text-[var(--text-tertiary)]">
                <p class="text-xs">No sections yet.</p>
                <p class="text-xs mt-1">Add one to get started.</p>
            </div>
        {/if}
    </div>

    <div
        class="p-4 border-t border-[var(--border-default)] bg-[var(--bg-surface)]"
    >
        <button
            class="w-full py-2.5 px-3 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-lg text-sm font-medium hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:shadow-md transition-all flex items-center justify-center gap-2 group"
            on:click={() => (showPicker = true)}
        >
            <div
                class="bg-[var(--bg-hover)] rounded-full p-0.5 group-hover:bg-[var(--accent-primary)] group-hover:text-white transition-colors"
            >
                <Plus class="w-3 h-3" />
            </div>
            Add New Section
        </button>
    </div>
</div>

<SectionPicker
    isOpen={showPicker}
    on:close={() => (showPicker = false)}
    on:select={handleAddSection}
/>
