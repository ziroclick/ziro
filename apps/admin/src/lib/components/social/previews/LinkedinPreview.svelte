<script lang="ts">
    import {
        ThumbsUp,
        MessageSquare,
        Repeat2,
        Send,
        Globe,
        MoreHorizontal,
    } from "lucide-svelte";

    export let content: string = "";
    export let image: string | null = null;
    export let username: string = "Your Name";
    export let title: string = "Your Title";
</script>

<div
    class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden font-sans"
>
    <!-- Header -->
    <div class="p-3 pb-0 flex gap-3">
        <div class="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0"></div>
        <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between">
                <span class="font-semibold text-sm text-gray-900"
                    >{username}</span
                >
                <button><MoreHorizontal class="w-5 h-5 text-gray-500" /></button
                >
            </div>
            <div class="text-xs text-gray-500 truncate">{title}</div>
            <div class="text-xs text-gray-500 flex items-center gap-1">
                now · <Globe class="w-3 h-3" />
            </div>
        </div>
    </div>

    <!-- Content -->
    <div
        class="px-3 py-2 text-sm text-gray-900 whitespace-pre-wrap break-words dir-auto"
    >
        {content || "Your content will appear here..."}
    </div>

    {#if image}
        <img src={image} alt="" class="w-full object-cover max-h-[400px]" />
    {/if}

    <!-- Stats -->
    <div class="px-3 py-2 text-xs text-gray-500 border-b border-gray-100">
        👍 ❤️ 0
    </div>

    <!-- Actions -->
    <div class="px-2 py-1 flex items-center justify-between">
        <button
            class="flex items-center gap-2 px-3 py-3 hover:bg-gray-100 rounded-md text-gray-600 font-semibold text-sm transition-colors"
        >
            <ThumbsUp class="w-5 h-5 -scale-x-100" /> <span>Like</span>
        </button>
        <button
            class="flex items-center gap-2 px-3 py-3 hover:bg-gray-100 rounded-md text-gray-600 font-semibold text-sm transition-colors"
        >
            <MessageSquare class="w-5 h-5" /> <span>Comment</span>
        </button>
        <button
            class="flex items-center gap-2 px-3 py-3 hover:bg-gray-100 rounded-md text-gray-600 font-semibold text-sm transition-colors"
        >
            <Repeat2 class="w-5 h-5" /> <span>Repost</span>
        </button>
        <button
            class="flex items-center gap-2 px-3 py-3 hover:bg-gray-100 rounded-md text-gray-600 font-semibold text-sm transition-colors"
        >
            <Send class="w-5 h-5" /> <span>Send</span>
        </button>
    </div>
</div>
