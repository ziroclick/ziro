<script lang="ts">
    import type { PageData } from "./$types";

    export let data: PageData;

    $: page = data.page;

    // Parse content if it's a string
    $: contentBlocks =
        typeof page.content === "string"
            ? JSON.parse(page.content)
            : page.content || [];
</script>

<svelte:head>
    <title>{page.meta?.seo?.title || page.title}</title>
    {#if page.meta?.seo?.description}
        <meta name="description" content={page.meta.seo.description} />
    {/if}
    {#if page.meta?.seo?.image || page.featuredImage}
        <meta
            property="og:image"
            content={page.meta?.seo?.image || page.featuredImage}
        />
    {/if}
</svelte:head>

<article class="dynamic-page">
    <!-- Hero Section -->
    {#if page.featuredImage}
        <section
            class="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden"
        >
            <img
                src={page.featuredImage}
                alt={page.title}
                class="absolute inset-0 w-full h-full object-cover"
            />
            <div
                class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
            ></div>
            <div class="relative z-10 text-center text-white px-4">
                <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                    {page.title}
                </h1>
                {#if page.excerpt}
                    <p class="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
                        {page.excerpt}
                    </p>
                {/if}
            </div>
        </section>
    {:else}
        <section
            class="py-16 md:py-24 bg-gradient-to-br from-blue-600 to-indigo-700 text-white"
        >
            <div class="container mx-auto px-4 text-center">
                <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                    {page.title}
                </h1>
                {#if page.excerpt}
                    <p class="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
                        {page.excerpt}
                    </p>
                {/if}
            </div>
        </section>
    {/if}

    <!-- Content Blocks -->
    <div class="container mx-auto px-4 py-12 md:py-16">
        {#if Array.isArray(contentBlocks) && contentBlocks.length > 0}
            {#each contentBlocks as block}
                {#if block.type === "paragraph" || block.type === "text"}
                    <div
                        class="prose prose-lg dark:prose-invert max-w-4xl mx-auto mb-8"
                    >
                        {@html block.content || block.data?.text || ""}
                    </div>
                {:else if block.type === "heading"}
                    <h2 class="text-3xl font-bold mb-6 max-w-4xl mx-auto">
                        {block.data?.text || block.content || ""}
                    </h2>
                {:else if block.type === "image"}
                    <figure class="my-8 max-w-4xl mx-auto">
                        <img
                            src={block.data?.url || block.url}
                            alt={block.data?.caption || ""}
                            class="w-full rounded-lg shadow-lg"
                        />
                        {#if block.data?.caption}
                            <figcaption
                                class="text-center text-sm text-gray-500 mt-2"
                            >
                                {block.data.caption}
                            </figcaption>
                        {/if}
                    </figure>
                {:else if block.type === "hero"}
                    <section
                        class="py-12 bg-gradient-to-br {block.data?.gradient ||
                            'from-gray-100 to-gray-200'} rounded-2xl mb-8"
                    >
                        <div class="text-center px-4">
                            <h2 class="text-3xl font-bold mb-4">
                                {block.data?.title || ""}
                            </h2>
                            {#if block.data?.subtitle}
                                <p class="text-xl opacity-80">
                                    {block.data.subtitle}
                                </p>
                            {/if}
                        </div>
                    </section>
                {:else if block.type === "intro"}
                    <div
                        class="prose prose-lg dark:prose-invert max-w-4xl mx-auto mb-8"
                    >
                        {@html block.data?.text || block.content || ""}
                    </div>
                {:else if block.type === "contacts" || block.type === "coordinators"}
                    <section
                        class="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8"
                    >
                        {#each block.data?.items || [] as contact}
                            <div
                                class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                            >
                                {#if contact.image}
                                    <img
                                        src={contact.image}
                                        alt={contact.name}
                                        class="w-20 h-20 rounded-full mx-auto mb-4 object-cover"
                                    />
                                {/if}
                                <h3 class="font-semibold text-center">
                                    {contact.name}
                                </h3>
                                {#if contact.role}
                                    <p
                                        class="text-sm text-gray-500 text-center"
                                    >
                                        {contact.role}
                                    </p>
                                {/if}
                                {#if contact.institution}
                                    <p
                                        class="text-xs text-gray-400 text-center mt-1"
                                    >
                                        {contact.institution}
                                    </p>
                                {/if}
                            </div>
                        {/each}
                    </section>
                {:else if block.type === "raw" || block.type === "html"}
                    <div
                        class="prose prose-lg dark:prose-invert max-w-4xl mx-auto mb-8"
                    >
                        {@html block.data?.html || block.content || ""}
                    </div>
                {:else}
                    <!-- Unknown block type - render as JSON for debugging -->
                    <div
                        class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 max-w-4xl mx-auto mb-8"
                    >
                        <p class="text-sm text-yellow-600 dark:text-yellow-400">
                            Unknown block type: {block.type}
                        </p>
                        <pre class="text-xs mt-2 overflow-auto">{JSON.stringify(
                                block,
                                null,
                                2,
                            )}</pre>
                    </div>
                {/if}
            {/each}
        {:else if typeof page.content === "string" && page.content}
            <!-- Fallback: render content as HTML if it's a string -->
            <div class="prose prose-lg dark:prose-invert max-w-4xl mx-auto">
                {@html page.content}
            </div>
        {:else}
            <div class="text-center text-gray-500 py-12">
                <p>No content available for this page.</p>
            </div>
        {/if}
    </div>
</article>

<style>
    .dynamic-page :global(a) {
        color: var(--accent-primary, #3b82f6);
        text-decoration: underline;
    }

    .dynamic-page :global(a:hover) {
        text-decoration: none;
    }
</style>
