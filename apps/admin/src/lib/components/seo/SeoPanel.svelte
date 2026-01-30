<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import GooglePreview from "./GooglePreview.svelte";

    export let postId: string;
    export let title = "";
    export let slug = "";
    export let description = "";
    export let content = "";
    export let siteUrl = "";

    const dispatch = createEventDispatcher();

    let score = 0;
    let issues: { type: "error" | "warning" | "info"; message: string }[] = [];
    let loading = false;
    let optimizing = false;
    let lastAnalyzed = "";

    $: url = siteUrl ? `${siteUrl}/blog/${slug}` : `/blog/${slug}`;

    async function analyze() {
        if (!postId) return;
        loading = true;
        try {
            const res = await fetch(`/api/seo/analyze`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    postId,
                    title,
                    slug,
                    description,
                    content,
                }),
            });
            if (res.ok) {
                const data = await res.json();
                score = data.score || 0;
                issues = data.issues || [];
                lastAnalyzed = new Date().toLocaleTimeString();
            }
        } catch (e) {
            console.error("SEO analysis failed:", e);
        } finally {
            loading = false;
        }
    }

    async function autoOptimize() {
        optimizing = true;
        try {
            const res = await fetch(`/api/seo/auto-optimize`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    postId,
                    title,
                    slug,
                    description,
                    content,
                }),
            });
            if (res.ok) {
                const data = await res.json();
                if (data.title)
                    dispatch("update", { field: "title", value: data.title });
                if (data.description)
                    dispatch("update", {
                        field: "description",
                        value: data.description,
                    });
                if (data.slug)
                    dispatch("update", { field: "slug", value: data.slug });
                await analyze();
            }
        } catch (e) {
            console.error("SEO auto-optimize failed:", e);
        } finally {
            optimizing = false;
        }
    }

    $: scoreColor =
        score >= 80
            ? "text-green-500"
            : score >= 50
              ? "text-yellow-500"
              : "text-red-500";
    $: scoreBg =
        score >= 80
            ? "bg-green-500"
            : score >= 50
              ? "bg-yellow-500"
              : "bg-red-500";
</script>

<div
    class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
>
    <!-- Header -->
    <div
        class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between"
    >
        <h3 class="font-semibold text-gray-900 dark:text-white">SEO</h3>
        <div class="flex items-center gap-2">
            {#if lastAnalyzed}
                <span class="text-xs text-gray-500"
                    >Analyzed {lastAnalyzed}</span
                >
            {/if}
            <button
                on:click={analyze}
                disabled={loading}
                class="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition disabled:opacity-50"
            >
                {loading ? "Analyzing..." : "Analyze"}
            </button>
        </div>
    </div>

    <div class="p-4 space-y-4">
        <!-- Score -->
        {#if score > 0}
            <div class="flex items-center gap-4">
                <div class="relative w-16 h-16">
                    <svg
                        class="w-16 h-16 transform -rotate-90"
                        viewBox="0 0 36 36"
                    >
                        <circle
                            cx="18"
                            cy="18"
                            r="15.9"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="3"
                            class="text-gray-200 dark:text-gray-700"
                        />
                        <circle
                            cx="18"
                            cy="18"
                            r="15.9"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="3"
                            class={scoreBg}
                            stroke-dasharray="{score}, 100"
                            stroke-linecap="round"
                        />
                    </svg>
                    <span
                        class="absolute inset-0 flex items-center justify-center font-bold {scoreColor}"
                        >{score}</span
                    >
                </div>
                <div class="flex-1">
                    <div class="text-sm font-medium {scoreColor}">
                        {score >= 80
                            ? "Good"
                            : score >= 50
                              ? "Needs Improvement"
                              : "Poor"}
                    </div>
                    <div class="text-xs text-gray-500">
                        {issues.length} issue{issues.length !== 1 ? "s" : ""} found
                    </div>
                </div>
                <button
                    on:click={autoOptimize}
                    disabled={optimizing}
                    class="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 flex items-center gap-2"
                >
                    {#if optimizing}
                        <svg
                            class="w-4 h-4 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                class="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                stroke-width="4"
                            ></circle>
                            <path
                                class="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                        </svg>
                        Optimizing...
                    {:else}
                        ✨ Auto-optimize
                    {/if}
                </button>
            </div>
        {/if}

        <!-- Issues -->
        {#if issues.length > 0}
            <div class="space-y-2">
                {#each issues as issue}
                    <div
                        class="flex items-start gap-2 text-sm p-2 rounded {issue.type ===
                        'error'
                            ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                            : issue.type === 'warning'
                              ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                              : 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'}"
                    >
                        <span
                            >{issue.type === "error"
                                ? "❌"
                                : issue.type === "warning"
                                  ? "⚠️"
                                  : "ℹ️"}</span
                        >
                        <span>{issue.message}</span>
                    </div>
                {/each}
            </div>
        {/if}

        <!-- Google Preview -->
        <GooglePreview {title} {url} {description} />
    </div>
</div>
