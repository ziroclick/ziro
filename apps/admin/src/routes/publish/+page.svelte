<script lang="ts">
    import { onMount } from "svelte";
    import { fade } from "svelte/transition";
    import { socialStore, PLATFORM_SPECS, canPublish } from "$lib/stores";
    import type { Platform } from "$lib/stores";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import UniversalPreviews from "$lib/components/social/UniversalPreviews.svelte";
    import {
        Send,
        Image as ImageIcon,
        Loader2,
        Sparkles,
        X,
        Wand2,
        Twitter,
        Linkedin,
        Instagram,
        Facebook,
        Video,
        Youtube,
        Globe,
        MessageCircle,
        Hash,
    } from "lucide-svelte";

    import BlueskyConnectModal from "$lib/components/social/modals/BlueskyConnectModal.svelte";

    // State
    let title = "";
    let content = "";
    let mediaFiles: File[] = [];
    let mediaUrls: string[] = [];
    let isGenerating = false;

    // Smart Slug
    $: slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    // Platform Icons Mapping
    const platformIcons: Record<string, any> = {
        twitter: Twitter,
        linkedin: Linkedin,
        instagram: Instagram,
        facebook: Facebook,
        tiktok: Video,
        youtube: Youtube,
        bluesky: Globe,
        threads: MessageCircle,
        pinterest: ImageIcon,
    };

    // Platform Data Preparation
    // We want to show ALL platforms, indicating which are connected.
    $: platforms = Object.entries(PLATFORM_SPECS).map(([id, spec]) => {
        const account = $socialStore.accounts.find(
            (a) => a.platform === id && a.connected,
        );
        return {
            id,
            name: spec.name,
            color: spec.color,
            connected: !!account,
            icon: platformIcons[id as Platform] || Globe,
        };
    });

    onMount(async () => {
        await socialStore.fetchAccounts();
    });

    // Handle Image Upload
    function handleFileSelect(e: Event) {
        const input = e.target as HTMLInputElement;
        if (input.files?.length) {
            const file = input.files[0];
            mediaFiles = [...mediaFiles, file];
            const url = URL.createObjectURL(file);
            mediaUrls = [...mediaUrls, url];
            // Sync with social store if needed, or just handle locally for now
            // socialStore.addMedia(file);
        }
    }

    function removeMedia(index: number) {
        mediaFiles = mediaFiles.filter((_, i) => i !== index);
        URL.revokeObjectURL(mediaUrls[index]);
        mediaUrls = mediaUrls.filter((_, i) => i !== index);
    }

    // Connection State
    let showBlueskyModal = false;

    async function handleConnect(e: CustomEvent<Platform>) {
        const platform = e.detail;
        if (platform === "bluesky") {
            showBlueskyModal = true;
            return;
        }
        await socialStore.connectAccount(platform);
    }

    async function handlePublish() {
        // Logic to trigger publish via socialStore
        // For now we just alert or call store methods
        alert("Publishing to selected platforms...");
    }
</script>

<!-- Bluesky Connect Modal -->
{#if showBlueskyModal}
    <BlueskyConnectModal
        on:close={() => (showBlueskyModal = false)}
        on:success={() => (showBlueskyModal = false)}
    />
{/if}

<div class="max-w-[1600px] mx-auto p-6 space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div class="space-y-1">
            <h1
                class="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-violet-600"
            >
                Universal Compose
            </h1>
            <p class="text-[var(--text-secondary)]">
                Create once, publish everywhere.
            </p>
        </div>
        <div class="flex gap-3">
            <LiquidButton variant="secondary">Save Draft</LiquidButton>
            <LiquidButton variant="primary" on:click={handlePublish}>
                <Send class="w-4 h-4 mr-2" /> Publish All
            </LiquidButton>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <!-- Editor Column (Left) -->
        <div class="lg:col-span-5 space-y-6">
            <GlassCard className="space-y-6 relative overflow-hidden">
                <!-- AI Overlay -->
                {#if isGenerating}
                    <div
                        class="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center"
                    >
                        <div class="text-center">
                            <Loader2
                                class="w-8 h-8 animate-spin text-violet-500 mx-auto"
                            />
                            <p class="text-sm font-medium mt-2 text-violet-600">
                                Refining content...
                            </p>
                        </div>
                    </div>
                {/if}

                <GlossInput
                    label="Post Title (for Web)"
                    placeholder="My Awesome Post"
                    bind:value={title}
                />

                <div class="space-y-1.5">
                    <div class="flex items-center justify-between">
                        <label
                            for="publish-content"
                            class="text-xs font-medium text-[var(--text-secondary)] ml-1"
                            >Content</label
                        >
                        <button
                            class="text-xs flex items-center gap-1 text-violet-500 hover:text-violet-600 transition-colors"
                            on:click={() => (isGenerating = !isGenerating)}
                        >
                            <Wand2 class="w-3 h-3" /> AI Enhance
                        </button>
                    </div>
                    <textarea
                        id="publish-content"
                        bind:value={content}
                        class="w-full rounded-[10px] px-4 py-3 min-h-[200px] text-sm bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-[var(--border-default)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-all resize-none"
                        placeholder="What's on your mind?"
                    ></textarea>
                </div>

                <!-- Media Area -->
                <div class="space-y-2">
                    <label
                        for="publish-media"
                        class="text-xs font-medium text-[var(--text-secondary)] ml-1"
                        >Media</label
                    >
                    <div
                        id="publish-media"
                        class="flex flex-wrap gap-3"
                        role="group"
                    >
                        {#each mediaUrls as url, i}
                            <div
                                class="relative group w-24 h-24 rounded-lg overflow-hidden border border-[var(--border-default)]"
                            >
                                <img
                                    src={url}
                                    alt="Upload"
                                    class="w-full h-full object-cover"
                                />
                                <button
                                    class="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    on:click={() => removeMedia(i)}
                                >
                                    <X class="w-3 h-3" />
                                </button>
                            </div>
                        {/each}

                        <label
                            class="w-24 h-24 rounded-lg border-2 border-dashed border-[var(--border-default)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)] transition-all cursor-pointer flex flex-col items-center justify-center gap-1 text-[var(--text-tertiary)] hover:text-[var(--accent-primary)]"
                        >
                            <ImageIcon class="w-6 h-6" />
                            <span class="text-[10px]">Add Media</span>
                            <input
                                type="file"
                                accept="image/*"
                                class="hidden"
                                on:change={handleFileSelect}
                            />
                        </label>
                    </div>
                </div>
            </GlassCard>
        </div>

        <!-- Previews Column (Right) -->
        <div class="lg:col-span-7 space-y-6">
            <div class="flex items-center justify-between">
                <h2 class="text-lg font-semibold">Live Previews</h2>
            </div>

            <!-- Universal Grid -->
            <UniversalPreviews
                {content}
                {title}
                {slug}
                image={mediaUrls[0]}
                {platforms}
                on:connect={handleConnect}
            />
        </div>
    </div>
</div>
