<script lang="ts">
    import type { BibliotecaDocument } from "$lib/types/biblioteca";

    export let data: {
        document: BibliotecaDocument;
        relatedDocs: BibliotecaDocument[];
    };

    $: document = data.document;
    $: relatedDocs = data.relatedDocs || [];

    function formatDate(dateStr: string) {
        return new Date(dateStr).toLocaleDateString("es-AR", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    }
</script>

<div class="min-h-screen bg-slate-50">
    <!-- Breadcrumb -->
    <div class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 py-3">
            <nav class="flex items-center gap-2 text-sm text-gray-500">
                <a href="/biblioteca" class="hover:text-cyan-600">Biblioteca</a>
                <span>›</span>
                {#each document.categories as cat, i}
                    <a
                        href="/biblioteca/categoria/{cat
                            .toLowerCase()
                            .replace(/ /g, '-')}"
                        class="hover:text-cyan-600"
                    >
                        {cat}
                    </a>
                    {#if i < document.categories.length - 1}
                        <span>›</span>
                    {/if}
                {/each}
            </nav>
        </div>
    </div>

    <main class="max-w-7xl mx-auto px-4 py-8">
        <div class="grid lg:grid-cols-3 gap-8">
            <!-- Main Content -->
            <div class="lg:col-span-2">
                <article
                    class="bg-white rounded-xl border border-gray-200 overflow-hidden"
                >
                    <!-- Header -->
                    <div class="p-6 border-b border-gray-100">
                        <div class="flex items-center gap-3 mb-4">
                            {#each document.categories as cat}
                                <span
                                    class="px-3 py-1 bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-full"
                                >
                                    {cat}
                                </span>
                            {/each}
                        </div>

                        <h1
                            class="text-2xl md:text-3xl font-bold text-gray-900 leading-tight"
                        >
                            {document.title}
                        </h1>

                        <p class="text-gray-500 mt-3">
                            Publicado el {formatDate(document.publishedAt)}
                        </p>
                    </div>

                    <!-- Actions -->
                    <div
                        class="p-4 bg-gray-50 border-b border-gray-100 flex flex-wrap gap-3"
                    >
                        <a
                            href={document.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition"
                        >
                            📥 Descargar PDF
                        </a>
                        <button
                            on:click={() =>
                                navigator.clipboard.writeText(
                                    window.location.href,
                                )}
                            class="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 hover:border-cyan-400 text-gray-700 font-semibold rounded-lg transition"
                        >
                            🔗 Copiar enlace
                        </button>
                    </div>

                    <!-- PDF Viewer -->
                    <div class="p-4">
                        <div
                            class="bg-gray-100 rounded-lg overflow-hidden border border-gray-200"
                            style="height: 80vh;"
                        >
                            {#if document.pdfUrl}
                                <object
                                    data={document.pdfUrl}
                                    type="application/pdf"
                                    width="100%"
                                    height="100%"
                                    title={document.title}
                                >
                                    <div
                                        class="flex flex-col items-center justify-center h-full text-gray-500 p-8 text-center"
                                    >
                                        <p class="mb-4">
                                            Tu navegador no soporta la vista
                                            previa de PDF.
                                        </p>
                                        <a
                                            href={document.pdfUrl}
                                            target="_blank"
                                            class="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition"
                                        >
                                            Abrir PDF en nueva pestaña
                                        </a>
                                    </div>
                                </object>
                            {:else}
                                <div
                                    class="flex items-center justify-center h-full text-gray-400"
                                >
                                    <p>
                                        Documento no disponible para
                                        previsualización.
                                    </p>
                                </div>
                            {/if}
                        </div>
                    </div>

                    <!-- Description -->
                    {#if document.excerpt}
                        <div class="p-6">
                            <h2 class="font-semibold text-gray-800 mb-3">
                                Descripción
                            </h2>
                            <p class="text-gray-600 leading-relaxed">
                                {document.excerpt}
                            </p>
                        </div>
                    {/if}
                </article>
            </div>

            <!-- Sidebar -->
            <aside class="space-y-6">
                <!-- Related Documents -->
                <div class="bg-white rounded-xl border border-gray-200 p-5">
                    <h3 class="font-bold text-gray-800 mb-4">
                        📚 Documentos relacionados
                    </h3>
                    <div class="space-y-3">
                        {#each relatedDocs as doc}
                            <a
                                href="/biblioteca/doc/{doc.slug}"
                                class="block p-3 bg-gray-50 hover:bg-cyan-50 rounded-lg transition group"
                            >
                                <h4
                                    class="text-sm font-semibold text-gray-800 group-hover:text-cyan-600 line-clamp-2"
                                >
                                    {doc.title}
                                </h4>
                                <p class="text-xs text-gray-500 mt-1">
                                    {formatDate(doc.publishedAt)}
                                </p>
                            </a>
                        {:else}
                            <p class="text-sm text-gray-500">
                                No hay documentos relacionados
                            </p>
                        {/each}
                    </div>
                </div>

                <!-- Quick Actions -->
                <div
                    class="bg-gradient-to-br from-cyan-600 to-blue-700 rounded-xl p-5 text-white"
                >
                    <h3 class="font-bold mb-3">
                        🔍 ¿No encontrás lo que buscás?
                    </h3>
                    <p class="text-cyan-100 text-sm mb-4">
                        Usá nuestro buscador avanzado para filtrar por año,
                        categoría y más.
                    </p>
                    <a
                        href="/biblioteca"
                        class="inline-block px-4 py-2 bg-white text-cyan-700 font-semibold rounded-lg hover:bg-cyan-50 transition"
                    >
                        Ir al buscador
                    </a>
                </div>
            </aside>
        </div>
    </main>
</div>

<style>
</style>
