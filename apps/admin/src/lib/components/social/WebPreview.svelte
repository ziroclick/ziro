<script lang="ts">
    import { Globe } from "lucide-svelte";

    export let content: string = "";
    export let image: string | null = null;
    export let title: string = "Your Post Title";
    export let slug: string = "your-post-slug";
    export let siteName: string = "Your Site";
</script>

<div
    class="bg-white rounded-lg overflow-hidden border border-gray-200 shadow-sm font-sans"
>
    <!-- Mock Browser Header -->
    <div
        class="bg-gray-100 px-3 py-2 flex items-center gap-2 border-b border-gray-200"
    >
        <div class="flex gap-1.5">
            <div class="w-3 h-3 rounded-full bg-red-400"></div>
            <div class="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div class="w-3 h-3 rounded-full bg-green-400"></div>
        </div>
        <div
            class="flex-1 text-center text-xs text-gray-500 bg-white rounded px-2 py-0.5 mx-4 truncate"
        >
            {siteName}/{slug}
        </div>
    </div>

    <div class="p-6">
        <div
            class="text-xs text-blue-600 font-semibold uppercase tracking-wide mb-2"
        >
            Blog
        </div>
        <h3 class="text-xl font-bold text-gray-900 mb-3">
            {title || "Your Post Title"}
        </h3>

        {#if image}
            <img
                src={image}
                alt="Preview"
                class="w-full h-48 object-cover rounded-lg mb-4"
            />
        {/if}

        <div class="prose prose-sm text-gray-600 line-clamp-4">
            {content ||
                "Start writing to see how your post will look on your website..."}
        </div>

        <div class="mt-4 flex items-center gap-2 text-xs text-gray-500">
            <div class="w-6 h-6 rounded-full bg-gray-200"></div>
            <span>By Admin · Just now</span>
        </div>
    </div>
</div>
