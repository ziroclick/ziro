<script lang="ts">
    import { MessageSquare, Repeat2, Heart, Share } from "lucide-svelte";

    export let content: string = "";
    export let image: string | null = null;
    export let username: string = "Your Name";
    export let handle: string = "@handle";
</script>

<div
    class="bg-white rounded-xl p-4 text-[var(--text-primary)] flex gap-3 shadow-sm border border-gray-100 font-sans"
>
    <div
        class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-shrink-0"
    ></div>
    <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1 mb-1">
            <span class="font-bold text-sm truncate">{username}</span>
            <span class="text-sm text-gray-500 truncate">{handle}</span>
            <span class="text-sm text-gray-500">· now</span>
        </div>
        <div
            class="text-[15px] leading-normal whitespace-pre-wrap break-words text-gray-900"
        >
            {content || "Your content will appear here..."}
        </div>
        {#if image}
            <img
                src={image}
                alt=""
                class="w-full max-h-[300px] object-cover rounded-lg mt-3"
            />
        {/if}
        <div class="flex gap-4 mt-3 pt-2 text-gray-500">
            <button class="flex items-center gap-1 hover:text-blue-500"
                ><MessageSquare class="w-4 h-4" /> <span>0</span></button
            >
            <button class="flex items-center gap-1 hover:text-green-500"
                ><Repeat2 class="w-4 h-4" /> <span>0</span></button
            >
            <button class="flex items-center gap-1 hover:text-pink-500"
                ><Heart class="w-4 h-4" /> <span>0</span></button
            >
            <button class="flex items-center gap-1 hover:text-blue-500"
                ><Share class="w-4 h-4" /></button
            >
        </div>
    </div>
</div>
