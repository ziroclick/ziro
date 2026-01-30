<script lang="ts">
    import { fade } from "svelte/transition";

    let activeTab = "adecra"; // 'adecra' or 'cedim'
    let expandedProvinces: Record<string, boolean> = {
        ARB: true, // Default open
    };

    function toggleProvince(code: string) {
        expandedProvinces[code] = !expandedProvinces[code];
    }
</script>

<svelte:head>
    <title>Asociados - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Conocé las instituciones asociadas a ADECRA + CEDIM y explorá el mapa interactivo por provincia."
    />
    <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    />
</svelte:head>

<main class="bg-gray-50">
    <!-- Hero Section -->
    <section class="relative py-24 text-white overflow-hidden">
        <div
            class="absolute inset-0 bg-cover bg-center"
            style="background-image: url('/images/21202.jpg')"
        ></div>
        <div class="absolute inset-0 bg-[var(--primary-cyan)] opacity-85"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Asociados</h1>
            <p class="max-w-2xl mx-auto text-sm md:text-base text-white/90">
                Explorá las instituciones asociadas a ADECRA + CEDIM en todo el
                país y descubrí la red federal que acompaña al sector de la
                salud privada argentina.
            </p>
        </div>
    </section>

    <!-- Associates Explorer -->
    <section class="py-16">
        <div class="container mx-auto px-4">
            <div class="max-w-3xl mx-auto text-center mb-16">
                <h2 class="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                    Instituciones en todo el país
                </h2>
                <p class="text-gray-600 mb-8">
                    Seleccioná una provincia para ver el detalle de
                    instituciones asociadas. Podés alternar entre la cámara
                    ADECRA y CEDIM.
                </p>

                <!-- Tab Navigation -->
                <div class="flex justify-center gap-4">
                    <button
                        class="px-8 py-3 rounded-full font-semibold transition-all shadow-md {activeTab ===
                        'adecra'
                            ? 'bg-[var(--primary-cyan)] text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-100'}"
                        on:click={() => (activeTab = "adecra")}
                    >
                        ADECRA
                    </button>
                    <button
                        class="px-8 py-3 rounded-full font-semibold transition-all shadow-md {activeTab ===
                        'cedim'
                            ? 'bg-[var(--primary-cyan)] text-white'
                            : 'bg-white text-gray-600 hover:bg-gray-100'}"
                        on:click={() => (activeTab = "cedim")}
                    >
                        CEDIM
                    </button>
                </div>
            </div>

            <div class="space-y-16">
                {#if activeTab === "adecra"}
                    <!-- ADECRA Content -->
                    <div in:fade class="space-y-10">
                        <header
                            class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                        >
                            <div>
                                <h3 class="text-2xl font-bold text-gray-800">
                                    Instituciones Asociadas: Adecra
                                </h3>
                                <p
                                    class="text-gray-500 text-sm md:text-base max-w-2xl"
                                >
                                    Acompañamos a clínicas, sanatorios,
                                    hospitales y centros ambulatorios privados
                                    en cada provincia.
                                </p>
                            </div>
                        </header>

                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            <!-- Map Column -->
                            <div
                                class="bg-white rounded-2xl p-8 shadow-sm h-fit sticky top-24"
                            >
                                <div
                                    class="flex items-center gap-2 text-sm text-[var(--primary-cyan)] mb-4 bg-cyan-50 p-3 rounded-lg"
                                >
                                    <i class="fas fa-info-circle"></i>
                                    <span
                                        >Mapa referencial de cobertura nacional</span
                                    >
                                </div>
                                <figure>
                                    <img
                                        src="/svg/ar.svg"
                                        alt="Mapa de Argentina con provincias"
                                        class="w-full h-auto max-h-[600px] mx-auto"
                                        loading="lazy"
                                    />
                                </figure>
                            </div>

                            <!-- List Column -->
                            <div class="space-y-4">
                                <!-- Buenos Aires -->
                                <div
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                                >
                                    <button
                                        class="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                                        on:click={() => toggleProvince("ARB")}
                                    >
                                        <span>Buenos Aires</span>
                                        <i
                                            class="fas fa-chevron-down transition-transform {expandedProvinces[
                                                'ARB'
                                            ]
                                                ? 'rotate-180'
                                                : ''}"
                                        ></i>
                                    </button>
                                    {#if expandedProvinces["ARB"]}
                                        <div
                                            class="px-6 pb-6 pt-2 bg-gray-50/50"
                                            transition:fade
                                        >
                                            <div class="mb-4">
                                                <span
                                                    class="text-[var(--primary-cyan)] text-xs font-bold uppercase tracking-wider"
                                                    >ADECRA</span
                                                >
                                                <h4
                                                    class="text-lg font-bold text-gray-800"
                                                >
                                                    Provincia de Buenos Aires
                                                </h4>
                                            </div>
                                            <ul class="space-y-3">
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Centro Médico Dr. René
                                                        Favaloro · San Isidro</span
                                                    >
                                                </li>
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Sanatorio del Norte ·
                                                        Bahía Blanca</span
                                                    >
                                                </li>
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Clínica Modelo Quilmes
                                                        · Quilmes</span
                                                    >
                                                </li>
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Hospital Privado La
                                                        Plata · La Plata</span
                                                    >
                                                </li>
                                            </ul>
                                        </div>
                                    {/if}
                                </div>

                                <!-- CABA -->
                                <div
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                                >
                                    <button
                                        class="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                                        on:click={() => toggleProvince("ARC")}
                                    >
                                        <span>CABA</span>
                                        <i
                                            class="fas fa-chevron-down transition-transform {expandedProvinces[
                                                'ARC'
                                            ]
                                                ? 'rotate-180'
                                                : ''}"
                                        ></i>
                                    </button>
                                    {#if expandedProvinces["ARC"]}
                                        <div
                                            class="px-6 pb-6 pt-2 bg-gray-50/50"
                                            transition:fade
                                        >
                                            <p class="text-gray-500 italic">
                                                Lista de instituciones en
                                                CABA...
                                            </p>
                                        </div>
                                    {/if}
                                </div>

                                <!-- Córdoba -->
                                <div
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                                >
                                    <button
                                        class="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                                        on:click={() => toggleProvince("ARX")}
                                    >
                                        <span>Córdoba</span>
                                        <i
                                            class="fas fa-chevron-down transition-transform {expandedProvinces[
                                                'ARX'
                                            ]
                                                ? 'rotate-180'
                                                : ''}"
                                        ></i>
                                    </button>
                                    {#if expandedProvinces["ARX"]}
                                        <div
                                            class="px-6 pb-6 pt-2 bg-gray-50/50"
                                            transition:fade
                                        >
                                            <p class="text-gray-500 italic">
                                                Lista de instituciones en
                                                Córdoba...
                                            </p>
                                        </div>
                                    {/if}
                                </div>

                                <!-- Santa Fe -->
                                <div
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                                >
                                    <button
                                        class="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                                        on:click={() => toggleProvince("ARS")}
                                    >
                                        <span>Santa Fe</span>
                                        <i
                                            class="fas fa-chevron-down transition-transform {expandedProvinces[
                                                'ARS'
                                            ]
                                                ? 'rotate-180'
                                                : ''}"
                                        ></i>
                                    </button>
                                    {#if expandedProvinces["ARS"]}
                                        <div
                                            class="px-6 pb-6 pt-2 bg-gray-50/50"
                                            transition:fade
                                        >
                                            <p class="text-gray-500 italic">
                                                Lista de instituciones en Santa
                                                Fe...
                                            </p>
                                        </div>
                                    {/if}
                                </div>

                                <!-- Mendoza -->
                                <div
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                                >
                                    <button
                                        class="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                                        on:click={() => toggleProvince("ARM")}
                                    >
                                        <span>Mendoza</span>
                                        <i
                                            class="fas fa-chevron-down transition-transform {expandedProvinces[
                                                'ARM'
                                            ]
                                                ? 'rotate-180'
                                                : ''}"
                                        ></i>
                                    </button>
                                    {#if expandedProvinces["ARM"]}
                                        <div
                                            class="px-6 pb-6 pt-2 bg-gray-50/50"
                                            transition:fade
                                        >
                                            <p class="text-gray-500 italic">
                                                Lista de instituciones en
                                                Mendoza...
                                            </p>
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        </div>
                    </div>
                {:else}
                    <!-- CEDIM Content -->
                    <div in:fade class="space-y-10">
                        <header
                            class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
                        >
                            <div>
                                <h3 class="text-2xl font-bold text-gray-800">
                                    Instituciones Asociadas: Cedim
                                </h3>
                                <p
                                    class="text-gray-500 text-sm md:text-base max-w-2xl"
                                >
                                    Conocé los centros de diagnóstico y
                                    tratamiento ambulatorio asociados a CEDIM en
                                    la Argentina.
                                </p>
                            </div>
                        </header>

                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                            <!-- Map Column -->
                            <div
                                class="bg-white rounded-2xl p-8 shadow-sm h-fit sticky top-24"
                            >
                                <div
                                    class="flex items-center gap-2 text-sm text-[var(--primary-cyan)] mb-4 bg-cyan-50 p-3 rounded-lg"
                                >
                                    <i class="fas fa-info-circle"></i>
                                    <span
                                        >Mapa referencial de cobertura nacional</span
                                    >
                                </div>
                                <figure>
                                    <img
                                        src="/svg/ar.svg"
                                        alt="Mapa de Argentina con provincias"
                                        class="w-full h-auto max-h-[600px] mx-auto"
                                        loading="lazy"
                                    />
                                </figure>
                            </div>

                            <!-- List Column -->
                            <div class="space-y-4">
                                <!-- Mendoza -->
                                <div
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                                >
                                    <button
                                        class="w-full px-6 py-4 flex items-center justify-between text-left font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                                        on:click={() =>
                                            toggleProvince("ARM_CEDIM")}
                                    >
                                        <span>Mendoza</span>
                                        <i
                                            class="fas fa-chevron-down transition-transform {expandedProvinces[
                                                'ARM_CEDIM'
                                            ]
                                                ? 'rotate-180'
                                                : ''}"
                                        ></i>
                                    </button>
                                    {#if expandedProvinces["ARM_CEDIM"]}
                                        <div
                                            class="px-6 pb-6 pt-2 bg-gray-50/50"
                                            transition:fade
                                        >
                                            <div class="mb-4">
                                                <span
                                                    class="text-[var(--primary-cyan)] text-xs font-bold uppercase tracking-wider"
                                                    >CEDIM</span
                                                >
                                                <h4
                                                    class="text-lg font-bold text-gray-800"
                                                >
                                                    Provincia de Mendoza
                                                </h4>
                                            </div>
                                            <ul class="space-y-3">
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Centro de Imágenes
                                                        Andinas · Mendoza
                                                        Capital</span
                                                    >
                                                </li>
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Clínica de
                                                        Especialidades Cuyo ·
                                                        Godoy Cruz</span
                                                    >
                                                </li>
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Laboratorio Los Andes ·
                                                        Luján de Cuyo</span
                                                    >
                                                </li>
                                                <li
                                                    class="flex items-start gap-3 text-gray-600"
                                                >
                                                    <span
                                                        class="w-2 h-2 rounded-full bg-[var(--primary-cyan)] mt-2 shrink-0"
                                                    ></span>
                                                    <span
                                                        >Centro Médico Valle de
                                                        Uco · Tunuyán</span
                                                    >
                                                </li>
                                            </ul>
                                        </div>
                                    {/if}
                                </div>

                                <p
                                    class="text-gray-500 italic mt-8 text-center"
                                >
                                    Más provincias disponibles próximamente...
                                </p>
                            </div>
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    </section>
</main>
