<script lang="ts">
    export let data;

    const services = [
        { icon: "networking.png", title: "Espacio de Networking" },
        { icon: "benefit.png", title: "Beneficios para asociados" },
        {
            icon: "business-and-finance.png",
            title: "Investigaciones económicas",
        },
        { icon: "news.png", title: "Prensa" },
        { icon: "mortarboard.png", title: "Capacitaciones" },
        { icon: "lecture.png", title: "Congresos y Jornadas" },
        {
            icon: "clipboard.png",
            title: "Encuesta de compensaciones y beneficios del sector privado de salud",
        },
        {
            icon: "partnership.png",
            title: "Alianzas estratégicas con beneficios para nuestros socios",
        },
        {
            icon: "rules.png",
            title: "Normativas actualizadas, de interés para nuestros asociados",
        },
        { icon: "auction.png", title: "Asesoría legal y tributaria" },
        {
            icon: "nuclear-sign.png",
            title: "Nomenclador de Material Radioactivo",
        },
    ];
</script>

<svelte:head>
    <title>Servicios para asociados - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Conocé los beneficios de ser asociado a ADECRA + CEDIM y cómo asociar tu institución médica"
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
        <h1 class="text-4xl md:text-5xl font-bold mb-4">
            Servicios para instituciones asociadas
        </h1>
        <nav class="text-white text-sm">
            <a href="/" class="hover:underline">Home</a> &gt;
            <span>Servicios</span> &gt;
            <span>Servicios para asociados</span>
        </nav>
    </div>
</section>

<!-- Services Grid -->
<section class="pt-24 bg-gray-50">
    <div class="container mx-auto px-4">
        <div class="flex items-center mb-16 flex-col md:flex-row">
            <div class="w-full md:w-1/2">
                <h2 class="text-2xl md:text-4xl font-bold text-gray-800">
                    Nuestros servicios
                </h2>
            </div>
            <div
                class="hidden md:block border-b-2 border-primary ml-4 w-full"
            ></div>
        </div>

        <!-- Grid de servicios -->
        <div
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6 mb-16"
        >
            {#each services as service}
                <div
                    class="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center"
                >
                    <div class="text-center mb-4">
                        <img
                            src="/images/icons/{service.icon}"
                            alt=""
                            class="w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4"
                        />
                    </div>
                    <h3 class="text-sm font-semibold text-gray-800">
                        {service.title}
                    </h3>
                </div>
            {/each}
        </div>
    </div>
</section>

<!-- Descuentos especiales -->
<section class="py-24 bg-gray-50">
    <div class="container mx-auto px-4">
        <div
            class="flex items-start md:items-center mb-16 flex-col md:flex-row"
        >
            <div class="w-1/2">
                <h2 class="text-2xl md:text-4xl font-bold text-gray-800">
                    Descuentos especiales
                </h2>
            </div>
            <div
                class="hidden md:block border-b-2 border-primary ml-4 w-full"
            ></div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            {#each [{ title: "Guía regional de telemedicina segura", cat: "Guías clínicas", desc: "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos." }, { title: "Manual de bioseguridad hospitalaria", cat: "Protocolos", desc: "Normativas actualizadas para la gestión de riesgos biológicos en instituciones de salud." }, { title: "Indicadores de calidad asistencial", cat: "Métricas", desc: "Framework de indicadores para medir y mejorar la calidad de atención en su institución." }] as item}
                <article
                    class="rounded-[2.5rem] bg-white border border-gray-100 shadow-sm overflow-hidden flex flex-col"
                >
                    <img
                        src="/images/17465.jpg"
                        alt={item.title}
                        class="h-48 w-full object-cover"
                    />
                    <div class="p-6 flex flex-col gap-4">
                        <p
                            class="text-sm uppercase tracking-wide text-[var(--primary-cyan)] font-semibold"
                        >
                            {item.cat}
                        </p>
                        <h3
                            class="text-lg font-semibold text-gray-900 leading-snug"
                        >
                            {item.title}
                        </h3>
                        <p class="text-sm text-gray-600">{item.desc}</p>
                        <a
                            href="/biblioteca"
                            class="text-[var(--primary-cyan)] font-semibold text-sm hover:underline"
                        >
                            Descargar documento
                        </a>
                    </div>
                </article>
            {/each}
        </div>
    </div>
</section>

<!-- CTA -->
<section class="py-16 bg-[var(--primary-cyan)]">
    <div class="container mx-auto px-4 text-center text-white">
        <h2 class="text-3xl font-bold mb-4">¿Querés asociar tu institución?</h2>
        <p class="text-lg mb-8 opacity-90">
            Completá el formulario y un asesor se pondrá en contacto.
        </p>
        <a
            href="/contacto"
            class="inline-block bg-white text-[var(--primary-cyan)] px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg"
        >
            Asociarme
        </a>
    </div>
</section>
