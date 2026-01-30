<script lang="ts">
    import type { PageData } from "./$types";
    export let data: PageData;
</script>

<svelte:head>
    <title>Investigaciones Económicas - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Informes e investigaciones económicas sobre el sector salud realizados por ADECRA."
    />
</svelte:head>

<main>
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-gradient-to-br from-amber-600 to-orange-500"
        ></div>
        <div class="absolute inset-0 bg-black/20"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">
                Investigaciones Económicas
            </h1>
            <p class="text-xl text-white/90 max-w-2xl mx-auto">
                Análisis, informes y estudios económicos sobre el sector salud
                privado.
            </p>
            <nav class="mt-6 text-white/80 text-sm">
                <a href="/" class="hover:text-white">Home</a> &gt;
                <span class="text-white">Investigaciones</span>
            </nav>
        </div>
    </section>

    <!-- Investigaciones Grid -->
    <section class="py-16 bg-gray-50">
        <div class="container mx-auto px-4">
            {#if data.pages.length === 0}
                <div class="text-center py-12">
                    <p class="text-gray-500 text-lg">
                        No hay investigaciones disponibles.
                    </p>
                </div>
            {:else}
                <div
                    class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto"
                >
                    {#each data.pages as page}
                        <a
                            href="/{page.slug}"
                            class="group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 flex"
                        >
                            <div
                                class="w-2 bg-gradient-to-b from-amber-500 to-orange-500 flex-shrink-0"
                            ></div>
                            <div class="p-6 flex-1">
                                <div class="flex items-start gap-4">
                                    <div
                                        class="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0"
                                    >
                                        <svg
                                            class="w-6 h-6 text-amber-600"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                stroke-width="2"
                                                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                            />
                                        </svg>
                                    </div>
                                    <div class="flex-1">
                                        <h3
                                            class="font-bold text-lg text-gray-800 group-hover:text-amber-600 transition-colors"
                                        >
                                            {page.title}
                                        </h3>
                                        {#if page.excerpt}
                                            <p
                                                class="text-gray-600 text-sm mt-2"
                                            >
                                                {page.excerpt}
                                            </p>
                                        {/if}
                                    </div>
                                </div>
                                <div
                                    class="mt-4 text-amber-600 text-sm font-medium flex items-center justify-end"
                                >
                                    Ver informe
                                    <svg
                                        class="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform"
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
                            </div>
                        </a>
                    {/each}
                </div>
            {/if}
        </div>
    </section>
</main>
