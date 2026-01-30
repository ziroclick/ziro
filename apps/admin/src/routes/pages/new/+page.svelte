<script lang="ts">
    import {
        Save,
        Eye,
        Settings,
        Image,
        Search,
        Plus,
        X,
        PanelRight,
        ArrowLeft,
        FileText,
    } from "lucide-svelte";
    import TipTapEditor from "$lib/components/editor/TipTapEditor.svelte";
    import { pagesStore } from "$lib/stores";
    import { goto } from "$app/navigation";
    import { toastStore } from "$lib/stores/toast";
    import type { Post } from "@ziro/types";

    let title = "";
    let content = "";
    let contentHtml = "";
    let isSaving = false;
    let status: "draft" | "published" | "scheduled" = "draft";
    let showSidebar = true;
    let featuredImage: string | null = null;
    let publishDate = "";
    let seoTitle = "";
    let seoDescription = "";
    let template = "";
    let parentId = "";

    const templates = [
        { id: "", name: "Default" },
        { id: "home", name: "Homepage" },
        { id: "about", name: "About Us" },
        { id: "contact", name: "Contact" },
        { id: "services", name: "Services" },
        { id: "landing", name: "Landing Page" },
    ];

    async function handleSave() {
        if (!title.trim()) {
            toastStore.error("Please enter a title");
            return;
        }

        isSaving = true;

        try {
            const page = await pagesStore.create({
                title: title.trim(),
                content: contentHtml || content,
                status,
                template: template || undefined,
                parentId: parentId || undefined,
            } as Partial<Post>);

            if (page) {
                toastStore.success("Page created successfully!");
                goto(`/pages/${page.id}`);
            } else {
                toastStore.error("Failed to create page");
            }
        } catch (error) {
            toastStore.error("An error occurred while saving");
            console.error(error);
        } finally {
            isSaving = false;
        }
    }
</script>

<svelte:head>
    <title>New Page | ZIRO Admin</title>
</svelte:head>

