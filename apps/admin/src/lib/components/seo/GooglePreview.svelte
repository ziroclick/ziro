<script lang="ts">
    export let title = "";
    export let url = "";
    export let description = "";
    export let favicon = "/favicon.ico";

    // Truncate to Google limits
    $: displayTitle = title.length > 60 ? title.slice(0, 57) + "..." : title;
    $: displayUrl = url.length > 60 ? url.slice(0, 57) + "..." : url;
    $: displayDesc =
        description.length > 160
            ? description.slice(0, 157) + "..."
            : description;

    // Character counts
    $: titleCount = title.length;
    $: descCount = description.length;
    $: titleStatus =
        titleCount === 0
            ? "empty"
            : titleCount < 30
              ? "short"
              : titleCount > 60
                ? "long"
                : "good";
    $: descStatus =
        descCount === 0
            ? "empty"
            : descCount < 120
              ? "short"
              : descCount > 160
                ? "long"
                : "good";
</script>

<div class="space-y-3">
    <!-- Google Preview -->
    <div
        class="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
    >
        <div class="text-xs text-gray-500 mb-2">Google Search Preview</div>

        <!-- Result -->
        <div class="space-y-1">
            <!-- URL line -->
            <div class="flex items-center gap-2 text-sm">
                <img src={favicon} alt="" class="w-4 h-4 rounded-sm" />
                <span class="text-gray-600 dark:text-gray-400"
                    >{displayUrl || "https://yoursite.com/page"}</span
                >
            </div>

            <!-- Title -->
            <h3
                class="text-[#1a0dab] dark:text-blue-400 text-lg font-medium hover:underline cursor-pointer leading-tight"
            >
                {displayTitle || "Page Title Goes Here"}
            </h3>

            <!-- Description -->
            <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {displayDesc ||
                    "Add a meta description to show what this page is about in search results."}
            </p>
        </div>
    </div>

    <!-- Character Counts -->
    <div class="grid grid-cols-2 gap-4 text-sm">
        <div class="flex items-center justify-between">
            <span class="text-gray-500">Title</span>
            <span
                class="font-mono {titleStatus === 'good'
                    ? 'text-green-500'
                    : titleStatus === 'empty'
                      ? 'text-red-500'
                      : 'text-yellow-500'}"
            >
                {titleCount}/60
            </span>
        </div>
        <div class="flex items-center justify-between">
            <span class="text-gray-500">Description</span>
            <span
                class="font-mono {descStatus === 'good'
                    ? 'text-green-500'
                    : descStatus === 'empty'
                      ? 'text-red-500'
                      : 'text-yellow-500'}"
            >
                {descCount}/160
            </span>
        </div>
    </div>
</div>
