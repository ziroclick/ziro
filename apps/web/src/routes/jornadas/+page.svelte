<script lang="ts">
    import type { PageData } from "./$types";
    export let data: PageData;
</script>

<svelte:head>
    <title>Jornadas - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Jornadas especializadas de ADECRA para profesionales del sector salud."
    />
</svelte:head>

<main>
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-gradient-to-br from-purple-600 to-pink-500"
        ></div>
        <div class="absolute inset-0 bg-black/20"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Jornadas</h1>
            <p class="text-xl text-white/90 max-w-2xl mx-auto">
                Encuentros especializados para distintas áreas del sector salud.
            </p>
            <nav class="mt-6 text-white/80 text-sm">
                <a href="/" class="hover:text-white">Home</a> &gt;
                <span class="text-white">Jornadas</span>
            </nav>
        </div>
    </section>

    <!-- Jornadas Grid -->
    <section class="py-16 bg-gray-50">
        <div class="container mx-auto px-4">
            {#if data.pages.length === 0}
                <div class="text-center py-12">
                    <p class="text-gray-500 text-lg">
                        No hay jornadas disponibles.
                    </p>
                </div>
            {:else}
                <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {#each data.pages as page}
                        <a
                            href="/{page.slug}"
                            class="group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300"
                        >
                            <div
                                class="h-3 bg-gradient-to-r from-purple-500 to-pink-500"
                            ></div>
                            <div class="p-6">
                                <div
                                    class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4"
                                >
                                    <svg
                                        class="w-6 h-6 text-purple-600"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                        />
                                    </svg>
                                </div>
                                <h3
                                    class="font-bold text-lg text-gray-800 group-hover:text-purple-600 transition-colors mb-2"
                                >
                                    {page.title}
                                </h3>
                                {#if page.excerpt}
                                    <p class="text-gray-600 text-sm">
                                        {page.excerpt}
                                    </p>
                                {/if}
                                <div
                                    class="mt-4 text-purple-600 text-sm font-medium flex items-center"
                                >
                                    Ver más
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
