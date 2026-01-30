<script lang="ts">
    import { page } from "$app/stores";
    import { getPageContent, type PageContent } from "$lib/data/adecra-content";
    import { fade } from "svelte/transition";

    $: slug = $page.params.slug;
    $: content = getPageContent(slug);
</script>

<svelte:head>
    <title>{content ? content.title : "Alianza"} - ADECRA + CEDIM</title>
    <meta
        name="description"
        content={content?.seoDescription ||
            "Alianza Estratégica ADECRA + CEDIM"}
    />
    <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    />
</svelte:head>

{#if content}
    <main class="bg-gray-50">
        <!-- Hero Section -->
        <section class="bg-white py-12 border-b border-gray-100">
            <div class="container mx-auto px-4 text-center">
                {#if content.hero.image}
                    <div class="mb-8 fade-in">
                        <img
                            src={content.hero.image}
                            alt={content.title}
                            class="h-24 md:h-32 mx-auto object-contain"
                        />
                    </div>
                {:else}
                    <h1 class="text-4xl font-bold text-gray-800 mb-4">
                        {content.title}
                    </h1>
                {/if}

                <nav class="text-gray-500 text-sm">
                    <span
                        ><a
                            href="/"
                            class="hover:underline hover:text-[var(--primary-cyan)]"
                            >Home</a
                        ></span
                    >
                    &gt;
                    <span>Alianzas</span> &gt;
                    <span class="font-semibold text-gray-700"
                        >{content.title}</span
                    >
                </nav>
            </div>
        </section>

        <!-- Intro/Content Section -->
        {#if content.intro}
            <section class="py-16 bg-white">
                <div class="container mx-auto px-4">
                    <div
                        class="max-w-4xl mx-auto space-y-6 text-gray-600 leading-relaxed fade-in"
                    >
                        {@html content.intro.text}
                    </div>
                </div>
            </section>
        {/if}

        <!-- Videos Section -->
        {#if content.videos && content.videos.length > 0}
            <section class="py-16 bg-gray-50 border-t border-gray-100">
                <div class="container mx-auto px-4">
                    <div
                        class="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto"
                    >
                        {#each content.videos as video}
                            <div
                                class="bg-white p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div
                                    class="mb-4 pl-4 border-l-4 border-[var(--primary-cyan)]"
                                >
                                    <h3 class="font-bold text-xl text-gray-800">
                                        {video.title}
                                    </h3>
                                </div>
                                <div
                                    class="aspect-video bg-gray-900 rounded-xl overflow-hidden relative group cursor-pointer group"
                                >
                                    <a
                                        href={video.url}
                                        target="_blank"
                                        class="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors"
                                    >
                                        <div
                                            class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform"
                                        >
                                            <i
                                                class="fas fa-play text-white text-2xl ml-1"
                                            ></i>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        {/each}
                    </div>
                </div>
            </section>
        {/if}
    </main>
{:else}
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
        <div class="text-center">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
                Alianza no encontrada
            </h1>
            <a
                href="/"
                class="px-8 py-3 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors"
                >Volver al Home</a
            >
        </div>
    </div>
{/if}
