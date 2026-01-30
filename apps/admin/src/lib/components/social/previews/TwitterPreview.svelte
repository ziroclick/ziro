<script lang="ts">
    import {
        MessageSquare,
        Repeat2,
        Heart,
        Share,
        Bookmark,
    } from "lucide-svelte";

    export let content: string = "";
    export let image: string | null = null;
    export let username: string = "Your Name";
    export let handle: string = "@handle";
</script>

<div
    class="bg-white rounded-xl p-4 text-[var(--text-primary)] flex gap-3 shadow-sm border border-gray-100 font-sans"
>
    <div class="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0"></div>
    <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1 mb-0.5">
            <span class="font-bold text-[15px] truncate text-gray-900"
                >{username}</span
            >
            <span class="text-[15px] text-gray-500 truncate">{handle}</span>
            <span class="text-[15px] text-gray-500">· now</span>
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
                class="w-full max-h-[300px] object-cover rounded-2xl mt-3 border border-gray-100"
            />
        {/if}
        <div class="flex justify-between mt-3 text-gray-500 max-w-[425px]">
            <button class="flex items-center gap-1 hover:text-blue-500 group"
                ><MessageSquare
                    class="w-[18px] h-[18px] group-hover:bg-blue-50 rounded-full"
                /></button
            >
            <button class="flex items-center gap-1 hover:text-green-500 group"
                ><Repeat2
                    class="w-[18px] h-[18px] group-hover:bg-green-50 rounded-full"
                /></button
            >
            <button class="flex items-center gap-1 hover:text-pink-500 group"
                ><Heart
                    class="w-[18px] h-[18px] group-hover:bg-pink-50 rounded-full"
                /></button
            >
            <button class="flex items-center gap-1 hover:text-blue-500 group"
                ><Bookmark
                    class="w-[18px] h-[18px] group-hover:bg-blue-50 rounded-full"
                /></button
            >
            <button class="flex items-center gap-1 hover:text-blue-500 group"
                ><Share
                    class="w-[18px] h-[18px] group-hover:bg-blue-50 rounded-full"
                /></button
            >
        </div>
    </div>
</div>
