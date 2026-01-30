<script lang="ts">
    import { page } from "$app/stores";
    import type {
        BibliotecaDocument,
        BibliotecaCategory,
    } from "$lib/types/biblioteca";

    export let data: {
        results: BibliotecaDocument[];
        categories: BibliotecaCategory[];
        totalResults: number;
        currentPage: number;
        totalPages: number;
    };

    $: results = data.results || [];
    $: categories = data.categories || [];
    $: totalResults = data.totalResults || 0;
    $: currentPage = data.currentPage || 1;
    $: totalPages = data.totalPages || 1;

    let query = $page.url.searchParams.get("q") || "";
    let selectedYear = $page.url.searchParams.get("year") || "";
    let selectedCategory = $page.url.searchParams.get("cat") || "";

    const years = ["2025", "2024", "2023", "2022", "2021", "2020"];

    function handleSearch() {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (selectedYear) params.set("year", selectedYear);
        if (selectedCategory) params.set("cat", selectedCategory);
        window.location.href = `/biblioteca/search?${params.toString()}`;
    }

    function clearFilters() {
        query = "";
        selectedYear = "";
        selectedCategory = "";
        window.location.href = "/biblioteca/search";
    }

    function formatDate(dateStr: string) {
        return new Date(dateStr).toLocaleDateString("es-AR", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }
</script>

<div class="min-h-screen bg-slate-50">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 py-6">
            <div class="flex items-center gap-4 mb-4">
                <a
                    href="/biblioteca"
                    class="text-cyan-600 hover:text-cyan-700 text-sm font-semibold"
                >
                    ← Volver a la biblioteca
                </a>
            </div>

            <h1 class="text-2xl font-bold text-gray-900">
                🔍 Resultados de búsqueda
            </h1>

            <!-- Search + Filters -->
            <div class="mt-6 grid md:grid-cols-4 gap-4">
                <div class="md:col-span-2">
                    <input
                        type="text"
                        bind:value={query}
                        on:keydown={(e) => e.key === "Enter" && handleSearch()}
                        placeholder="Buscar documentos..."
                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 focus:outline-none"
                    />
                </div>
                <select
                    bind:value={selectedYear}
                    on:change={handleSearch}
                    class="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:outline-none"
                >
                    <option value="">Todos los años</option>
                    {#each years as year}
                        <option value={year}>{year}</option>
                    {/each}
                </select>
                <select
                    bind:value={selectedCategory}
                    on:change={handleSearch}
                    class="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:outline-none"
                >
                    <option value="">Todas las categorías</option>
                    {#each categories as cat}
                        <option value={cat.slug}>{cat.name}</option>
                    {/each}
                </select>
            </div>

            <!-- Active Filters -->
            {#if query || selectedYear || selectedCategory}
                <div class="mt-4 flex items-center gap-3 flex-wrap">
                    <span class="text-sm text-gray-500">Filtros activos:</span>
                    {#if query}
                        <span
                            class="px-3 py-1 bg-cyan-100 text-cyan-700 rounded-full text-sm flex items-center gap-2"
                        >
                            "{query}"
                            <button
                                on:click={() => {
                                    query = "";
                                    handleSearch();
                                }}
                                class="hover:text-cyan-900">×</button
                            >
                        </span>
                    {/if}
                    {#if selectedYear}
                        <span
                            class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center gap-2"
                        >
                            {selectedYear}
                            <button
                                on:click={() => {
                                    selectedYear = "";
                                    handleSearch();
                                }}
                                class="hover:text-green-900">×</button
                            >
                        </span>
                    {/if}
                    {#if selectedCategory}
                        <span
                            class="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm flex items-center gap-2"
                        >
                            {selectedCategory}
                            <button
                                on:click={() => {
                                    selectedCategory = "";
                                    handleSearch();
                                }}
                                class="hover:text-purple-900">×</button
                            >
                        </span>
                    {/if}
                    <button
                        on:click={clearFilters}
                        class="text-sm text-gray-500 hover:text-gray-700"
                    >
                        Limpiar todos
                    </button>
                </div>
            {/if}
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
        <!-- Results Count -->
        <p class="text-gray-600 mb-6">
            {#if totalResults > 0}
                Mostrando <strong>{results.length}</strong> de
                <strong>{totalResults}</strong> resultados
            {:else}
                No se encontraron resultados
            {/if}
        </p>

        <!-- Results List -->
        {#if results.length > 0}
            <div
                class="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100"
            >
                {#each results as doc}
                    <a
                        href="/biblioteca/doc/{doc.slug}"
                        class="flex items-start gap-4 p-5 hover:bg-cyan-50 transition group"
                    >
                        <div
                            class="w-12 h-12 bg-cyan-50 rounded-lg flex items-center justify-center text-2xl shrink-0"
                        >
                            📄
                        </div>
                        <div class="flex-1 min-w-0">
                            <h3
                                class="font-semibold text-gray-900 group-hover:text-cyan-600 transition"
                            >
                                {doc.title}
                            </h3>
                            <div
                                class="flex flex-wrap items-center gap-2 mt-2 text-sm"
                            >
                                <span class="text-gray-500"
                                    >{formatDate(doc.publishedAt)}</span
                                >
                                {#each doc.categories as cat}
                                    <span
                                        class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                                        >{cat}</span
                                    >
                                {/each}
                            </div>
                            {#if doc.excerpt}
                                <p
                                    class="text-gray-500 text-sm mt-2 line-clamp-2"
                                >
                                    {doc.excerpt}
                                </p>
                            {/if}
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <button
                                on:click|preventDefault|stopPropagation={() =>
                                    window.open(doc.pdfUrl, "_blank")}
                                class="px-3 py-1.5 text-xs font-semibold text-cyan-600 bg-cyan-50 rounded-lg hover:bg-cyan-100 transition"
                            >
                                📥 PDF
                            </button>
                        </div>
                    </a>
                {/each}
            </div>

            <!-- Pagination -->
            {#if totalPages > 1}
                <div class="mt-8 flex justify-center gap-2">
                    {#each Array(totalPages) as _, i}
                        <a
                            href="/biblioteca/search?{$page.url
                                .searchParams}&page={i + 1}"
                            class="w-10 h-10 flex items-center justify-center rounded-lg text-sm font-semibold transition
                {currentPage === i + 1
                                ? 'bg-cyan-600 text-white'
                                : 'bg-white border border-gray-300 text-gray-700 hover:border-cyan-400'}"
                        >
                            {i + 1}
                        </a>
                    {/each}
                </div>
            {/if}
        {:else}
            <!-- Empty State -->
            <div
                class="bg-white rounded-xl border border-gray-200 p-12 text-center"
            >
                <div class="text-5xl mb-4">🔍</div>
                <h2 class="text-xl font-bold text-gray-800 mb-2">
                    No se encontraron resultados
                </h2>
                <p class="text-gray-500 mb-6">
                    Intentá con otros términos o ajustá los filtros
                </p>
                <a
                    href="/biblioteca"
                    class="inline-block px-6 py-3 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 transition"
                >
                    Volver a la biblioteca
                </a>
            </div>
        {/if}
    </main>
</div>
