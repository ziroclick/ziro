<script context="module">
    const historicalReports = [
        {
            title: "Anuario 2023",
            description:
                "Recopilación anual de las actividades, logros y estadísticas de ADECRA + CEDIM durante el año 2023.",
            link: "/archivos/anuario-adecra-cedim-2023.pdf",
            type: "pdf",
        },
        {
            title: "Anuario 2022",
            description:
                "Recopilación anual de las actividades, logros y estadísticas de ADECRA + CEDIM durante el año 2022.",
            link: "/archivos/Anuario-2022-AdecraCedim.pdf",
            type: "pdf",
        },
        {
            title: "Gestiones 2021",
            description:
                "Informe de gestión institucional del año 2021. Detalla las principales acciones, logros y desafíos.",
            link: "/archivos/gestiones-2021-adecracedim.pdf",
            type: "pdf",
        },
        {
            title: "Gestiones 2020",
            description:
                "Informe de gestión institucional del año 2020. Año marcado por la pandemia COVID-19 y acciones extraordinarias.",
            link: "/archivos/gestiones-2020-adecradecim.pdf",
            type: "pdf",
        },
        {
            title: "Gestiones 2019",
            description:
                "Informe de gestión institucional del año 2019. Incluye las principales actividades y negociaciones.",
            link: "/archivos/gestiones-2019-adecradecim.pdf",
            type: "pdf",
        },
        {
            title: "Anuario 2018",
            description:
                "Video resumen de las actividades y logros de ADECRA + CEDIM durante el año 2018.",
            link: "https://www.youtube.com/watch?v=53SkxE8SJeg",
            type: "video",
        },
        {
            title: "Anuario 2017",
            description:
                "Video resumen de las actividades y logros de ADECRA + CEDIM durante el año 2017.",
            link: "https://www.youtube.com/watch?v=dgwQF87T1Dc",
            type: "video",
        },
        {
            title: "Gestiones 2016",
            description: "Informe de gestión institucional del año 2016.",
            link: "/archivos/gestiones-2016-adecradecim.pdf",
            type: "pdf",
        },
        {
            title: "Gestiones 2015",
            description: "Informe de gestión institucional del año 2015.",
            link: "/archivos/gestiones-2015-adecradecim.pdf",
            type: "pdf",
        },
        {
            title: "Gestiones 2014",
            description: "Informe de gestión institucional del año 2014.",
            link: "/archivos/gestiones-2014-adecradecim.pdf",
            type: "pdf",
        },
        {
            title: "Gestiones 2013",
            description: "Informe de gestión institucional del año 2013.",
            link: "/archivos/gestiones-2013-adecradecim.pdf",
            type: "pdf",
        },
    ];
</script>

<script lang="ts">
    import { fade } from "svelte/transition";
</script>

