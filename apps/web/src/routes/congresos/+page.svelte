<script lang="ts">
    import type { PageData } from "./$types";
    export let data: PageData;

    // Extract year from slug for display
    function getYear(slug: string): string {
        return slug.split("/").pop() || "";
    }

    // Generate gradient based on index
    const gradients = [
        "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
        "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
        "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
        "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
        "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    ];
</script>

<svelte:head>
    <title>Congresos - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Congresos Nacionales de ADECRA. Historia de eventos que reunen a profesionales del sector salud."
    />
</svelte:head>

<main>
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-gradient-to-br from-indigo-600 to-cyan-500"
        ></div>
        <div class="absolute inset-0 bg-black/20"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Congresos</h1>
            <p class="text-xl text-white/90 max-w-2xl mx-auto">
                Más de dos décadas reuniendo a los principales actores del
                sector salud privado en Argentina.
            </p>
            <nav class="mt-6 text-white/80 text-sm">
                <a href="/" class="hover:text-white">Home</a> &gt;
                <span class="text-white">Congresos</span>
            </nav>
        </div>
    </section>

    <!-- Congresos Grid -->
    <section class="py-16 bg-gray-50">
        <div class="container mx-auto px-4">
            {#if data.pages.length === 0}
                <div class="text-center py-12">
                    <p class="text-gray-500 text-lg">
                        No hay congresos disponibles.
                    </p>
                </div>
            {:else}
                <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    {#each data.pages as page, i}
                        <a
                            href="/{page.slug}"
                            class="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                        >
                            <!-- Colored header -->
                            <div
                                class="h-32 flex items-center justify-center"
                                style="background: {gradients[
                                    i % gradients.length
                                ]}"
                            >
                                <span class="text-6xl font-bold text-white/90">
                                    {getYear(page.slug)}
                                </span>
                            </div>

                            <!-- Content -->
                            <div class="p-6">
                                <h3
                                    class="font-bold text-lg text-gray-800 mb-2 group-hover:text-indigo-600 transition-colors"
                                >
                                    {page.title}
                                </h3>
                                {#if page.excerpt}
                                    <p
                                        class="text-gray-600 text-sm line-clamp-2"
                                    >
                                        {page.excerpt}
                                    </p>
                                {/if}
                                <div
                                    class="mt-4 flex items-center text-indigo-600 text-sm font-medium"
                                >
                                    Ver detalles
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

<style>
    .line-clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
</style>
