<script lang="ts">
    export let data;
</script>

<svelte:head>
    <title>Adecra+Cedim - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Conocé más sobre ADECRA + CEDIM, la asociación que protege y representa a las instituciones médicas privadas de Argentina"
    />
</svelte:head>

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
            <a href="/" class="hover:underline">Home</a> &gt;
            <span>Institucional</span> &gt;
            <span>Adecra+Cedim</span>
        </nav>
    </div>
</section>

<!-- Content Section -->
<section class="py-16 bg-gray-50">
    <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <!-- Left Column - Image -->
            <div>
                <img
                    src="/images/21202.jpg"
                    alt="Equipo médico"
                    class="w-full rounded-lg shadow-lg"
                />
            </div>

            <!-- Right Column - Content -->
            <div>
                <h2 class="text-2xl font-bold text-gray-800 mb-6">
                    Asociación de Clínicas, Sanatorios y Hospitales Privados de
                    la Rep Argentina (Adecra) + Cámara de Entidades de
                    Diagnóstico y Tratamiento Ambulatorio (Cedim)
                </h2>

                <div class="space-y-4 text-gray-600 leading-relaxed">
                    <p>
                        Juntos, desde 2011, agrupamos a más de 420 entidades de
                        salud privada (clínicas, sanatorios, hospitales, centros
                        de diagnóstico y tratamiento ambulatorio) de distintos
                        puntos de la Argentina.
                    </p>
                    <p>
                        Representamos y potenciamos al sector de la salud
                        privada de la Argentina, promoviendo políticas que
                        aseguren su sostenibilidad y desarrollando herramientas
                        para optimizar tanto la gestión diaria de las
                        instituciones como las negociaciones con actores
                        públicos y privados. Asimismo, trabajamos en
                        colaboración con distintos organismos y destacados
                        referentes de cada área para promover la innovación,
                        fortalecer al sector y garantizar la mejora continua,
                        con el propósito de construir juntos un sistema de salud
                        más sólido, eficiente y sostenible para nuestro país.
                    </p>
                </div>
            </div>
        </div>

        <!-- Stats -->
        <div class="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div
                class="bg-[var(--primary-cyan)] flex justify-around items-center rounded-full p-8 text-white"
            >
                <span class="text-3xl font-bold">+420</span>
                <span class="ml-4 text-left text-sm"
                    >Instituciones de salud asociadas</span
                >
            </div>
            <div
                class="bg-[var(--primary-cyan)] flex justify-around items-center rounded-full p-8 text-white"
            >
                <span class="text-3xl font-bold">+178.000</span>
                <span class="ml-4 text-left text-sm"
                    >Trabajadores impactados por nuestra gestión</span
                >
            </div>
            <div
                class="bg-[var(--primary-cyan)] flex justify-around items-center rounded-full p-8 text-white"
            >
                <span class="text-3xl font-bold">+50.000</span>
                <span class="ml-4 text-left text-sm"
                    >Cantidad de camas en todas las provincias</span
                >
            </div>
        </div>
    </div>
</section>

<!-- Organizations Section -->
<section class="py-16 bg-white">
    <div class="container mx-auto px-4">
        <div class="max-w-6xl mx-auto text-center">
            <h2 class="text-2xl font-bold text-gray-800 mb-8">
                Con el propósito de seguir apoyando a los asociados a la cámara,
                formamos parte de distintas organizaciones
            </h2>

            <div class="flex flex-col gap-6">
                {#each [{ img: "cropped-logo-UAS-1.jpg", name: "Unión Argentina de Salud", desc: "La Unión Argentina de Salud (UAS) es la entidad que reúne a las principales organizaciones del sector privado de la salud." }, { img: "medox-1.jpg", name: "medOX", desc: "medOX es una plataforma de gestión e interoperabilidad que conecta a prestadores, financiadores y pacientes." }, { img: "lilas-1.jpg", name: "LILAS", desc: "Liga Latinoamericana de Salud, red regional que promueve el intercambio de experiencias y mejores prácticas." }] as org}
                    <div
                        class="bg-white rounded-2xl p-6 shadow-lg flex flex-col md:flex-row items-center"
                    >
                        <div class="w-full md:w-1/4">
                            <img
                                src="/images/sponsors/{org.img}"
                                alt={org.name}
                                class="w-[200px] mx-auto"
                            />
                        </div>
                        <div class="w-full md:w-3/4">
                            <p
                                class="text-gray-600 text-sm leading-relaxed text-left"
                            >
                                {org.desc}
                            </p>
                        </div>
                    </div>
                {/each}
            </div>
        </div>
    </div>
</section>

<!-- Downloads Section -->
<section class="bg-[var(--primary-cyan)] py-16">
    <div class="container mx-auto px-4">
        <div
            class="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
            {#each [{ icon: "📄", title: "Balance Adecra 2024", desc: "Descargá el balance", action: "Descargar" }, { icon: "📄", title: "Balance Cedim 2024", desc: "Descargá el balance", action: "Descargar" }, { icon: "📱", title: "Impuestos", desc: "Accedé al QR", action: "Ver QR" }, { icon: "📝", title: "Nueva Inscripción", desc: "Formulario", action: "Inscribirse" }] as item}
                <div class="bg-white rounded-2xl p-6 text-center shadow-lg">
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-2xl"
                    >
                        {item.icon}
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">
                        {item.title}
                    </h3>
                    <p class="text-gray-600 text-sm mb-4">{item.desc}</p>
                    <a
                        href="/contacto"
                        class="inline-block bg-[var(--primary-cyan)] text-white px-4 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
                    >
                        {item.action}
                    </a>
                </div>
            {/each}
        </div>
    </div>
</section>
