<script lang="ts">
    import { fade, scale } from "svelte/transition";
    import {
        X,
        Copy,
        Trash2,
        Save,
        ExternalLink,
        Loader2,
        Image,
        FileText,
        Video,
        Music,
    } from "lucide-svelte";
    import { mediaStore } from "$lib/stores/media";
    import { toastStore } from "$lib/stores/toast";
    import type { Media } from "@ziro/types";

    export let media: Media;
    export let onClose: () => void;

    let isSaving = false;
    let isDeleting = false;

    // Local edit state
    let formData = {
        filename: media.filename || "",
        alt: media.alt || "",
        caption: media.caption || "",
        title: media.title || "", // Note: API might not support title yet, but UI can show it
    };

    function copyUrl() {
        if (media.url) {
            navigator.clipboard.writeText(media.url);
            toastStore.success("URL copied to clipboard");
        }
    }

    async function handleSave() {
        isSaving = true;
        const success = await mediaStore.update(media.id, {
            filename: formData.filename,
            alt: formData.alt,
            caption: formData.caption,
            // title: formData.title // Uncomment if API supports title
        });
        isSaving = false;

        if (success) {
            toastStore.success("Media updated");
            onClose();
        }
    }

    async function handleDelete() {
        if (
            confirm(
                "Are you sure you want to delete this file? This cannot be undone.",
            )
        ) {
            isDeleting = true;
            const success = await mediaStore.delete(media.id);
            isDeleting = false;

            if (success) {
                toastStore.success("File deleted");
                onClose();
            }
        }
    }

    function formatBytes(bytes: number): string {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    }
</script>

<div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    role="dialog"
    aria-modal="true"
