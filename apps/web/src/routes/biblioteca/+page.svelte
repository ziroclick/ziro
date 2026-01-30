<script lang="ts">
    import type {
        BibliotecaDocument,
        BibliotecaCategory,
    } from "$lib/types/biblioteca";

    // Receive data from +page.server.ts
    export let data: {
        categories: BibliotecaCategory[];
        allCategories: BibliotecaCategory[];
        recentDocs: BibliotecaDocument[];
        popularDocs: BibliotecaDocument[];
        error?: string;
    };

    $: categories = data.categories || [];
    $: recentDocs = data.recentDocs || [];
    $: popularDocs = data.popularDocs || [];

    let searchQuery = "";
    let selectedYear = "";
    let selectedCategory = "";
    let showFilters = false;

    const years = ["2025", "2024", "2023", "2022", "2021"];

    function handleSearch() {
        const params = new URLSearchParams();
        if (searchQuery) params.set("q", searchQuery);
        if (selectedYear) params.set("year", selectedYear);
        if (selectedCategory) params.set("cat", selectedCategory);
        window.location.href = `/biblioteca/search?${params.toString()}`;
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === "Enter") handleSearch();
    }
</script>

<div class="min-h-screen bg-gray-50 font-sans text-gray-900">
    <!-- Hero / Header Section -->
    <header
        class="bg-white border-b border-gray-100 shadow-sm relative overflow-hidden"
    >
        <div
            class="absolute inset-0 bg-gradient-to-r from-purple-50 to-white opacity-50"
        ></div>
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 relative z-10">
            <div
                class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8"
            >
                <div>
                    <a
                        href="/"
                        class="inline-flex items-center text-sm text-gray-500 hover:text-purple-600 mb-4 transition-colors"
                    >
                        <svg
                            class="w-4 h-4 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            ><path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            ></path></svg
                        >
                        Volver al inicio
                    </a>
                    <h1
                        class="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight"
                    >
                        Biblioteca <span class="text-purple-600">Digital</span>
                    </h1>
                    <p class="mt-3 text-lg text-gray-600 max-w-2xl">
                        Repositorio central de normativas, convenios, actas y
                        documentos oficiales de Adecra+Cedim.
                    </p>
                </div>
            </div>

            <!-- Server-Side Search Form -->
            <form
                action="/biblioteca/search"
                method="GET"
                class="max-w-3xl relative group"
            >
                <div
                    class="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none"
                >
                    <svg
                        class="h-6 w-6 text-gray-400 group-focus-within:text-purple-600 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        ><path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        ></path></svg
                    >
                </div>
                <input
                    type="text"
                    name="q"
                    placeholder="Buscar por título, convenio, nro de resolución..."
                    class="block w-full pl-14 pr-32 py-5 border-0 rounded-2xl bg-white ring-1 ring-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-purple-600 shadow-xl shadow-purple-900/5 text-lg transition-shadow"
                    required
                />
                <div class="absolute inset-y-2 right-2 flex items-center">
                    <button
                        type="submit"
                        class="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm"
                    >
                        Buscar
                    </button>
                </div>
            </form>

            <!-- Quick Filters Row -->
            <div class="mt-6 flex flex-wrap gap-2 text-sm text-gray-600">
                <span class="py-1">Sugerencias:</span>
                <a
                    href="/biblioteca/search?q=Acta"
                    class="px-3 py-1 bg-white border border-gray-200 rounded-full hover:border-purple-300 hover:text-purple-600 transition-colors"
                    >Actas Paritarias</a
                >
                <a
                    href="/biblioteca/search?q=Convenio"
                    class="px-3 py-1 bg-white border border-gray-200 rounded-full hover:border-purple-300 hover:text-purple-600 transition-colors"
                    >Convenios</a
                >
                <a
                    href="/biblioteca/search?q=Resolucion"
                    class="px-3 py-1 bg-white border border-gray-200 rounded-full hover:border-purple-300 hover:text-purple-600 transition-colors"
                    >Resoluciones</a
                >
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <!-- Error State Display -->
        {#if data.error}
            <div
                class="bg-red-50 border border-red-200 rounded-xl p-6 mb-12 text-center"
            >
                <div class="text-3xl mb-3">⚠️</div>
                <h3 class="text-lg font-bold text-red-800 mb-2">
                    Error de conexión
                </h3>
                <p class="text-red-600 mb-4">{data.error}</p>
                <a
                    href="/biblioteca"
                    class="inline-flex px-4 py-2 bg-white border border-red-200 rounded-lg text-red-700 hover:bg-red-50 font-medium"
                >
                    Reintentar conexión
                </a>
            </div>
        {/if}

        <!-- Featured / Popular Documents -->
        {#if popularDocs.length > 0}
            <section class="mb-16">
                <div class="flex items-center gap-3 mb-6">
                    <span
                        class="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 text-yellow-600"
                        >⭐</span
                    >
                    <h2 class="text-2xl font-bold text-gray-900">Destacados</h2>
                </div>

                <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                    {#each popularDocs.slice(0, 4) as doc}
                        <a
                            href="/biblioteca/doc/{doc.slug}"
                            class="group bg-white rounded-2xl p-6 shadow-sm ring-1 ring-gray-100 hover:shadow-md hover:ring-purple-200 transition-all duration-300 relative overflow-hidden"
                        >
                            <div
                                class="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"
                            >
                                <svg
                                    class="w-24 h-24 text-purple-900"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                    ><path
                                        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                                    ></path></svg
                                >
                            </div>
                            <div class="relative z-10">
                                <span
                                    class="inline-flex px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-semibold uppercase tracking-wide mb-3"
                                >
                                    {doc.categories[0] || "Documento"}
                                </span>
                                <h3
                                    class="font-bold text-gray-900 leading-snug mb-2 group-hover:text-purple-700 transition-colors"
                                >
                                    {doc.title}
                                </h3>
                                <div
                                    class="flex items-center text-sm text-gray-400 mt-4"
                                >
                                    <span
                                        >{new Date(
                                            doc.publishedAt,
                                        ).getFullYear()}</span
                                    >
                                    <span class="mx-2">•</span>
                                    <span
                                        class="text-purple-600 font-medium group-hover:underline"
                                        >Leer documento →</span
                                    >
                                </div>
                            </div>
                        </a>
                    {/each}
                </div>
            </section>
        {/if}

        <!-- Categories Grid -->
        <section class="mb-16">
            <h2 class="text-2xl font-bold text-gray-900 mb-6">
                Explorar por Categoría
            </h2>
            <div
                class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
            >
                {#each categories as cat}
                    <a
                        href="/biblioteca/categoria/{cat.slug}"
                        class="flex flex-col items-center text-center p-6 bg-white rounded-xl border border-gray-100 hover:border-purple-300 hover:shadow-lg transition-all group"
                    >
                        <div
                            class="w-12 h-12 rounded-full bg-purple-50 group-hover:bg-purple-600 text-purple-600 group-hover:text-white flex items-center justify-center text-2xl mb-3 transition-colors"
                        >
                            {cat.icon || "📂"}
                        </div>
                        <h3
                            class="font-semibold text-gray-900 group-hover:text-purple-700 mb-1"
                        >
                            {cat.name}
                        </h3>
                        <p class="text-xs text-gray-400">{cat.count} docs</p>
                    </a>
                {/each}
            </div>
        </section>

        <!-- Recent Documents List -->
        <section>
            <div class="flex justify-between items-end mb-6">
                <h2 class="text-2xl font-bold text-gray-900">
                    Agregados Recientemente
                </h2>
                <a
                    href="/biblioteca/search"
                    class="text-sm font-semibold text-purple-600 hover:text-purple-800"
                    >Ver todo el historial →</a
                >
            </div>

            <div
                class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
                <div class="divide-y divide-gray-100">
                    {#each recentDocs as doc}
                        <div
                            class="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row gap-4 md:items-center justify-between group"
                        >
                            <div class="flex-1">
                                <div class="flex items-center gap-2 mb-2">
                                    <span
                                        class="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200"
                                    >
                                        {new Date(
                                            doc.publishedAt,
                                        ).toLocaleDateString("es-AR")}
                                    </span>
                                    {#if doc.categories.length > 0}
                                        <span
                                            class="px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100"
                                        >
                                            {doc.categories[0]}
                                        </span>
                                    {/if}
                                </div>
                                <h3
                                    class="text-lg font-bold text-gray-900 group-hover:text-purple-700 transition-colors"
                                >
                                    <a
                                        href="/biblioteca/doc/{doc.slug}"
                                        class="focus:outline-none"
                                    >
                                        <span
                                            class="absolute inset-0 md:static"
                                            aria-hidden="true"
                                        ></span>
                                        {doc.title}
                                    </a>
                                </h3>
                                {#if doc.excerpt}
                                    <p
                                        class="mt-1 text-sm text-gray-500 line-clamp-1"
                                    >
                                        {doc.excerpt}
                                    </p>
                                {/if}
                            </div>

                            <div class="flex items-center gap-3 shrink-0">
                                <!-- Direct PDF Download Button (bypassing details page if needed) -->
                                <a
                                    href={doc.pdfUrl}
                                    target="_blank"
                                    class="hidden md:inline-flex items-center px-3 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors border border-purple-100 decoration-0"
                                >
                                    <svg
                                        class="w-3 h-3 mr-1.5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        ><path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                        ></path></svg
                                    >
                                    PDF
                                </a>

                                <a
                                    href="/biblioteca/doc/{doc.slug}"
                                    class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-400 group-hover:bg-purple-600 group-hover:text-white transition-all"
                                >
                                    <svg
                                        class="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        ><path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M9 5l7 7-7 7"
                                        ></path></svg
                                    >
                                </a>
                            </div>
                        </div>
                    {/each}

                    {#if recentDocs.length === 0 && !data.error}
                        <div class="p-12 text-center">
                            <div
                                class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 text-3xl mb-4"
                            >
                                📭
                            </div>
                            <h3 class="text-lg font-medium text-gray-900">
                                Sin documentos
                            </h3>
                            <p class="text-gray-500 max-w-sm mx-auto mt-2">
                                No se encontraron documentos recientes. Intenta
                                buscar en el historial completo.
                            </p>
                        </div>
                    {/if}
                </div>
            </div>
        </section>
    </main>

    <footer
        class="bg-gray-50 border-t border-gray-200 py-12 text-center text-gray-400 text-sm"
    >
        <p>
            &copy; {new Date().getFullYear()} Adecra + Cedim. Todos los derechos reservados.
        </p>
    </footer>
</div>

<style>
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fadeIn {
        animation: fadeIn 0.2s ease-out;
    }
</style>
