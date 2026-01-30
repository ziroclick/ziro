<script lang="ts">
    import { onMount } from "svelte";

    export let title = "Site Under Maintenance";
    export let message =
        "We are currently working on this site. Please check back later.";
    export let showContact = true;
</script>

<div
    class="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center"
>
    <div
        class="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
        <div class="mb-6">
            <div
                class="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-blue-500 font-bold text-3xl"
            >
                Z
            </div>
        </div>

        <h1 class="text-2xl font-bold text-gray-900 mb-2">{title}</h1>

        <p class="text-gray-600 mb-8 leading-relaxed">
            {message}
        </p>

        {#if showContact}
            <div class="pt-6 border-t border-gray-100">
                <p class="text-sm text-gray-500 mb-2">Need to get in touch?</p>
                <a
                    href="mailto:support@ziro.click"
                    class="text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                    support@ziro.click
                </a>
            </div>
        {/if}

        <div class="mt-8 text-xs text-gray-400">
            &copy; {new Date().getFullYear()} ZIRO CMS
        </div>
    </div>
</div>
