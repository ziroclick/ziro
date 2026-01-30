<script lang="ts">
    import type {
        BibliotecaDocument,
        BibliotecaCategory,
    } from "$lib/types/biblioteca";

    export let data: {
        category: BibliotecaCategory;
        documents: BibliotecaDocument[];
        subcategories: BibliotecaCategory[];
        totalDocs: number;
        currentPage: number;
        totalPages: number;
    };

    $: category = data.category;
    $: documents = data.documents || [];
    $: subcategories = data.subcategories || [];
    $: totalDocs = data.totalDocs || 0;
    $: currentPage = data.currentPage || 1;
    $: totalPages = data.totalPages || 1;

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
    <header class="bg-gradient-to-r from-cyan-600 to-blue-700 text-white">
        <div class="max-w-7xl mx-auto px-4 py-8">
            <nav class="flex items-center gap-2 text-cyan-100 text-sm mb-4">
                <a href="/biblioteca" class="hover:text-white">Biblioteca</a>
                <span>›</span>
                <span class="text-white font-semibold">{category.name}</span>
            </nav>

            <div class="flex items-center gap-4">
                <span class="text-5xl">{category.icon || "📁"}</span>
                <div>
                    <h1 class="text-3xl font-bold">{category.name}</h1>
                    <p class="text-cyan-100 mt-1">
                        {totalDocs} documentos disponibles
                    </p>
                </div>
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
        <!-- Subcategories -->
        {#if subcategories.length > 0}
            <section class="mb-8">
                <h2 class="text-lg font-bold text-gray-800 mb-4">
                    Subcategorías
                </h2>
                <div class="flex flex-wrap gap-3">
                    {#each subcategories as subcat}
                        <a
                            href="/biblioteca/categoria/{subcat.slug}"
                            class="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-cyan-400 hover:text-cyan-600 transition text-sm font-semibold"
                        >
                            {subcat.name} ({subcat.count})
                        </a>
                    {/each}
                </div>
            </section>
        {/if}

        <!-- Documents List -->
        <section>
            <h2 class="text-lg font-bold text-gray-800 mb-4">Documentos</h2>

            {#if documents.length > 0}
                <div
                    class="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100"
                >
                    {#each documents as doc}
                        <a
                            href="/biblioteca/doc/{doc.slug}"
                            class="flex items-center justify-between p-4 hover:bg-cyan-50 transition group"
                        >
                            <div class="flex-1 min-w-0">
                                <h3
                                    class="font-semibold text-gray-800 group-hover:text-cyan-600 transition"
                                >
                                    {doc.title}
                                </h3>
                                <p class="text-sm text-gray-500 mt-1">
                                    {formatDate(doc.publishedAt)}
                                </p>
                            </div>
                            <div class="flex items-center gap-3 ml-4">
                                <button
                                    on:click|preventDefault|stopPropagation={() =>
                                        window.open(doc.pdfUrl, "_blank")}
                                    class="px-3 py-1.5 text-xs font-semibold text-cyan-600 bg-cyan-50 rounded-lg hover:bg-cyan-100 transition"
                                >
                                    📥 PDF
                                </button>
                                <span
                                    class="text-gray-400 group-hover:text-cyan-600"
                                    >→</span
                                >
                            </div>
                        </a>
                    {/each}
                </div>

                <!-- Pagination -->
                {#if totalPages > 1}
                    <div class="mt-8 flex justify-center gap-2">
                        {#each Array(Math.min(totalPages, 10)) as _, i}
                            <a
                                href="/biblioteca/categoria/{category.slug}?page={i +
                                    1}"
                                class="w-10 h-10 flex items-center justify-center rounded-lg text-sm font-semibold transition
                  {currentPage === i + 1
                                    ? 'bg-cyan-600 text-white'
                                    : 'bg-white border border-gray-300 text-gray-700 hover:border-cyan-400'}"
                            >
                                {i + 1}
                            </a>
                        {/each}
                        {#if totalPages > 10}
                            <span
                                class="w-10 h-10 flex items-center justify-center text-gray-500"
                                >...</span
                            >
                        {/if}
                    </div>
                {/if}
            {:else}
                <div
                    class="bg-white rounded-xl border border-gray-200 p-12 text-center"
                >
                    <p class="text-gray-500">
                        No hay documentos en esta categoría
                    </p>
                </div>
            {/if}
        </section>
    </main>
</div>
