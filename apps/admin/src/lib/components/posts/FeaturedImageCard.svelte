<script lang="ts">
    /**
     * FeaturedImageCard Component
     * Collapsible card for featured image upload/preview
     */
    import { createEventDispatcher } from "svelte";
    import {
        Image as ImageIcon,
        ChevronUp,
        ChevronDown,
        Upload,
        Trash2,
    } from "lucide-svelte";

    export let featuredImage: string | null = null;
    export let isUploading = false;

    let isExpanded = false;

    const dispatch = createEventDispatcher<{
        upload: File;
        remove: void;
    }>();

    function handleFileChange(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files?.length) {
            dispatch("upload", input.files[0]);
        }
    }
</script>

<div class="card">
    <button class="header" on:click={() => (isExpanded = !isExpanded)}>
        <div class="header-left">
            <div class="icon-wrapper">
                <ImageIcon class="icon" />
            </div>
            <div>
                <span class="title">Featured Image</span>
                <span class="subtitle"
                    >{featuredImage ? "1 image" : "None"}</span
                >
            </div>
        </div>
        {#if isExpanded}
            <ChevronUp class="chevron" />
        {:else}
            <ChevronDown class="chevron" />
        {/if}
    </button>

    {#if isExpanded}
        <div class="content">
            {#if featuredImage}
                <div class="image-preview">
                    <img src={featuredImage} alt="Featured" class="image" />
                    <button
                        class="remove-btn"
                        on:click={() => dispatch("remove")}
                    >
                        <Trash2 class="remove-icon" />
                    </button>
                </div>
            {:else}
                <label class="upload-zone">
                    <Upload class="upload-icon" />
                    <span class="upload-text">Click to upload image</span>
                    <span class="upload-hint">PNG, JPG up to 5MB</span>
                    <input
                        type="file"
                        accept="image/*"
                        class="file-input"
                        on:change={handleFileChange}
                        disabled={isUploading}
                    />
                </label>
            {/if}
        </div>
    {/if}
</div>

<style>
    .card {
        background: var(--bg-card);
        border: 1px solid var(--border-default);
        border-radius: 1rem;
        overflow: hidden;
    }

    .header {
        width: 100%;
        padding: 1rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        text-align: left;
        background: transparent;
        border: none;
        cursor: pointer;
        transition: background 0.2s;
    }

    .header:hover {
        background: var(--bg-hover);
    }

    .header-left {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .icon-wrapper {
        width: 2rem;
        height: 2rem;
        border-radius: 0.5rem;
        background: rgba(236, 72, 153, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
    }

    :global(.icon-wrapper .icon) {
        width: 1rem;
        height: 1rem;
        color: #ec4899;
    }

    .title {
        font-weight: 500;
        color: var(--text-primary);
    }

    .subtitle {
        font-size: 0.75rem;
        color: var(--text-tertiary);
        margin-left: 0.5rem;
    }

    :global(.chevron) {
        width: 1rem;
        height: 1rem;
        color: var(--text-tertiary);
    }

    .content {
        padding: 0 1rem 1rem;
        border-top: 1px solid var(--border-default);
    }

    .image-preview {
        position: relative;
        margin-top: 1rem;
    }

    .image {
        width: 100%;
        height: 12rem;
        object-fit: cover;
        border-radius: 0.75rem;
    }

    .remove-btn {
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        padding: 0.5rem;
        background: #ef4444;
        color: white;
        border: none;
        border-radius: 0.5rem;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s;
    }

    .image-preview:hover .remove-btn {
        opacity: 1;
    }

    :global(.remove-icon) {
        width: 1rem;
        height: 1rem;
    }

    .upload-zone {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        margin-top: 1rem;
        border: 2px dashed var(--border-default);
        border-radius: 0.75rem;
        cursor: pointer;
        transition: all 0.2s;
    }

    .upload-zone:hover {
        border-color: #8b5cf6;
        background: rgba(139, 92, 246, 0.05);
    }

    :global(.upload-icon) {
        width: 2rem;
        height: 2rem;
        color: var(--text-tertiary);
        margin-bottom: 0.5rem;
    }

    .upload-text {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }

    .upload-hint {
        font-size: 0.75rem;
        color: var(--text-tertiary);
        margin-top: 0.25rem;
    }

    .file-input {
        display: none;
    }
</style>
