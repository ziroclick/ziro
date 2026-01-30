<script lang="ts">
    import { fade } from "svelte/transition";

    const articles = [
        {
            category: "Guías clínicas",
            title: "Guía regional de telemedicina segura",
            description:
                "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos.",
            image: "/images/17465.jpg",
            link: "#",
        },
        {
            category: "Guías clínicas",
            title: "Guía regional de telemedicina segura",
            description:
                "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos.",
            image: "/images/17465.jpg",
            link: "#",
        },
        {
            category: "Guías clínicas",
            title: "Guía regional de telemedicina segura",
            description:
                "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos.",
            image: "/images/17465.jpg",
            link: "#",
        },
        {
            category: "Guías clínicas",
            title: "Guía regional de telemedicina segura",
            description:
                "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos.",
            image: "/images/17465.jpg",
            link: "#",
        },
        {
            category: "Guías clínicas",
            title: "Guía regional de telemedicina segura",
            description:
                "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos.",
            image: "/images/17465.jpg",
            link: "#",
        },
        {
            category: "Guías clínicas",
            title: "Guía regional de telemedicina segura",
            description:
                "Recomendaciones para desplegar servicios virtuales con foco en experiencia del paciente y protección de datos.",
            image: "/images/17465.jpg",
            link: "#",
        },
    ];
</script>

<svelte:head>
    <title>Prensa - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Conocé los beneficios de ser asociado a ADECRA + CEDIM y cómo asociar tu institución médica"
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
            class="absolute inset-0 bg-cover bg-bottom"
            style="background-image: url('/images/2265.jpg')"
        ></div>
        <div class="absolute inset-0 bg-[var(--primary-cyan)] opacity-80"></div>
        <div class="relative container mx-auto px-4 text-center">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Prensa</h1>
            <nav class="text-white text-sm">
                <span><a href="/" class="hover:underline">Home</a></span> &gt;
                <span>Instituciones</span>
                &gt;
                <span>Prensa</span>
            </nav>
        </div>
    </section>

    <section class="py-24">
        <div class="container mx-auto px-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                {#each articles as article}
                    <article
                        class="rounded-[2.5rem] bg-gray-50 border border-gray-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                    >
                        <img
                            src={article.image}
                            alt="Telemedicina"
                            class="h-48 w-full object-cover"
                        />
                        <div class="p-6 flex flex-col gap-4">
                            <p
                                class="text-sm uppercase tracking-wide text-[var(--primary-cyan)] font-semibold"
                            >
                                {article.category}
                            </p>
                            <h3
                                class="text-lg font-semibold text-gray-900 leading-snug"
                            >
                                {article.title}
                            </h3>
                            <p class="text-sm text-gray-600">
                                {article.description}
                            </p>
                            <a
                                href={article.link}
                                class="text-[var(--primary-cyan)] font-semibold text-sm hover:underline"
                                >Descargar documento</a
                            >
                        </div>
                    </article>
                {/each}
            </div>

            <div class="text-center mt-16">
                <a
                    href="#"
                    class="inline-block px-8 py-3 bg-[var(--primary-cyan)] text-white font-semibold rounded-full hover:bg-cyan-600 transition-colors"
                    >Ver más</a
                >
            </div>
        </div>
    </section>
</main>