<svelte:head>
    <title>Servicios - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Servicios de ADECRA + CEDIM para profesionales del sector salud"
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
            class="absolute inset-0"
            style="background: linear-gradient(135deg, #009fe3 0%, #007eb0 100%);"
        ></div>
        <div class="relative container mx-auto px-4">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Servicios</h1>
            <nav class="text-white text-sm">
                <span><a href="/" class="hover:underline">Home</a></span> &gt;
                <span>Institucional</span>
                &gt;
                <span class="text-white">Servicios</span>
            </nav>
        </div>
    </section>

    <!-- ¿Qué Hacemos? Section -->
    <section class="py-20 bg-white">
        <div class="container mx-auto px-4">
            <h2 class="text-4xl font-bold text-gray-700 mb-12">
                ¿QUÉ HACEMOS?
            </h2>

            <div class="max-w-5xl space-y-6">
                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Representamos</strong> a las entidades asociadas
                            ante los poderes públicos y los organismos privados a
                            nivel regional y nacional.
                        </p>
                    </div>
                </div>

                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Participamos</strong> en la modificación y creación
                            de normas de interés para las clínicas, sanatorios hospitales
                            privados y centros de diagnóstico.
                        </p>
                    </div>
                </div>

                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Trabajamos</strong> junto a otras cámaras para
                            analizar propuestas comunes en beneficio del sector.
                        </p>
                    </div>
                </div>

                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Formamos parte</strong> de la Liga Latinoamericana
                            de la Salud (LILAS), con el propósito de promover la mutua
                            cooperación regional y así fortalecer el desarrollo institucional
                            de cada organización integrante, a fin de incrementar
                            sus capacidades de docencia, investigación, extensión
                            y tecnología, contribuyendo de este modo a potenciar el
                            servicio que brindamos a las instituciones asociadas.
                        </p>
                    </div>
                </div>

                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Publicamos</strong> revistas y piezas editoriales
                            con el objetivo de difundir el trabajo logrado en nuestras
                            comisiones y de este modo ayudar a potenciar los resultados
                            de las instituciones privadas de salud.
                        </p>
                    </div>
                </div>

                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Confeccionamos</strong> un listado de material
                            radioactivo y servicios de medicina nuclear, reconocido
                            en el mercado y respetado por todas las instituciones
                            del sector desde hace más de 20 años.
                        </p>
                    </div>
                </div>

                <div class="flex items-start gap-4">
                    <i
                        class="fas fa-check-circle text-[var(--primary-cyan)] text-2xl mt-1"
                    ></i>
                    <div>
                        <p class="text-gray-700 leading-relaxed">
                            <strong>Organizamos</strong> cursos, jornadas y congresos
                            en todo el país a fin de promover el desarrollo y la capacitación
                            de los profesionales del sector.
                        </p>
                    </div>
                </div>
            </div>

            <div class="flex flex-wrap gap-4 mt-12">
                <a
                    href="/capacitaciones"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-full hover:bg-cyan-600 transition-colors px-8 py-3"
                    >Acceder a Cursos</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-full hover:bg-cyan-600 transition-colors px-8 py-3"
                    >Acceder a Jornadas</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-full hover:bg-cyan-600 transition-colors px-8 py-3"
                    >Acceder a Congresos</a
                >
            </div>
        </div>
    </section>

    <!-- Servicios Section -->
    <section class="py-20 bg-gray-50">
        <div class="container mx-auto px-4">
            <div class="flex text-nowrap items-center mb-12">
                <div>
                    <h2 class="text-4xl font-bold text-gray-800">Servicios</h2>
                </div>
                <div
                    class="border-b-2 border-primary border-[var(--primary-cyan)] ml-4 w-full"
                ></div>
            </div>

            <div class="max-w-4xl mx-auto space-y-24">
                <!-- Departamento de Investigaciones Económicas -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-hand-holding-usd text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            DEPARTAMENTO DE INVESTIGACIONES ECONÓMICAS
                        </h3>
                    </div>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        El Departamento de Investigaciones Económicas de
                        Adecra+Cedim genera datos confiables para sustentar las
                        negociaciones ante los poderes públicos y privados, como
                        son el Índice de Precios de Insumos para la Atención
                        Médica - que incluye los insumos Covid-19 y los
                        medicamentos utilizados en terapia intensiva-, los
                        informes de prácticas de camas con y sin internación, el
                        Observatorio de Precios de Módulos y Prácticas
                        (trimestral), las Prácticas con Internación, las
                        Prácticas sin Internación, la Encuesta de Compensaciones
                        y Beneficios del Sector y la Encuesta de Satisfacción de
                        Pacientes para clínicas y sanatorios.
                    </p>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        Cada uno de estos informes se nutre de los datos
                        brindados por las instituciones asociadas a
                        Adecra+Cedim, gracias a la activa participación de éstas
                        en relevamientos mensuales o trimestrales.
                    </p>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        Asimismo, mensualmente se analiza el panorama económico,
                        el cual compila las principales novedades económicas de
                        Argentina, con el fin de comprender la realidad actual
                        del país.
                    </p>

                    <div class="border-t pt-6">
                        <h4 class="font-bold text-gray-700 mb-4">Informes:</h4>
                        <ul class="space-y-2 text-gray-600">
                            <li>
                                • Índice de Precios de Insumos Médicos - IV
                                Trimestre 2022 (trimestral)
                            </li>
                            <li>
                                • Serie Histórica del Índice de Efectos de
                                Insumos para la Atención Médica (trimestral)
                            </li>
                            <li>
                                • Índice de Precios de Insumos Covid-19
                                (trimestral)
                            </li>
                            <li>
                                • Informe de Medicamentos de Terapia Intensiva
                                (trimestral)
                            </li>
                            <li>
                                • Observatorio de Precios de Módulos y Prácticas
                                (trimestral)
                            </li>
                            <li>• Prácticas con Internación</li>
                            <li>• Prácticas sin Internación</li>
                            <li>• Encuesta de Satisfacción de Paciente</li>
                            <li>
                                • Encuesta de Compensaciones y Beneficios
                                (semestral)
                            </li>
                            <li>• Panorama Económico (mensual)</li>
                            <li>• Informe económico anual</li>
                        </ul>
                    </div>
                </article>

                <!-- Departamento Legal y Análisis Tributario -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-balance-scale text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            DEPARTAMENTO LEGAL Y ANÁLISIS TRIBUTARIO
                        </h3>
                    </div>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        Asesoramos jurídicamente a nuestros asociados en materia
                        de:
                    </p>
                    <ul class="space-y-2 text-gray-600 mb-6">
                        <li>• Derecho laboral, individual y colectivo</li>
                        <li>
                            • Interpretación y aplicación de los diferentes
                            convenios laborales del sector
                        </li>
                        <li>• Derecho tributario</li>
                        <li>• Responsabilidad profesional y tributaria</li>
                        <li>
                            • Resoluciones sobre habilitaciones, reglamentos,
                            contratos y cuestiones de seguridad e higiene
                        </li>
                        <li>
                            • Integramos el consejo asesor COFELESA, entidad que
                            nuclea a los miembros de las comisiones de salud de
                            las cámaras legislativas de las diferentes
                            jurisdicciones provinciales y de la cámara
                            legislativa nacional.
                        </li>
                    </ul>
                    <p class="text-gray-600">
                        Para mayor información contactarse con Diego Rodríguez
                        Donnelly - <a
                            href="tel:+541142742526"
                            class="text-[var(--primary-cyan)] hover:underline"
                            >(011) 4274-2526 int. 112</a
                        >
                        | E-mail:
                        <a
                            href="mailto:diego@adecra.org.ar"
                            class="text-[var(--primary-cyan)] hover:underline"
                            >diego@adecra.org.ar</a
                        >
                    </p>
                </article>

                <!-- Comisiones de Trabajo -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-briefcase text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            COMISIONES DE TRABAJO
                        </h3>
                    </div>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        Generamos reuniones mensuales en las que representantes
                        de cada área de las instituciones asociadas a la cámara
                        tratan temas de interés y actualidad con el fin de
                        potenciar la labor diaria de las organizaciones de salud
                        privada.
                    </p>
                    <ul class="space-y-2 text-[var(--primary-cyan)]">
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión directiva.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Directores Médicos.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Enfermeros de Gestión.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Recursos Humanos.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Médicos Legistas.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Administración y Gestión.</a
                            >
                        </li>
                        <li>
                            • <a
                                href="/prestadores-pami"
                                class="hover:underline"
                                >Comisión de Prestadores del INSSJP.</a
                            >
                        </li>
                        <li>
                            • <a href="/salud-mental" class="hover:underline"
                                >Comisión de Salud Mental.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Radioterapia.</a
                            >
                        </li>
                        <li>
                            • <a
                                href="/medicina-nuclear"
                                class="hover:underline"
                                >Comisión de Medicina Nuclear.</a
                            >
                        </li>
                        <li>
                            • <a
                                href="/clinicas-de-rehabilitacion"
                                class="hover:underline"
                                >Comisión de Clínicas de Rehabilitación.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Prestadores Independientes.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Comisión de Establecimientos Ambulatorios.</a
                            >
                        </li>
                    </ul>
                </article>

                <!-- Servicio de Selección de Personal -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-users text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            SERVICIO DE SELECCIÓN DE PERSONAL
                        </h3>
                    </div>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        El mismo consta de un proceso integral que abarca las
                        siguientes etapas:
                    </p>
                    <ol class="space-y-3 text-gray-600 mb-6">
                        <li>
                            1. <strong
                                >Contacto con el asociado para determinar el
                                perfil buscado.</strong
                            >
                        </li>
                        <li>
                            2. <strong
                                >Armado y publicación de avisos destacados</strong
                            > en redes profesionales, webs laborales y contacto con
                            Instituciones Educativas de Carreras de Grado y Posgrado.
                            Búsqueda en bases especializadas relativas al Sector objetivo.
                        </li>
                        <li>
                            3. Selección de <strong
                                >CVs y preselección de candidatos.</strong
                            >
                        </li>
                        <li>4. <strong>Entrevista Inicial.</strong></li>
                        <li>
                            5. <strong
                                >Presentación de terna de candidatos con informe
                                completo de los mismos.</strong
                            >
                        </li>
                        <li>
                            6. <strong
                                >Solicitud de referencias laborales</strong
                            > en el caso de que los mismos fueran valorados por la
                            empresa.
                        </li>
                    </ol>
                    <p class="text-gray-600">
                        Para mayor información contactarse con Michelle
                        Kowalewski – <a
                            href="tel:+541143742526"
                            class="text-[var(--primary-cyan)] hover:underline"
                            >(011) 4374-2526</a
                        >
                        | E-mail:
                        <a
                            href="mailto:michelle@adecra.org.ar"
                            class="text-[var(--primary-cyan)] hover:underline"
                            >michelle@adecra.org.ar</a
                        >
                    </p>
                </article>

                <!-- Capacitaciones, Jornadas y Congresos -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-chalkboard-teacher text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            CAPACITACIONES, JORNADAS Y CONGRESOS
                        </h3>
                    </div>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        Organizamos cursos, jornadas y congresos a lo largo de
                        todo el país para promover el desarrollo y la
                        capacitación de los profesionales del sector en
                        distintas temáticas científicas, tecnológicas y
                        administrativas.
                    </p>
                    <div class="space-y-2 text-gray-600">
                        <p>
                            Para mayor información sobre los cursos y
                            capacitaciones <a
                                href="/capacitaciones"
                                class="text-[var(--primary-cyan)] hover:underline"
                                >hacer clic acá.</a
                            >
                        </p>
                        <p>
                            Para mayor información sobre las jornadas <a
                                href="#"
                                class="text-[var(--primary-cyan)] hover:underline"
                                >hacer clic acá.</a
                            >
                        </p>
                        <p>
                            Para mayor información sobre los congresos <a
                                href="#"
                                class="text-[var(--primary-cyan)] hover:underline"
                                >hacer clic acá.</a
                            >
                        </p>
                    </div>
                </article>

                <!-- Material Radioactivo -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-radiation text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            MATERIAL RADIOACTIVO
                        </h3>
                    </div>
                    <p class="text-gray-600 leading-relaxed mb-6">
                        Confeccionamos un listado de material radioactivo y
                        servicios de medicina nuclear, reconocido en el mercado
                        y respetado por todas las instituciones del sector desde
                        hace más de 20 años.
                    </p>
                    <p class="text-gray-600">
                        Para acceder al listado de Material Radioactivo <a
                            href="#"
                            class="text-[var(--primary-cyan)] hover:underline"
                            >hacer clic acá.</a
                        >
                    </p>
                </article>

                <!-- Publicaciones -->
                <article class="bg-white rounded-2xl p-8 shadow-sm mb-16">
                    <div
                        class="flex flex-col md:flex-row items-center gap-4 mb-6"
                    >
                        <i
                            class="fas fa-book text-[var(--primary-cyan)] text-4xl"
                        ></i>
                        <h3 class="text-xl md:text-2xl font-bold text-gray-700">
                            PUBLICACIONES
                        </h3>
                    </div>
                    <ul class="space-y-2 text-[var(--primary-cyan)]">
                        <li>
                            • <a href="#" class="hover:underline"
                                >Revista Adecra+Cedim.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Revista VEA (Visión de Enfermería Actualizada).</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Cuadernillos de Directores Médicos.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Cuadernillos de Seguridad del Paciente.</a
                            >
                        </li>
                        <li>
                            • <a href="#" class="hover:underline"
                                >Manuales de Prevención de Infecciones
                                Hospitalarias.</a
                            >
                        </li>
                    </ul>
                </article>
            </div>
        </div>
    </section>

    <!-- Gestiones ADECRA+CEDIM Section -->
    <section class="py-20 bg-white">
        <div class="container mx-auto px-4">
            <div class="flex text-nowrap items-center mb-12">
                <div>
                    <h2
                        class="text-xl md:text-2xl xl:text-4xl font-bold text-gray-800"
                    >
                        Gestiones ADECRA+CEDIM
                    </h2>
                </div>
                <div
                    class="border-b-2 border-[var(--primary-cyan)] ml-4 w-full"
                ></div>
            </div>

            <div
                class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4"
            >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Anuario 2024</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Anuario 2023</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Gestiones 2022</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Gestiones 2021</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Gestiones 2020</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Descargar Gestiones 2019</a
                >
                <a
                    href="https://www.youtube.com/watch?v=53SkxE8SJeg"
                    target="_blank"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Video Gestiones 2018</a
                >
                <a
                    href="https://www.youtube.com/watch?v=dgwQF87T1Dc"
                    target="_blank"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Ver Video Gestiones 2017</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Descargar Gestiones 2016</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Descargar Gestiones 2015</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Descargar Gestiones 2014</a
                >
                <a
                    href="#"
                    class="bg-[var(--primary-cyan)] text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors px-6 py-3 text-center"
                    >Descargar Gestiones 2013</a
                >
            </div>
        </div>
    </section>

    <!-- Historical Reports Section (Migrated from gestiones.html) -->
    <section class="py-20 bg-gray-50 border-t border-gray-200">
        <div class="container mx-auto px-4">
            <div class="flex items-center mb-12">
                <h2 class="text-3xl font-bold text-gray-800 mr-6">
                    Histórico de Gestiones
                </h2>
                <div class="h-0.5 bg-[var(--primary-cyan)] w-full"></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {#each historicalReports as report}
                    <div
                        class="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
                    >
                        <div class="h-48 overflow-hidden relative">
                            <!-- Placeholder image if original is missing/generic -->
                            <div
                                class="absolute inset-0 bg-gray-200 flex items-center justify-center text-gray-400"
                            >
                                <i class="fas fa-file-pdf text-4xl"></i>
                            </div>
                            <!-- If we had specific images we would use them here -->
                        </div>
                        <div class="p-6 flex-1 flex flex-col">
                            <h3 class="font-bold text-gray-800 mb-2 text-lg">
                                {report.title}
                            </h3>
                            <p class="text-gray-600 mb-6 text-sm flex-1">
                                {report.description}
                            </p>
                            <a
                                href={report.link}
                                target="_blank"
                                class="block w-full py-3 text-center rounded-full font-semibold transition-colors {report.type ===
                                'video'
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'bg-[var(--primary-cyan)] text-white hover:bg-cyan-600'}"
                            >
                                {report.type === "video"
                                    ? "Ver en YouTube"
                                    : "Descargar PDF"}
                            </a>
                        </div>
                    </div>
                {/each}
            </div>
        </div>
    </section>
</main>

<style>
    /* CSS variables override or local styles if needed */
</style>
