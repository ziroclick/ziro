<script lang="ts">
    import { page } from "$app/stores";
    import { getPageContent, type PageContent } from "$lib/data/adecra-content";
    import { fade } from "svelte/transition";

    // Get the slug from the URL parameter
    $: slug = $page.params.slug;
    $: content = getPageContent(slug);

    let activeTab = "2025"; // Default for tabs
</script>

<svelte:head>
    <title>{content ? content.title : "Comisión"} - ADECRA + CEDIM</title>
    <meta
        name="description"
        content={content?.seoDescription || "Comisión de ADECRA + CEDIM"}
    />
    <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    />
</svelte:head>

{#if content}
    <main class="bg-gray-50">
        <!-- Hero Section -->
        <section class="relative py-24 text-white overflow-hidden">
            {#if content.hero.style === "gradient" || content.hero.style === "simple"}
                <div
                    class="absolute inset-0"
                    style="background: {content.hero.gradient};"
                ></div>
            {:else if content.hero.style === "image"}
                <div
                    class="absolute inset-0 bg-cover bg-center"
                    style="background-image: url('{content.hero.image}')"
                ></div>
                <div class="absolute inset-0 bg-black opacity-50"></div>
            {/if}

            <div class="relative container mx-auto px-4">
                <h1 class="text-4xl md:text-5xl font-bold mb-4">
                    {#if content.hero.title}
                        <span class="font-thin">Comisión de</span> <br />
                        {content.hero.title}
                    {:else}
                        {content.title}
                    {/if}
                </h1>
                <nav class="text-white text-sm">
                    <span><a href="/" class="hover:underline">Home</a></span>
                    &gt;
                    <span>{content.hero.breadcrumbs || "Comisiones"}</span> &gt;
                    <span class="text-white font-semibold"
                        >{content.hero.title || content.title}</span
                    >
                </nav>
            </div>
        </section>

        <!-- Intro Section (Hero Superior) -->
        {#if content.intro}
            <section class="relative overflow-hidden py-20">
                <div class="container relative mx-auto px-4">
                    <div
                        class="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
                    >
                        {#if content.intro.image}
                            <div class="relative fade-in">
                                <img
                                    src={content.intro.image}
                                    alt={content.title}
                                    class="w-[80%] md:w-[60%] m-auto shadow-2xl rounded-md object-cover"
                                />
                            </div>
                        {/if}
                        <div class="fade-in">
                            <div
                                class="mt-6 max-w-3xl leading-relaxed text-gray-600 space-y-4"
                            >
                                {@html content.intro.text}
                            </div>

                            {#if content.intro.responsible}
                                <div
                                    class="mt-8 flex flex-col md:flex-row items-center gap-5 bg-white shadow-sm border border-gray-100 rounded-[2rem] p-6"
                                >
                                    {#if content.intro.responsible.image}
                                        <div
                                            class="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-100 shrink-0"
                                        >
                                            <img
                                                src={content.intro.responsible
                                                    .image}
                                                alt="Responsable"
                                                class="w-full h-full object-cover"
                                            />
                                        </div>
                                    {/if}
                                    <div>
                                        <p class="text-sm text-gray-500">
                                            {content.intro.responsible.title}
                                        </p>
                                        <p
                                            class="font-bold text-gray-800 text-lg"
                                        >
                                            {content.intro.responsible.name}
                                        </p>
                                        <a
                                            href="mailto:{content.intro
                                                .responsible.email}"
                                            class="text-sm text-[var(--primary-cyan)] font-medium hover:underline"
                                            >{content.intro.responsible
                                                .email}</a
                                        >
                                    </div>
                                </div>
                            {/if}
                        </div>
                    </div>
                </div>
            </section>
        {/if}

        <!-- Coordinators Section -->
        <section class="bg-white py-20">
            <div class="container mx-auto px-4">
                <div class="flex items-center mb-16">
                    <h2 class="text-3xl font-bold text-gray-800 mr-6">
                        Coordinadores
                    </h2>
                    <div class="h-0.5 bg-[var(--primary-cyan)] w-full"></div>
                </div>

                {#if content.coordinators && content.coordinators.length > 0}
                    <div
                        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4"
                    >
                        {#each content.coordinators as coord}
                            <article
                                class="rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
                            >
                                {#if coord.image}
                                    <img
                                        src={coord.image}
                                        alt={coord.name}
                                        class="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-2 border-white shadow-sm"
                                    />
                                {/if}
                                <h3 class="text-lg font-bold text-gray-900">
                                    {coord.name}
                                </h3>
                                {#if coord.institution}
                                    <p
                                        class="text-sm text-gray-500 mt-2 whitespace-pre-line"
                                    >
                                        {coord.institution}
                                    </p>
                                {/if}
                            </article>
                        {/each}
                    </div>
                {:else}
                    <div class="max-w-4xl mx-auto text-center py-8">
                        <div class="inline-block p-6 bg-gray-50 rounded-full">
                            <i
                                class="fas fa-user-clock text-4xl text-gray-300 mb-2"
                            ></i>
                            <p class="text-gray-500 font-medium">
                                Información de coordinadores próximamente
                                disponible.
                            </p>
                        </div>
                    </div>
                {/if}
            </div>
        </section>

        <!-- Extra Sections -->
        {#if content.extraSections}
            {#each content.extraSections as section}
                {#if section.type === "whatsapp"}
                    <section class="bg-white pb-20">
                        <div class="container mx-auto px-4">
                            <div
                                class="max-w-3xl mx-auto rounded-xl bg-[#1ba3d8] text-white p-10 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8 transform hover:scale-[1.02] transition-transform"
                            >
                                <div>
                                    <div
                                        class="w-20 h-20 rounded-full bg-white flex items-center justify-center text-[#1ba3d8] text-3xl shadow-inner"
                                    >
                                        <i class="fa-brands fa-whatsapp"></i>
                                    </div>
                                </div>
                                <div class="text-center lg:text-left">
                                    <h3 class="text-2xl font-bold">
                                        {section.title}
                                    </h3>
                                    <p class="mt-2 text-white/90">
                                        {section.data.text}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                {:else if section.type === "tabs"}
                    <section class="bg-gray-50 py-20">
                        <div class="container mx-auto px-4">
                            <div class="flex items-center mb-8">
                                <h2
                                    class="text-3xl font-bold text-gray-800 mr-6"
                                >
                                    {section.title}
                                </h2>
                                <div
                                    class="h-0.5 bg-[var(--primary-cyan)] w-full"
                                ></div>
                            </div>

                            <!-- Tabs Header -->
                            <div class="flex flex-wrap gap-4 mb-8">
                                {#each section.data as tab}
                                    <button
                                        class="px-6 py-2 rounded-full font-semibold transition-all shadow-sm {activeTab ===
                                        tab.id
                                            ? 'bg-[var(--primary-cyan)] text-white'
                                            : 'bg-white text-gray-600 hover:bg-gray-100'}"
                                        on:click={() => (activeTab = tab.id)}
                                    >
                                        {tab.label}
                                    </button>
                                {/each}
                            </div>

                            <!-- Tab Content -->
                            {#each section.data as tab}
                                {#if activeTab === tab.id}
                                    <div
                                        in:fade
                                        class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100"
                                    >
                                        <ul
                                            class="space-y-4 text-gray-600 leading-relaxed"
                                        >
                                            {#each tab.content as item}
                                                <li
                                                    class="pl-4 border-l-4 border-[var(--primary-cyan)]"
                                                >
                                                    {@html item}
                                                </li>
                                            {/each}
                                        </ul>
                                    </div>
                                {/if}
                            {/each}
                        </div>
                    </section>
                {/if}
            {/each}
        {/if}
    </main>
{:else}
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
        <div class="text-center">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
                Página no encontrada
            </h1>
            <p class="text-gray-600 mb-8">
                La comisión que buscas no existe o está en construcción.
            </p>
            <a
                href="/"
                class="px-8 py-3 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors"
                >Volver al Home</a
            >
        </div>
    </div>
{/if}
