<script lang="ts">
    import { page } from "$app/stores";
    import { editorStore } from "$lib/stores/editor";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import SectionList from "$lib/components/editor/SectionList.svelte";
    import LivePreview from "$lib/components/editor/LivePreview.svelte";
    import SectionPicker from "$lib/components/editor/SectionPicker.svelte";
    import {
        Save,
        Sparkles,
        Loader2,
        ArrowLeft,
        Code,
        Wand2,
        Plus,
    } from "lucide-svelte";

    // Load page ID
    $: editorStore.setPageId($page.params.id || "");

    let showAiPrompt = false;
    let showSectionPicker = false;
    let aiPrompt = "";
    let isSaving = false;

    async function handleSave() {
        isSaving = true;

        // Use default title or generic one if not set
        const title = $page.params.id || "Untitled Page";

        const success = await editorStore.savePage(title);

        if (success) {
            // Optional: Redirect or refresh specific parts if needed
            // alert("Changes saved successfully!");
        }

        isSaving = false;
    }

    function handleAddSection(event: CustomEvent<any>) {
        const template = event.detail;

        // Add as a new HTML section
        editorStore.addSection({
            type: "ziro:html",
            title: template.title,
            content: template.content,
            isAiGenerated: false,
        });

        showSectionPicker = false;
    }
</script>

<div class="h-screen flex flex-col bg-[var(--bg-base)]">
    <!-- Topbar -->
    <header
        class="h-14 bg-white/80 backdrop-blur-md border-b border-[var(--border-default)] flex items-center justify-between px-4 sticky top-0 z-50"
    >
        <div class="flex items-center gap-4">
            <a
                href="/pages"
                class="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
                <ArrowLeft class="w-5 h-5" />
            </a>
            <div class="h-6 w-px bg-[var(--border-default)]"></div>
            <h1 class="font-semibold text-sm">
                Editing Page <span class="text-[var(--text-tertiary)] ml-1"
                    >/{$page.params.id}</span
                >
            </h1>
        </div>

        <div class="flex items-center gap-2">
            <LiquidButton size="sm" variant="ghost">
                <Code class="w-4 h-4 mr-2" /> Code
            </LiquidButton>
            <LiquidButton
                size="sm"
                variant="primary"
                on:click={handleSave}
                disabled={isSaving}
            >
                {#if isSaving}
                    <Loader2 class="w-4 h-4 mr-2 animate-spin" /> Saving...
                {:else}
                    <Save class="w-4 h-4 mr-2" /> Save Changes
                {/if}
            </LiquidButton>
        </div>
    </header>

    <div class="flex-1 flex overflow-hidden relative">
        <!-- Left: Section List -->
        <div
            class="flex flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] w-64"
        >
            <div
                class="p-4 border-b border-[var(--border-default)] flex justify-between items-center"
            >
                <span class="font-semibold text-sm">Sections</span>
                <button
                    class="p-1 hover:bg-gray-100 rounded text-blue-600 transition-colors"
                    on:click={() => (showSectionPicker = true)}
                    title="Add Section"
                >
                    <Plus class="w-5 h-5" />
                </button>
            </div>
            <div class="flex-1 overflow-y-auto">
                <SectionList />
            </div>
            <div class="p-4 border-t border-[var(--border-default)]">
                <LiquidButton
                    className="w-full"
                    size="sm"
                    variant="secondary"
                    on:click={() => (showSectionPicker = true)}
                >
                    <Plus class="w-4 h-4 mr-2" /> Add Section
                </LiquidButton>
            </div>
        </div>

        <!-- Center: Preview -->
        <LivePreview />

        <!-- Right: Context Panel (AI / Settings) -->
        <div
            class="w-80 border-l border-[var(--border-default)] bg-[var(--bg-surface)] p-4 overflow-y-auto"
        >
            {#if $editorStore.selectedSectionId}
                {@const selectedSection = $editorStore.sections.find(
                    (s) => s.id === $editorStore.selectedSectionId,
                )}
                <div class="space-y-6">
                    <div class="flex items-center justify-between">
                        <h3 class="font-semibold">
                            Edit {selectedSection?.title}
                        </h3>
                    </div>

                    <!-- AI Generator Panel -->
                    <GlassCard className="space-y-4" padding="p-4">
                        <div
                            class="flex items-center gap-2 text-violet-600 font-medium"
                        >
                            <Sparkles class="w-4 h-4" /> AI Generator
                        </div>
                        <p class="text-xs text-[var(--text-secondary)]">
                            Describe how this section should look.
                        </p>
                        <textarea
                            bind:value={aiPrompt}
                            placeholder="e.g. A 3-column pricing table with blue highlights..."
                            class="w-full bg-[var(--bg-base)] rounded-lg p-2 text-sm border border-[var(--border-default)] min-h-[100px]"
                        ></textarea>
                        <LiquidButton
                            className="w-full"
                            size="sm"
                            disabled={$editorStore.isGenerating || !aiPrompt}
                            on:click={() =>
                                selectedSection &&
                                editorStore.generateSectionContent(
                                    selectedSection.id,
                                    aiPrompt,
                                )}
                        >
                            {#if $editorStore.isGenerating}
                                <Loader2 class="w-4 h-4 animate-spin mr-2" /> Generating...
                            {:else}
                                <Wand2 class="w-4 h-4 mr-2" /> Generate HTML
                            {/if}
                        </LiquidButton>
                    </GlassCard>

                    <div class="space-y-2">
                        <label
                            for="raw-html-editor"
                            class="text-xs font-medium text-[var(--text-secondary)]"
                            >Raw HTML</label
                        >
                        <textarea
                            id="raw-html-editor"
                            value={selectedSection?.content}
                            on:input={(e) =>
                                selectedSection &&
                                editorStore.updateSectionContent(
                                    selectedSection.id,
                                    e.currentTarget.value,
                                )}
                            class="w-full h-[300px] font-mono text-xs bg-gray-900 text-green-400 p-2 rounded-lg resize-none"
                        ></textarea>
                    </div>
                </div>
            {:else}
                <div
                    class="h-full flex flex-col items-center justify-center text-center text-[var(--text-tertiary)]"
                >
                    <Sparkles class="w-8 h-8 mb-4 opacity-50" />
                    <p class="text-sm">
                        Select a section to edit <br />or generate with AI
                    </p>
                    <button
                        class="mt-4 text-blue-600 hover:underline text-sm"
                        on:click={() => (showSectionPicker = true)}
                        >+ Add New Section</button
                    >
                </div>
            {/if}
        </div>
    </div>

    <!-- Modals -->
    {#if showSectionPicker}
        <SectionPicker
            on:select={handleAddSection}
            on:close={() => (showSectionPicker = false)}
        />
    {/if}
</div>
