<script lang="ts">
    import { onMount } from "svelte";
    import { fade } from "svelte/transition";
</script>

<svelte:head>
    <title>Adecra+Cedim - Institucional</title>
    <meta
        name="description"
        content="Conocé más sobre Adecra+Cedim, la asociación que protege y representa a las instituciones médicas privadas de Argentina"
    />
</svelte:head>

<!-- Main Content -->
<main class="bg-gray-50">
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-cover bg-bottom"
            style="background-image: url('/images/2265.jpg')"
        ></div>
        <div class="absolute inset-0 bg-[var(--primary-cyan)] opacity-80"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Adecra+Cedim</h1>
            <nav class="text-white text-sm">
                <span><a href="/" class="hover:underline">Home</a></span> &gt;
                <span>Institucional</span>
                &gt;
                <span>Adecra+Cedim</span>
            </nav>
        </div>
    </section>

    <!-- Content Section -->
    <section class="py-16">
        <div class="container mx-auto px-4">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <!-- Left Column - Image -->
                <div class="fade-in">
                    <img
                        src="/images/21202.jpg"
                        alt="Equipo médico"
                        class="w-full rounded-lg shadow-lg"
                    />
                </div>

                <!-- Right Column - Content -->
                <div class="fade-in">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6">
                        Asociación de Clínicas, Sanatorios y Hospitales Privados
                        de la Rep Argentina (Adecra) + Cámara de Entidades de
                        Diagnóstico y Tratamiento Ambulatorio (Cedim)
                    </h2>

                    <div class="space-y-4 text-gray-600 leading-relaxed">
                        <p>
                            Juntos, desde 2011, agrupamos a más de 420 entidades
                            de salud privada (clínicas, sanatorios, hospitales,
                            centros de diagnóstico y tratamiento ambulatorio) de
                            distintos puntos de la Argentina.
                        </p>
                        <p>
                            Representamos y potenciamos al sector de la salud
                            privada de la Argentina. promoviendo políticas que
                            aseguren su sostenibilidad y desarrollando
                            herramientas para optimizar tanto la gestión diaria
                            de las instituciones como las negociaciones con
                            actores públicos y privados. Asimismo, trabajamos en
                            colaboración con distintos organismos y destacados
                            referentes de cada área para promover la innovación,
                            fortalecer al sector y garantizar la mejora
                            continua, con el propósito de construir juntos un
                            sistema de salud más sólidom eficiente y sostenible
                            para nuestro país.
                        </p>
                    </div>
                </div>
            </div>

            <div
                class="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white"
            >
                <div class="fade-in">
                    <div
                        class="bg-[var(--primary-cyan)] flex justify-around items-center bg-opacity-80 rounded-full p-8 shadow-lg"
                    >
                        <div
                            class="text-3xl font-bold text-white"
                            data-count="420"
                        >
                            +420
                        </div>
                        <div
                            class="text-sm font-medium text-white ml-4 text-left"
                        >
                            Instituciones de salud asociadas
                        </div>
                    </div>
                </div>
                <div class="fade-in">
                    <div
                        class="bg-[var(--primary-cyan)] flex justify-around items-center bg-opacity-80 rounded-full p-8 shadow-lg"
                    >
                        <div
                            class="text-3xl font-bold text-white"
                            data-count="178000"
                        >
                            +178.000
                        </div>
                        <div
                            class="text-sm font-medium text-white ml-4 text-left"
                        >
                            Trabajadores impactados por nuestra región
                        </div>
                    </div>
                </div>
                <div class="fade-in">
                    <div
                        class="bg-[var(--primary-cyan)] flex justify-around items-center bg-opacity-80 rounded-full p-8 shadow-lg"
                    >
                        <div
                            class="text-3xl font-bold text-white"
                            data-count="50000"
                        >
                            +50.000
                        </div>
                        <div
                            class="text-sm font-medium text-white ml-4 text-left"
                        >
                            Cantidad de camas en todas las provincias
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Mission Section -->
    <section class="py-16 bg-white">
        <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto text-center">
                <h2 class="text-2xl font-bold text-gray-800 mb-8">
                    Con el propósito de seguir apoyando a los asociados a la
                    cámara, formamos parte de distintas organizaciones
                </h2>

                <div class="flex flex-col gap-6">
                    <!-- Organization 1 -->
                    <div
                        class="bg-white rounded-2xl p-6 shadow-lg fade-in flex flex-col md:flex-row items-center border border-gray-100"
                    >
                        <div class="w-full md:w-1/4 mb-4 md:mb-0">
                            <img
                                src="/images/sponsors/cropped-logo-UAS-1.jpg"
                                alt="UAS"
                                class="w-[200px] mx-auto object-contain"
                            />
                        </div>
                        <div class="w-full md:w-3/4">
                            <p
                                class="text-gray-600 text-sm leading-relaxed text-left"
                            >
                                Unión Argentina de Salud. Confederación que
                                nuclea a la mayoría de las organizaciones de
                                medicina privada del país.
                            </p>
                        </div>
                    </div>

                    <!-- Organization 2 -->
                    <div
                        class="bg-white rounded-2xl p-6 shadow-lg fade-in flex flex-col md:flex-row items-center border border-gray-100"
                    >
                        <div class="w-full md:w-1/4 mb-4 md:mb-0">
                            <img
                                src="/images/sponsors/medox-1.jpg"
                                alt="Medox"
                                class="w-[200px] mx-auto object-contain"
                            />
                        </div>
                        <div class="w-full md:w-3/4">
                            <p
                                class="text-gray-600 text-sm leading-relaxed text-left"
                            >
                                Plataforma de gestión y compra de insumos
                                médicos.
                            </p>
                        </div>
                    </div>

                    <!-- Organization 3 -->
                    <div
                        class="bg-white rounded-2xl p-6 shadow-lg fade-in flex flex-col md:flex-row items-center border border-gray-100"
                    >
                        <div class="w-full md:w-1/4 mb-4 md:mb-0">
                            <img
                                src="/images/sponsors/lilas-1.jpg"
                                alt="Lilas"
                                class="w-[200px] mx-auto object-contain"
                            />
                        </div>
                        <div class="w-full md:w-3/4">
                            <p
                                class="text-gray-600 text-sm leading-relaxed text-left"
                            >
                                Laboratorio de Investigación y Asistencia en
                                Salud.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Downloads Section -->
    <section class="bg-[var(--primary-cyan)] py-16 text-white">
        <div class="container mx-auto px-4">
            <div
                class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12"
            >
                <!-- Download Item 1 -->
                <div
                    class="bg-white rounded-2xl p-6 text-center shadow-lg fade-in text-gray-800 transform hover:-translate-y-1 transition-transform"
                >
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4"
                    >
                        <span class="text-2xl">📄</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">
                        Balance Adecra 2024
                    </h3>
                    <p class="text-gray-600 text-sm mb-4">
                        Descargá el balance
                    </p>
                    <a
                        href="#"
                        class="inline-block px-4 py-2 bg-[var(--primary-cyan)] text-white rounded-full text-sm font-semibold hover:bg-cyan-600 transition-colors"
                        >Descargar</a
                    >
                </div>

                <!-- Download Item 2 -->
                <div
                    class="bg-white rounded-2xl p-6 text-center shadow-lg fade-in text-gray-800 transform hover:-translate-y-1 transition-transform"
                >
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4"
                    >
                        <span class="text-2xl">📄</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">
                        Balance Cedim 2024
                    </h3>
                    <p class="text-gray-600 text-sm mb-4">
                        Descargá el balance
                    </p>
                    <a
                        href="#"
                        class="inline-block px-4 py-2 bg-[var(--primary-cyan)] text-white rounded-full text-sm font-semibold hover:bg-cyan-600 transition-colors"
                        >Descargar</a
                    >
                </div>

                <!-- Download Item 3 -->
                <div
                    class="bg-white rounded-2xl p-6 text-center shadow-lg fade-in text-gray-800 transform hover:-translate-y-1 transition-transform"
                >
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4"
                    >
                        <span class="text-2xl">📱</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Impuestos</h3>
                    <p class="text-gray-600 text-sm mb-4">Accedé al QR</p>
                    <a
                        href="#"
                        class="inline-block px-4 py-2 bg-[var(--primary-cyan)] text-white rounded-full text-sm font-semibold hover:bg-cyan-600 transition-colors"
                        >Ver QR</a
                    >
                </div>

                <!-- Download Item 4 -->
                <div
                    class="bg-white rounded-2xl p-6 text-center shadow-lg fade-in text-gray-800 transform hover:-translate-y-1 transition-transform"
                >
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4"
                    >
                        <span class="text-2xl">📝</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">
                        Nueva Inscripción
                    </h3>
                    <p class="text-gray-600 text-sm mb-4">Formulario</p>
                    <a
                        href="#"
                        class="inline-block px-4 py-2 bg-[var(--primary-cyan)] text-white rounded-full text-sm font-semibold hover:bg-cyan-600 transition-colors"
                        >Inscribirse</a
                    >
                </div>
            </div>
        </div>
    </section>
</main>

<style>
    /* Add any specific styles here */
</style>