<div class="h-full flex flex-col bg-[var(--bg-base)]">
    <!-- Header -->
    <header
        class="h-14 flex items-center justify-between px-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)] backdrop-blur-md z-10"
    >
        <div class="flex items-center gap-4">
            <a href="/pages" class="btn-icon btn-ghost" title="Back">
                <ArrowLeft class="w-5 h-5" />
            </a>
            <div class="flex items-center gap-2">
                <FileText class="w-4 h-4 text-[var(--text-secondary)]" />
                <span class="text-sm font-medium">New Page</span>
                <span class="text-sm text-[var(--text-tertiary)]">
                    {status === "draft"
                        ? "Draft"
                        : status === "scheduled"
                          ? "Scheduled"
                          : "Published"}
                </span>
                {#if isSaving}
                    <span
                        class="text-xs text-[var(--text-tertiary)] animate-pulse"
                        >Saving...</span
                    >
                {/if}
            </div>
        </div>

        <div class="flex items-center gap-2">
            <button
                class="btn-ghost text-sm hidden sm:flex"
                title="Preview"
                disabled
            >
                <Eye class="w-4 h-4 mr-2" />
                Preview
            </button>
            <button
                class="btn-primary text-sm"
                on:click={handleSave}
                disabled={isSaving}
            >
                <Save class="w-4 h-4 mr-2" />
                {status === "draft" ? "Save Draft" : "Publish"}
            </button>
            <div class="w-px h-6 bg-[var(--border-default)] mx-2"></div>
            <button
                class="btn-icon btn-ghost {showSidebar
                    ? 'bg-[var(--bg-elevated)]'
                    : ''}"
                on:click={() => (showSidebar = !showSidebar)}
                title="Toggle Settings"
            >
                <PanelRight class="w-5 h-5" />
            </button>
        </div>
    </header>

    <!-- Editor Area -->
    <div class="flex-1 flex overflow-hidden">
        <!-- Main Editor -->
        <div class="flex-1 overflow-y-auto">
            <div class="max-w-3xl mx-auto py-12 px-8 space-y-8">
                <!-- Title -->
                <input
                    type="text"
                    placeholder="Page Title"
                    class="w-full text-4xl md:text-5xl font-bold bg-transparent border-none outline-none placeholder:text-[var(--text-tertiary)]"
                    bind:value={title}
                />

                <!-- TipTap WYSIWYG Editor -->
                {#await import('$lib/components/editor/TipTapEditor.svelte') then { default: TipTapEditor }}
                    <div class="prose prose-lg dark:prose-invert max-w-none">
                        <svelte:component
                            this={TipTapEditor}
                            {content}
                            placeholder="Start writing your page content..."
                            on:update={(e) => {
                                contentHtml = e.detail.html;
                                content = e.detail.html;
                            }}
                        />
                    </div>
                {:catch}
                    <textarea
                        placeholder="Start writing..."
                        class="w-full min-h-[500px] bg-transparent border-none outline-none resize-none text-lg leading-relaxed font-serif"
                        bind:value={content}
                    ></textarea>
                {/await}
            </div>
        </div>

        <!-- Sidebar -->
        {#if showSidebar}
            <aside
                class="w-80 border-l border-[var(--border-default)] bg-[var(--bg-surface)] overflow-y-auto transition-all duration-300"
            >
                <div class="p-5 space-y-8">
                    <!-- Publish Settings -->
                    <div class="space-y-4">
                        <h3
                            class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                            Publishing
                        </h3>
                        <div class="space-y-3">
                            <div>
                                <label
                                    for="page-status"
                                    class="text-sm font-medium block mb-1.5"
                                    >Status</label
                                >
                                <select
                                    id="page-status"
                                    class="input"
                                    bind:value={status}
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                    <option value="scheduled">Scheduled</option>
                                </select>
                            </div>
                            {#if status === "scheduled"}
                                <div class="animate-in slide-in-from-top-2">
                                    <label
                                        for="page-publish-date"
                                        class="text-sm font-medium block mb-1.5"
                                        >Publish Date</label
                                    >
                                    <input
                                        id="page-publish-date"
                                        type="datetime-local"
                                        class="input"
                                        bind:value={publishDate}
                                    />
                                </div>
                            {/if}
                        </div>
                    </div>

                    <hr class="border-[var(--border-default)]" />

                    <!-- Template -->
                    <div class="space-y-4">
                        <h3
                            class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                            Template
                        </h3>
                        <div>
                            <select
                                id="page-template"
                                class="input"
                                bind:value={template}
                            >
                                {#each templates as tmpl}
                                    <option value={tmpl.id}>{tmpl.name}</option>
                                {/each}
                            </select>
                        </div>
                    </div>

                    <hr class="border-[var(--border-default)]" />

                    <!-- Featured Image -->
                    <div class="space-y-4">
                        <h3
                            class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                            Featured Image
                        </h3>
                        {#if featuredImage}
                            <div class="relative group">
                                <img
                                    src={featuredImage}
                                    alt="Featured"
                                    class="w-full rounded-lg border border-[var(--border-default)]"
                                />
                                <button
                                    class="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    on:click={() => (featuredImage = null)}
                                >
                                    <X class="w-4 h-4" />
                                </button>
                            </div>
                        {:else}
                            <button
                                class="w-full h-32 border-2 border-dashed border-[var(--border-default)] rounded-lg flex flex-col items-center justify-center text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-all bg-[var(--bg-base)] hover:bg-[var(--bg-surface)]"
                            >
                                <Image class="w-6 h-6 mb-2" />
                                <span class="text-sm font-medium"
                                    >Add Image</span
                                >
                            </button>
                        {/if}
                    </div>

                    <hr class="border-[var(--border-default)]" />

                    <!-- SEO -->
                    <div class="space-y-4">
                        <h3
                            class="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                            SEO
                        </h3>
                        <div class="space-y-3">
                            <div>
                                <label
                                    for="page-seo-title"
                                    class="text-sm font-medium block mb-1.5"
                                    >Meta Title</label
                                >
                                <input
                                    id="page-seo-title"
                                    type="text"
                                    class="input"
                                    bind:value={seoTitle}
                                    placeholder={title || "Page title"}
                                />
                                <div
                                    class="text-xs text-[var(--text-tertiary)] mt-1 text-right"
                                >
                                    {seoTitle.length || title.length}/60
                                </div>
                            </div>
                            <div>
                                <label
                                    for="page-seo-desc"
                                    class="text-sm font-medium block mb-1.5"
                                    >Meta Description</label
                                >
                                <textarea
                                    id="page-seo-desc"
                                    class="input min-h-[100px] resize-y"
                                    bind:value={seoDescription}
                                    placeholder="Brief description for search engines..."
                                ></textarea>
                                <div
                                    class="text-xs text-[var(--text-tertiary)] mt-1 text-right"
                                >
                                    {seoDescription.length}/160
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        {/if}
    </div>
</div>
