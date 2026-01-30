<script lang="ts">
    import type { PageData } from "./$types";
    export let data: PageData;
</script>

<svelte:head>
    <title>Encuestas - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Encuestas y estudios realizados por ADECRA sobre el sector salud privado."
    />
</svelte:head>

<main>
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-gradient-to-br from-emerald-600 to-teal-500"
        ></div>
        <div class="absolute inset-0 bg-black/20"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Encuestas</h1>
            <p class="text-xl text-white/90 max-w-2xl mx-auto">
                Estudios y relevamientos sobre el sector salud privado en
                Argentina.
            </p>
            <nav class="mt-6 text-white/80 text-sm">
                <a href="/" class="hover:text-white">Home</a> &gt;
                <span class="text-white">Encuestas</span>
            </nav>
        </div>
    </section>

    <!-- Encuestas List -->
    <section class="py-16 bg-gray-50">
        <div class="container mx-auto px-4">
            {#if data.pages.length === 0}
                <div class="text-center py-12">
                    <p class="text-gray-500 text-lg">
                        No hay encuestas disponibles.
                    </p>
                </div>
            {:else}
                <div class="max-w-4xl mx-auto space-y-6">
                    {#each data.pages as page}
                        <a
                            href="/{page.slug}"
                            class="group block bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300"
                        >
                            <div class="p-6 flex items-center gap-6">
                                <div
                                    class="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center"
                                >
                                    <svg
                                        class="w-8 h-8 text-white"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                        />
                                    </svg>
                                </div>
                                <div class="flex-1">
                                    <h3
                                        class="font-bold text-lg text-gray-800 group-hover:text-emerald-600 transition-colors"
                                    >
                                        {page.title}
                                    </h3>
                                    {#if page.excerpt}
                                        <p class="text-gray-600 text-sm mt-1">
                                            {page.excerpt}
                                        </p>
                                    {/if}
                                </div>
                                <svg
                                    class="w-5 h-5 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M9 5l7 7-7 7"
                                    />
                                </svg>
                            </div>
                        </a>
                    {/each}
                </div>
            {/if}
        </div>
    </section>
</main>
