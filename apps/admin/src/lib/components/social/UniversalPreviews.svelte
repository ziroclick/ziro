<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import type { Platform } from "$lib/config/platforms";
    import { Lock, Plus } from "lucide-svelte";
    import WebPreview from "./WebPreview.svelte";
    import TwitterPreview from "./previews/TwitterPreview.svelte";
    import BlueskyPreview from "./previews/BlueskyPreview.svelte";
    import LinkedinPreview from "./previews/LinkedinPreview.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

    // Legacy single import (will be removed or ignored)
    import { fly } from "svelte/transition";
    import { quintOut } from "svelte/easing";

    export let content: string = "";
    export let title: string = "";
    export let slug: string = "";
    export let image: string | undefined = undefined;
    export let platforms: {
        id: string;
        name: string;
        color: string;
        connected: boolean;
        username?: string;
        icon: any;
    }[] = [];

    const dispatch = createEventDispatcher();
</script>

<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <!-- Website Preview (Always First) -->
    <div in:fly={{ y: 20, duration: 400, delay: 0, easing: quintOut }}>
        <WebPreview {content} {title} {slug} {image} />
    </div>

    <!-- Social Platforms -->
    {#each platforms as platform, i}
        <div
            class="space-y-2 group relative"
            in:fly={{
                y: 20,
                duration: 400,
                delay: (i + 1) * 100,
                easing: quintOut,
            }}
        >
            <div
                class="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]"
            >
                {#if platform.connected}
                    <span class="w-2 h-2 rounded-full bg-green-500"></span>
                {:else}
                    <span class="w-2 h-2 rounded-full bg-gray-300"></span>
                {/if}
                {platform.name}
            </div>

            <div
                class="relative transition-all duration-300 {platform.connected
                    ? ''
                    : 'opacity-50 grayscale hover:opacity-60'}"
            >
                {#if platform.id === "twitter"}
                    <TwitterPreview
                        {content}
                        image={image || undefined}
                        username={platform.username || "Start Connecting"}
                        handle={platform.username || "@handle"}
                    />
                {:else if platform.id === "bluesky"}
                    <BlueskyPreview
                        {content}
                        image={image || undefined}
                        username={platform.username || "Start Connecting"}
                        handle={platform.username || "@handle"}
                    />
                {:else if platform.id === "linkedin"}
                    <LinkedinPreview
                        {content}
                        image={image || undefined}
                        username={platform.username || "Start Connecting"}
                        title="Your Title"
                    />
                {:else}
                    <!-- Generic Card -->
                    <div
                        class="bg-white rounded-xl border border-gray-200 overflow-hidden min-h-[150px] p-4 flex gap-3"
                    >
                        <div
                            class="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-gray-100"
                            style="color: {platform.color}"
                        >
                            <svelte:component
                                this={platform.icon}
                                class="w-5 h-5"
                            />
                        </div>
                        <div class="flex-1 space-y-2">
                            <div class="font-bold text-sm text-gray-900">
                                {platform.name}
                            </div>
                            <div class="text-sm text-gray-600 line-clamp-3">
                                {content || "Content preview..."}
                            </div>
                        </div>
                    </div>
                {/if}

                <!-- Ghost Overlay -->
                {#if !platform.connected}
                    <div
                        class="absolute inset-0 flex items-center justify-center bg-white/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity z-10 rounded-xl"
                    >
                        <LiquidButton
                            variant="secondary"
                            size="sm"
                            on:click={() => dispatch("connect", platform.id)}
                            className="shadow-lg transform scale-95 group-hover:scale-100 transition-all"
                        >
                            <Plus class="w-4 h-4 mr-2" /> Connect {platform.name}
                        </LiquidButton>
                    </div>
                {/if}
            </div>
        </div>
    {/each}
</div>
