<script lang="ts">
    import { page } from "$app/stores";
    import {
        getCapacitacion,
        type Capacitacion,
    } from "$lib/data/adecra-capacitaciones";
    import { error } from "@sveltejs/kit";

    $: slug = $page.params.slug as string;
    $: capacitacion = slug ? getCapacitacion(slug) : undefined;

    $: if (!capacitacion) {
        error(404, "Capacitación no encontrada");
    }
</script>

<svelte:head>
    {#if capacitacion}
        <title>{capacitacion.title} - ADECRA + CEDIM</title>
        <meta name="description" content={capacitacion.seoDescription} />
    {/if}
</svelte:head>

{#if capacitacion}
    <main class="bg-gray-50">
        <!-- Hero Section -->
        <section class="relative py-24 text-white overflow-hidden">
            <div
                class="absolute inset-0 bg-cover bg-bottom"
                style="background-image: url('{capacitacion.heroImage}')"
            ></div>
            <div class="absolute inset-0 bg-black opacity-50"></div>
            <div class="relative container mx-auto px-4 text-center">
                <h1 class="text-3xl md:text-5xl font-bold mb-4">
                    {capacitacion.title}
                </h1>
                <nav class="text-white text-sm">
                    <a href="/" class="hover:underline">Home</a> &gt;
                    <a href="/capacitaciones" class="hover:underline"
                        >Capacitaciones y congresos</a
                    >
                    &gt;
                    <span class="text-[var(--primary-cyan)]"
                        >Capacitaciones</span
                    >
                </nav>
            </div>
        </section>

        <!-- Video + Intro Section -->
        <section class="relative bg-white overflow-hidden pt-24 pb-32">
            <div class="container mx-auto px-4">
                <div
                    class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                >
                    {#if capacitacion.videoUrl}
                        <div class="relative">
                            <div
                                class="aspect-video overflow-hidden rounded-2xl bg-black/70 shadow-xl"
                            >
                                <iframe
                                    class="h-full w-full"
                                    src={capacitacion.videoUrl}
                                    title={capacitacion.title}
                                    frameborder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen
                                ></iframe>
                            </div>
                        </div>
                    {/if}
                    <div class="space-y-6">
                        <h3
                            class="text-xl sm:text-2xl font-bold leading-tight text-[var(--primary-cyan)]"
                        >
                            {capacitacion.seoDescription}
                        </h3>
                        <div class="text-gray-600 space-y-4">
                            {#each capacitacion.intro.split("\n\n") as paragraph}
                                <p>{paragraph}</p>
                            {/each}
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Info Cards Section -->
        <section class="bg-gray-50 py-20">
            <div class="container mx-auto px-4">
                <div
                    class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    <!-- Course Info -->
                    <div class="rounded-2xl bg-white p-8 shadow-md">
                        <div
                            class="mb-4 flex items-center gap-3 text-[var(--primary-cyan)]"
                        >
                            <span class="text-2xl">📅</span>
                            <span
                                class="font-semibold uppercase tracking-wide text-sm"
                                >Información del curso</span
                            >
                        </div>
                        <ul class="space-y-3 text-sm text-gray-600">
                            <li>
                                <b>Modalidad:</b><br />{capacitacion.info
                                    .modalidad}
                            </li>
                            <li><b>Días:</b><br />{capacitacion.info.dias}</li>
                            <li>
                                <b>Horarios:</b><br />{capacitacion.info
                                    .horarios}
                            </li>
                            <li>
                                <b>Carga horaria:</b><br />{capacitacion.info
                                    .cargaHoraria}
                            </li>
                            <li>
                                <b>Estrategia de enseñanza:</b><br
                                />{capacitacion.info.estrategia}
                            </li>
                            <li>
                                <b>Requisitos de inscripción:</b><br
                                />{capacitacion.info.requisitos}
                            </li>
                        </ul>
                    </div>

                    <!-- Directors -->
                    <div class="rounded-2xl bg-white p-8 shadow-md">
                        <div
                            class="mb-4 flex items-center gap-3 text-[var(--primary-cyan)]"
                        >
                            <span class="text-2xl">👨‍🏫</span>
                            <span
                                class="font-semibold uppercase tracking-wide text-sm"
                                >Directores</span
                            >
                        </div>
                        <ul class="space-y-3 text-sm text-gray-600">
                            {#each capacitacion.directores as director}
                                <li>
                                    <b>{director.name}</b><br
                                    />{director.institution}
                                </li>
                            {/each}
                        </ul>
                    </div>

                    <!-- Pricing -->
                    <div class="rounded-2xl bg-white p-8 shadow-md">
                        <div
                            class="mb-4 flex items-center gap-3 text-[var(--primary-cyan)]"
                        >
                            <span class="text-2xl">💰</span>
                            <span
                                class="font-semibold uppercase tracking-wide text-sm"
                                >Aranceles</span
                            >
                        </div>
                        <ul class="space-y-3 text-sm text-gray-600">
                            <li>
                                <b>Matrícula:</b><br />{capacitacion.aranceles
                                    .matricula}
                            </li>
                            <li>
                                <b>Cuotas:</b><br />{capacitacion.aranceles
                                    .cuotas}
                            </li>
                            {#if capacitacion.aranceles.descuento}
                                <li>
                                    <b>Descuento:</b><br />{capacitacion
                                        .aranceles.descuento}
                                </li>
                            {/if}
                        </ul>
                    </div>
                </div>

                <div class="mt-12 flex flex-wrap gap-4 justify-center">
                    <a
                        href="mailto:{capacitacion.contactEmail}"
                        class="px-8 py-3 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors"
                    >
                        Más información: {capacitacion.contactEmail}
                    </a>
                </div>
            </div>
        </section>

        <!-- Temario Section -->
        <section class="bg-white py-20">
            <div class="container mx-auto px-4">
                <div class="flex text-nowrap items-center mb-8">
                    <h2 class="text-3xl font-bold text-gray-800">Temario</h2>
                    <div
                        class="border-b-2 border-[var(--primary-cyan)] ml-4 w-full"
                    ></div>
                </div>
                <p class="text-gray-600 leading-relaxed max-w-4xl">
                    {capacitacion.temario}
                </p>
            </div>
        </section>

        <!-- Faculty Section (if available) -->
        {#if capacitacion.docentesPrincipales || capacitacion.coordinadores}
            <section class="bg-gray-50 py-20">
                <div class="container mx-auto px-4">
                    {#if capacitacion.docentesPrincipales}
                        <div class="rounded-3xl bg-white p-10 shadow-xl mb-10">
                            <h3
                                class="text-2xl font-bold text-[var(--primary-cyan)] mb-6"
                            >
                                Cuerpo Docente
                            </h3>
                            <ul
                                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-gray-600 text-sm"
                            >
                                {#each capacitacion.docentesPrincipales as docente}
                                    <li>{docente}</li>
                                {/each}
                            </ul>
                        </div>
                    {/if}

                    {#if capacitacion.coordinadores}
                        <div class="rounded-3xl bg-white p-10 shadow-xl">
                            <h3
                                class="text-2xl font-bold text-[var(--primary-cyan)] mb-6"
                            >
                                Equipo Coordinador
                            </h3>
                            <ul
                                class="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-600 text-sm"
                            >
                                {#each capacitacion.coordinadores as coordinador}
                                    <li>{coordinador}</li>
                                {/each}
                            </ul>
                        </div>
                    {/if}

                    <div class="mt-12 flex flex-wrap gap-4 justify-center">
                        <a
                            href="/biblioteca?tag=programa-{slug}"
                            class="px-8 py-3 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors"
                        >
                            ¡Mirá el programa acá!
                        </a>
                        <a
                            href="/contacto"
                            class="px-8 py-3 border-2 border-[var(--primary-cyan)] text-[var(--primary-cyan)] rounded-full font-semibold hover:bg-[var(--primary-cyan)] hover:text-white transition-colors"
                        >
                            Inscribite
                        </a>
                    </div>
                </div>
            </section>
        {/if}

        <div class="pb-16"></div>
    </main>
{/if}