>
    <!-- Backdrop -->
    <div
        class="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        role="presentation"
        on:click={onClose}
        on:keydown={(e) => e.key === "Escape" && onClose()}
        transition:fade={{ duration: 200 }}
    ></div>

    <!-- Modal -->
    <div
        class="relative bg-[var(--bg-base)] w-full max-w-5xl h-full max-h-[85vh] rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
        transition:scale={{ duration: 200, start: 0.95 }}
    >
        <!-- Close Button Mobile -->
        <button
            class="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full md:hidden"
            on:click={onClose}
        >
            <X class="w-5 h-5" />
        </button>

        <!-- Preview Section (Left/Top) -->
        <div
            class="w-full md:w-2/3 bg-[var(--bg-surface)] flex items-center justify-center p-8 relative overflow-hidden group border-b md:border-b-0 md:border-r border-[var(--border-default)]"
        >
            <!-- Background Checkerboard for transparency -->
            <div
                class="absolute inset-0 opacity-10"
                style="background-image: radial-gradient(#808080 1px, transparent 1px); background-size: 20px 20px;"
            ></div>

            {#if media.type === "image" && media.url}
                <img
                    src={media.url}
                    alt={media.alt || media.filename}
                    class="max-w-full max-h-full object-contain shadow-lg rounded-lg relative z-10"
                />
            {:else if media.type === "video" && media.url}
                <video
                    src={media.url}
                    controls
                    class="max-w-full max-h-full rounded-lg shadow-lg relative z-10"
                >
                    <track
                        kind="captions"
                        label="English Captions"
                        srclang="en"
                    />
                </video>
            {:else}
                <div
                    class="flex flex-col items-center justify-center text-[var(--text-tertiary)] relative z-10"
                >
                    {#if media.type === "image"}
                        <Image class="w-24 h-24 mb-4 opacity-50" />
                    {:else if media.type === "video"}
                        <Video class="w-24 h-24 mb-4 opacity-50" />
                    {:else if media.type === "audio"}
                        <Music class="w-24 h-24 mb-4 opacity-50" />
                    {:else}
                        <FileText class="w-24 h-24 mb-4 opacity-50" />
                    {/if}
                    <p class="text-lg font-medium capitalize">
                        {media.type} File
                    </p>
                </div>
            {/if}

            <!-- Quick Actions Overlay -->
            <div
                class="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20"
            >
                {#if media.url}
                    <a
                        href={media.url}
                        target="_blank"
                        class="btn-secondary bg-white/90 backdrop-blur text-black shadow-lg hover:bg-white text-xs py-1.5 h-8"
                    >
                        <ExternalLink class="w-3.5 h-3.5 mr-1.5" /> Open
                    </a>
                    <button
                        class="btn-secondary bg-white/90 backdrop-blur text-black shadow-lg hover:bg-white text-xs py-1.5 h-8"
                        on:click={copyUrl}
                    >
                        <Copy class="w-3.5 h-3.5 mr-1.5" /> Copy Link
                    </button>
                {/if}
            </div>
        </div>

        <!-- Details/Edit Section (Right/Bottom) -->
        <div class="w-full md:w-1/3 flex flex-col h-full bg-[var(--bg-base)]">
            <!-- Header -->
            <div
                class="p-4 border-b border-[var(--border-default)] flex items-center justify-between"
            >
                <h3 class="font-semibold truncate pr-4" title={media.filename}>
                    {media.filename}
                </h3>
                <button
                    class="btn-icon btn-ghost hidden md:flex"
                    on:click={onClose}
                >
                    <X class="w-5 h-5" />
                </button>
            </div>

            <!-- Scrollable Info -->
            <div class="flex-1 overflow-y-auto p-4 space-y-6">
                <!-- File Info -->
                <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span
                            class="block text-[var(--text-tertiary)] text-xs mb-1"
                            >Type</span
                        >
                        <span class="font-medium capitalize"
                            >{media.mimeType || media.type}</span
                        >
                    </div>
                    <div>
                        <span
                            class="block text-[var(--text-tertiary)] text-xs mb-1"
                            >Size</span
                        >
                        <span class="font-medium"
                            >{formatBytes(media.size)}</span
                        >
                    </div>
                    <div>
                        <span
                            class="block text-[var(--text-tertiary)] text-xs mb-1"
                            >Dimensions</span
                        >
                        <span class="font-medium"
                            >{media.width
                                ? `${media.width} x ${media.height}`
                                : "-"}</span
                        >
                    </div>
                    <div>
                        <span
                            class="block text-[var(--text-tertiary)] text-xs mb-1"
                            >Uploaded</span
                        >
                        <span class="font-medium"
                            >{new Date(
                                media.createdAt,
                            ).toLocaleDateString()}</span
                        >
                    </div>
                </div>

                <hr class="border-[var(--border-default)]" />

                <!-- Edit Form -->
                <div class="space-y-4">
                    <div class="space-y-2">
                        <label for="filename" class="text-sm font-medium"
                            >Filename</label
                        >
                        <input
                            type="text"
                            id="filename"
                            class="input w-full"
                            bind:value={formData.filename}
                        />
                    </div>

                    <div class="space-y-2">
                        <label for="alt" class="text-sm font-medium"
                            >Alt Text</label
                        >
                        <input
                            type="text"
                            id="alt"
                            class="input w-full"
                            bind:value={formData.alt}
                            placeholder="Describe the image..."
                        />
                        <p class="text-xs text-[var(--text-tertiary)]">
                            Important for accessibility and SEO.
                        </p>
                    </div>

                    <div class="space-y-2">
                        <label for="caption" class="text-sm font-medium"
                            >Caption</label
                        >
                        <textarea
                            id="caption"
                            class="input w-full h-20 resize-none py-2"
                            bind:value={formData.caption}
                            placeholder="Add a caption..."
                        ></textarea>
                    </div>
                </div>
            </div>

            <!-- Footer Actions -->
            <div
                class="p-4 border-t border-[var(--border-default)] flex items-center justify-between gap-4 bg-[var(--bg-surface)]"
            >
                <button
                    class="btn-ghost text-[var(--error)] hover:bg-[var(--error)]/10"
                    on:click={handleDelete}
                    disabled={isDeleting}
                >
                    {#if isDeleting}
                        <Loader2 class="w-4 h-4 animate-spin" />
                    {:else}
                        <Trash2 class="w-4 h-4 mr-2" />
                        Delete
                    {/if}
                </button>

                <button
                    class="btn-primary"
                    on:click={handleSave}
                    disabled={isSaving}
                >
                    {#if isSaving}
                        <Loader2 class="w-4 h-4 animate-spin" />
                    {:else}
                        <Save class="w-4 h-4 mr-2" />
                        Save Changes
                    {/if}
                </button>
            </div>
        </div>
    </div>
</div>
