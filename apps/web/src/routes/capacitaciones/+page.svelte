<script lang="ts">
    import { fade } from "svelte/transition";
    import { onMount } from "svelte";

    // Testimonials Data
    const testimonials = [
        {
            text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat.",
            author: "Juana Doe",
            role: "Alumna de Capacitación",
            image: "/images/641940.jpg",
        },
        {
            text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat.",
            author: "Juana Doe",
            role: "Alumna de Capacitación",
            image: "/images/641940.jpg",
        },
        {
            text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat.",
            author: "Juana Doe",
            role: "Alumna de Capacitación",
            image: "/images/641940.jpg",
        },
        {
            text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat.",
            author: "Juana Doe",
            role: "Alumna de Capacitación",
            image: "/images/641940.jpg",
        },
    ];

    let currentSlide = 0;

    const nextSlide = () => {
        currentSlide = (currentSlide + 1) % testimonials.length;
    };

    const prevSlide = () => {
        currentSlide =
            (currentSlide - 1 + testimonials.length) % testimonials.length;
    };
</script>

<svelte:head>
    <title>Capacitaciones y Congresos - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Capacitaciones y congresos de ADECRA + CEDIM para profesionales del sector salud"
    />
    <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    />
</svelte:head>

<main>
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-cover bg-bottom"
            style="background-image: url('/images/2265.jpg')"
        ></div>
        <div class="absolute inset-0 bg-black opacity-50"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Capacitaciones</h1>
            <nav class="text-white text-sm">
                <span><a href="/" class="hover:underline">Home</a></span> &gt;
                <span>Capacitaciones y congresos</span>
                &gt;
                <span class="text-[var(--primary-cyan)]">Capacitaciones</span>
            </nav>
        </div>
    </section>

    <!-- Capacitaciones -->
    <section class="py-20 bg-white">
        <div class="container mx-auto px-4">
            <div class="flex text-nowrap items-center mb-16">
                <div class="">
                    <h2 class="text-2xl md:text-4xl font-bold text-gray-800">
                        Capacitaciones 2025
                    </h2>
                </div>
                <div
                    class="border-b-2 border-[var(--primary-cyan)] ml-4 w-full text-right"
                ></div>
            </div>

            <!-- Grid de capacitaciones - Primera fila (3 columnas) -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <!-- Capacitación 1 -->
                <div
                    class="bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row"
                >
                    <img
                        src="/images/3785.jpg"
                        alt=""
                        class="w-full md:w-1/3 h-[200px] md:h-full object-cover flex-shrink-0"
                    />
                    <div class="p-4 flex flex-col justify-between flex-1">
                        <div>
                            <h3 class="font-bold text-gray-800 mb-2 text-sm">
                                Diplomatura en dirección de establecimientos de
                                salud
                            </h3>
                            <p
                                class="text-gray-600 mb-2 text-xs leading-relaxed"
                            >
                                Curso integral de administración y gestión de
                                instituciones de salud privada
                            </p>
                            <div
                                class="flex items-center justify-between mb-3 text-xs text-gray-500"
                            >
                                <span>12 módulos</span>
                                <span>Virtual</span>
                            </div>
                        </div>
                        <a
                            href="/capacitaciones/diplomatura-en-direccion-de-establecimientos-de-salud"
                            class="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-blue-600 transition-colors text-center"
                        >
                            Ver más
                        </a>
                    </div>
                </div>

                <!-- Capacitación 2 -->
                <div
                    class="bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row"
                >
                    <img
                        src="/images/2149152535.jpg"
                        alt=""
                        class="w-full md:w-1/3 h-[200px] md:h-full object-cover flex-shrink-0"
                    />
                    <div class="p-4 flex flex-col justify-between flex-1">
                        <div>
                            <h3 class="font-bold text-gray-800 mb-2 text-sm">
                                Curso de posgrado de gestión para jefes de
                                enfermería
                            </h3>
                            <p
                                class="text-gray-600 mb-2 text-xs leading-relaxed"
                            >
                                Implementación de sistemas de calidad y
                                seguridad del paciente
                            </p>
                            <div
                                class="flex items-center justify-between mb-3 text-xs text-gray-500"
                            >
                                <span>8 módulos</span>
                                <span>Presencial</span>
                            </div>
                        </div>
                        <a
                            href="/capacitaciones/curso-de-posgrado-gestion-de-jefaturas-en-areas-de-enfermeria"
                            class="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-green-600 transition-colors text-center"
                        >
                            Ver más
                        </a>
                    </div>
                </div>

                <!-- Capacitación 3 -->
                <div
                    class="bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row"
                >
                    <img
                        src="/images/2148829324.jpg"
                        alt="Tecnología Médica"
                        class="w-full md:w-1/3 h-[200px] md:h-full object-cover flex-shrink-0"
                    />
                    <div class="p-4 flex flex-col justify-between flex-1">
                        <div>
                            <h3 class="font-bold text-gray-800 mb-2 text-sm">
                                Curso de facturación para los prestadores de
                                salud
                            </h3>
                            <p
                                class="text-gray-600 mb-2 text-xs leading-relaxed"
                            >
                                Actualización en equipamiento y nuevas
                                tecnologías sanitarias
                            </p>
                            <div
                                class="flex items-center justify-between mb-3 text-xs text-gray-500"
                            >
                                <span>10 módulos</span>
                                <span>Híbrida</span>
                            </div>
                        </div>
                        <a
                            href="/capacitaciones/curso-de-facturacion-para-los-prestadores-de-salud"
                            class="bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-purple-600 transition-colors text-center"
                        >
                            Ver más
                        </a>
                    </div>
                </div>
            </div>

            <!-- Segunda fila (2 columnas centradas) -->
            <div
                class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto"
            >
                <!-- Capacitación 4 -->
                <div
                    class="bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row"
                >
                    <img
                        src="/images/2149281072.jpg"
                        alt=""
                        class="w-full md:w-1/3 h-[200px] md:h-full object-cover flex-shrink-0"
                    />
                    <div class="p-4 flex flex-col justify-between flex-1">
                        <div>
                            <h3 class="font-bold text-gray-800 mb-2 text-sm">
                                Diplomatura gestión digital en instituciones de
                                salud
                            </h3>
                            <p
                                class="text-gray-600 mb-2 text-xs leading-relaxed"
                            >
                                Gestión farmacéutica y control de medicamentos
                                en instituciones
                            </p>
                            <div
                                class="flex items-center justify-between mb-3 text-xs text-gray-500"
                            >
                                <span>6 módulos</span>
                                <span>Virtual</span>
                            </div>
                        </div>
                        <a
                            href="/capacitaciones/diplomatura-gestion-digital-en-instituciones-de-salud"
                            class="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-red-600 transition-colors text-center"
                        >
                            Ver más
                        </a>
                    </div>
                </div>

                <!-- Capacitación 5 -->
                <div
                    class="bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row"
                >
                    <img
                        src="/images/23013.jpg"
                        alt=""
                        class="w-full md:w-1/3 h-[200px] md:h-full object-cover flex-shrink-0"
                    />
                    <div class="p-4 flex flex-col justify-between flex-1">
                        <div>
                            <h3 class="font-bold text-gray-800 mb-2 text-sm">
                                Curso de nivelación de matemática y estadística
                                para gestión en enfermería
                            </h3>
                            <p
                                class="text-gray-600 mb-2 text-xs leading-relaxed"
                            >
                                Desarrollo profesional y actualización en
                                cuidados de enfermería
                            </p>
                            <div
                                class="flex items-center justify-between mb-3 text-xs text-gray-500"
                            >
                                <span>9 módulos</span>
                                <span>Presencial</span>
                            </div>
                        </div>
                        <a
                            href="/capacitaciones/curso-de-nivelacion-matematica-y-estadistica-para-gestion-de-enfermeria"
                            class="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-orange-600 transition-colors text-center"
                        >
                            Ver más
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Special Discounts -->
    <section class="py-16 bg-gray-50">
        <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto text-center">
                <div
                    class="bg-white rounded-3xl p-12 shadow-lg border-4 border-dashed border-[var(--primary-cyan)]"
                >
                    <h2 class="text-3xl font-bold text-gray-800 mb-6">
                        Descuentos Especiales para
                        <span class="text-[var(--primary-cyan)]"
                            >Adecra+Cedim</span
                        >
                    </h2>
                    <p class="text-lg text-gray-600 mb-8">
                        Los asociados de ADECRA + CEDIM acceden a descuentos
                        exclusivos en todas nuestras capacitaciones y programas
                        de formación.
                    </p>
                    <a
                        href="/asociados"
                        class="inline-block px-8 py-4 bg-[var(--primary-cyan)] text-white font-semibold rounded-full hover:bg-cyan-600 transition-colors text-lg shadow-md"
                        >Conocé los beneficios</a
                    >
                </div>
            </div>
        </div>
    </section>

    <!-- Testimonials -->
    <section class="py-16 bg-white">
        <div class="container mx-auto px-4">
            <div class="flex text-nowrap items-center mb-16">
                <div class="">
                    <h2 class="text-4xl font-bold text-gray-800">
                        Testimonios
                    </h2>
                </div>
                <div
                    class="border-b-2 border-[var(--primary-cyan)] ml-4 w-full text-right"
                ></div>
            </div>

            <div class="max-w-4xl mx-auto">
                <div
                    class="testimonial-carousel relative overflow-hidden min-h-[300px]"
                >
                    {#each testimonials as testimonial, i}
                        {#if i === currentSlide}
                            <div
                                class="testimonial-item absolute inset-0 transition-opacity duration-500 ease-in-out"
                                in:fade={{ duration: 300 }}
                            >
                                <div class="testimonial-card">
                                    <p
                                        class="text-gray-600 text-lg leading-relaxed mb-6 italic"
                                    >
                                        "{testimonial.text}"
                                    </p>
                                    <div class="flex items-center">
                                        <img
                                            src={testimonial.image}
                                            alt={testimonial.author}
                                            class="w-12 h-12 rounded-full mr-4 object-cover"
                                        />
                                        <div>
                                            <h4
                                                class="font-semibold text-gray-800"
                                            >
                                                {testimonial.author}
                                            </h4>
                                            <p
                                                class="text-[var(--primary-cyan)] text-sm"
                                            >
                                                {testimonial.role}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        {/if}
                    {/each}
                </div>

                <!-- Carousel Navigation -->
                <div class="flex justify-center mt-8 space-x-4 z-10 relative">
                    <button
                        class="carousel-prev bg-gray-200 hover:bg-gray-300 rounded-full p-3 w-12 h-12 flex items-center justify-center transition-colors"
                        on:click={prevSlide}
                    >
                        <i class="fas fa-chevron-left text-gray-600"></i>
                    </button>
                    <button
                        class="carousel-next bg-gray-200 hover:bg-gray-300 rounded-full p-3 w-12 h-12 flex items-center justify-center transition-colors"
                        on:click={nextSlide}
                    >
                        <i class="fas fa-chevron-right text-gray-600"></i>
                    </button>
                </div>
            </div>
        </div>
    </section>
</main>
