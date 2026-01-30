<script context="module">
    const staffMembers = [
        { name: "María Silvia Monet", role: "Gestión General" },
        { name: "Erika Perri", role: "Departamento Económico" },
        { name: "Jorge Colina", role: "Observatorio Económico" },
        { name: "Chantal de la Bouillerie", role: "Rel. Inst. y Capacitación" },
        { name: "Michelle Kowalewski", role: "Comunicación institucional" },
        {
            name: "Agustina Menéndez Behety",
            role: "Comunicación institucional",
        },
        { name: "Sofía Cavalli", role: "Prensa" },
        { name: "Diego Rodríguez Donnelly", role: "Departamento Legal" },
        { name: "Alejandra Fuente", role: "Departamento de Capacitación" },
        { name: "Catalina Sartori", role: "Departamento de Capacitación" },
        { name: "Noemí Fernández", role: "Administración" },
        { name: "Leonardo Romano", role: "Administración" },
        { name: "Horacio Castilla", role: "Administración" },
        { name: "Paula Heredia", role: "Secretaria" },
    ];

    const adecraBoard = [
        {
            name: "CHERRO Jorge Pedro",
            role: "Presidente",
            institution: "SANATORIO CONCEPCIÓN MÉDICA",
        },
        {
            name: "PESA Carlos",
            role: "Vicepresidente",
            institution: "SANATORIO 9 DE JULIO S.A.",
        },
        {
            name: "DEGROSSI Verónica",
            role: "Secretario",
            institution: "SANATORIO MODELO DE QUILMES S.A.",
        },
        {
            name: "PALTRINIERI Pablo",
            role: "Prosecretario",
            institution: "HOSPITAL PRIVADO UNIVERSITARIO DE CÓRDOBA",
        },
        {
            name: "RODRÍGUEZ CÁCERES Bibiana",
            role: "Tesorero",
            institution: "CLÍNICA BESSONE - CAMPO BELLO S.A.",
        },
        {
            name: "ARIENTI Alfredo Antonio",
            role: "Protesorero",
            institution: "CLÍNICA BAZTERRICA - JUNCAL S.A.",
        },
        {
            name: "ZIMMERMAN Edgardo",
            role: "Vocal Titular 1º",
            institution: "INSTITUTO MÉDICO RÍO CUARTO",
        },
        {
            name: "LOZADA Marcos",
            role: "Vocal Titular 2º",
            institution: "SANATORIO ALLENDE S.A.",
        },
        {
            name: "MATTERA Eduardo",
            role: "Vocal Titular 3º",
            institution: "SANATORIO FINOCHIETTO S.R.L.",
        },
        {
            name: "TOURN Mario",
            role: "Vocal Suplente 1º",
            institution: "INSTITUTO GAMMA",
        },
        {
            name: "SELEME Juan",
            role: "Vocal Suplente 2º",
            institution: "CLÍNICA DEL VALLE",
        },
        {
            name: "GOITISOLO Antonio",
            role: "Vocal Suplente 3º",
            institution: "IADT",
        },
        {
            name: "VALLEGA Diego",
            role: "Vocal Suplente 4º",
            institution: "ALICIA E. CLÍNICA DE REHABILITACIÓN",
        },
        {
            name: "NEGRO Ricardo",
            role: "Rev. Titular 1º",
            institution: "CLÍNICA SANTA CATALINA",
        },
        {
            name: "LEZAMA Martín I.",
            role: "Rev. Titular 2º",
            institution: "CLÍNICA Y MATERNIDAD SUIZO ARGENTINA",
        },
        {
            name: "ARAUZ Mónica",
            role: "Rev. Titular 3º",
            institution: "CMIC INSTITUTO OTORRINOLARINGOLÓGICO",
        },
        {
            name: "JALIL Silvia",
            role: "Rev. Suplente",
            institution: "SANATORIO PASTEUR S.A.",
        },
    ];

    const cedimBoard = [
        {
            name: "Dr. Marcelo L. Kaufman",
            role: "Presidente",
            institution: "Emergencias S.A.",
        },
        {
            name: "Dra. Eva Ávila Montequin",
            role: "Vicepresidente",
            institution: "CEMIC",
        },
        {
            name: "Dr. Rolando Depagoyan",
            role: "Secretario",
            institution: "DEYM - Depagoyan",
        },
        {
            name: "Lic. Hernán Rojas",
            role: "Tesorero",
            institution: "Diag. Oeste S.R.L.",
        },
        {
            name: "CP María Silvia Monet",
            role: "Director Ejecutivo",
            institution: "CEDIM",
        },
        {
            name: "Lic. Enrique Machado",
            role: "Vocal Titular 1º",
            institution: "Centro Médico Dr. CAMPA",
        },
        {
            name: "Fernando Gigena",
            role: "Vocal Titular 2º",
            institution: "FUESMEN",
        },
        {
            name: "Dr. Alberto San Miguel",
            role: "Vocal Titular 3º",
            institution: "FUCA S.A.",
        },
        {
            name: "Dra. Graciela Moledo",
            role: "Vocal Titular 4º",
            institution: "ENERI - Inst de Rivas",
        },
        {
            name: "Dr. Luis Garca",
            role: "Vocal Titular 5º",
            institution: "Laboratorio Lagiglia",
        },
        {
            name: "Lic. Laura Álvarez",
            role: "Vocal Suplente 1º",
            institution: "Diagnóstico San Martín",
        },
        {
            name: "Juan Manuel Paz",
            role: "Vocal Suplente 2º",
            institution: "CEGYR S.A.",
        },
        {
            name: "Ing. Marcelo Lascano",
            role: "Vocal Suplente 3º",
            institution: "Medihome S.A.",
        },
        {
            name: "Dr. Daniel Bernardo Schare",
            role: "Vocal Suplente 4º",
            institution: "Sanatorio de Niños",
        },
        {
            name: "Lic. Juan Francisco Carranza",
            role: "Vocal Suplente 5º",
            institution: "Centro Médico Deragopyan",
        },
        {
            name: "Sra. Lucía Turco",
            role: "Rev. Titular 1º",
            institution: "Fundación Médica de Río Cuarto",
        },
        {
            name: "Lic. Patricia Vázquez Soria",
            role: "Rev. Titular 2º",
            institution: "IFC Omar Carena S.R.L.",
        },
        {
            name: "Lic. Diego Di Fonzo",
            role: "Rev. Suplente 1º",
            institution: "Diagnóstico Médico OROÑO",
        },
        {
            name: "Lic. Esteban Louge",
            role: "Rev. Suplente 2º",
            institution: "Diagnóstico Médico Oroño",
        },
        {
            name: "Dra. Natalia Ferraro",
            role: "Rev. Suplente 3º",
            institution: "IMAT S.A.",
        },
    ];
</script>

<script lang="ts">
    import { fade } from "svelte/transition";
</script>

<svelte:head>
    <title>Staff y Autoridades - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Conocé a las autoridades y el equipo de trabajo de ADECRA + CEDIM."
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
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Staff</h1>
            <nav class="text-white text-sm">
                <span><a href="/" class="hover:underline">Home</a></span> &gt;
                <span
                    ><a href="/institucional" class="hover:underline"
                        >Institucional</a
                    ></span
                >
                &gt;
                <span>Staff</span>
            </nav>
        </div>
    </section>

    <!-- Intro Section -->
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
                            de salud privada (clínicas, sanatorios, hospitales
                            privados, centros de diagnóstico y tratamiento
                            ambulatorio) de distintos puntos de la Argentina.
                        </p>
                        <p>
                            Representamos y potenciamos al sector de la salud
                            privada de la Argentina, promoviendo políticas que
                            aseguren su sostenibilidad y desarrollando
                            herramientas para optimizar tanto la gestión diaria
                            de las instituciones como las negociaciones con
                            actores públicos y privados. Asimismo, trabajamos en
                            colaboración con distintos organismos y destacados
                            referentes de cada área para promover la innovación,
                            fortalecer al sector y garantizar la mejora
                            continua, con el propósito de construir juntos un
                            sistema de salud más sólido, eficiente y sostenible
                            para nuestro país.
                        </p>
                    </div>
                </div>
            </div>

            <div
                class="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white"
            >
                <div
                    class="transform hover:scale-105 transition-transform duration-300"
                >
                    <div
                        class="bg-[var(--primary-cyan)] flex justify-center items-center bg-opacity-90 rounded-2xl p-8 shadow-lg h-full"
                    >
                        <div class="text-4xl font-bold mr-4">+420</div>
                        <div class="text-left font-medium leading-tight">
                            Instituciones de<br />salud asociadas
                        </div>
                    </div>
                </div>
                <div
                    class="transform hover:scale-105 transition-transform duration-300"
                >
                    <div
                        class="bg-[var(--primary-cyan)] flex justify-center items-center bg-opacity-90 rounded-2xl p-8 shadow-lg h-full"
                    >
                        <div class="text-4xl font-bold mr-4">+178k</div>
                        <div class="text-left font-medium leading-tight">
                            Trabajadores<br />impactados
                        </div>
                    </div>
                </div>
                <div
                    class="transform hover:scale-105 transition-transform duration-300"
                >
                    <div
                        class="bg-[var(--primary-cyan)] flex justify-center items-center bg-opacity-90 rounded-2xl p-8 shadow-lg h-full"
                    >
                        <div class="text-4xl font-bold mr-4">+50k</div>
                        <div class="text-left font-medium leading-tight">
                            Cantidad de<br />camas
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Staff Team -->
    <section id="staff" class="bg-white py-16">
        <div class="container mx-auto px-4">
            <div class="flex items-center mb-12">
                <h2
                    class="text-3xl font-bold text-gray-800 whitespace-nowrap mr-6"
                >
                    Staff
                </h2>
                <div class="h-0.5 bg-[var(--primary-cyan)] w-full"></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {#each staffMembers as member}
                    <article
                        class="rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
                    >
                        <h3 class="text-lg font-bold text-gray-900 mb-2">
                            {member.name}
                        </h3>
                        <p
                            class="text-sm text-[var(--primary-cyan)] font-medium"
                        >
                            {member.role}
                        </p>
                    </article>
                {/each}
            </div>
        </div>
    </section>

    <!-- ADECRA Board -->
    <section id="comision-adecra" class="bg-gray-50 py-16">
        <div class="container mx-auto px-4">
            <div class="flex items-center mb-12">
                <h2
                    class="text-2xl md:text-3xl font-bold text-gray-800 whitespace-nowrap mr-6"
                >
                    Comisión Directiva ADECRA
                </h2>
                <div class="h-0.5 bg-[var(--primary-cyan)] w-full"></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {#each adecraBoard as member}
                    <article
                        class="rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm hover:shadow-md transition-shadow"
                    >
                        <h3 class="text-gray-900 font-bold mb-1">
                            {member.name}
                        </h3>
                        <p
                            class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2"
                        >
                            {member.role}
                        </p>
                        <p class="text-xs text-gray-600 leading-snug">
                            {member.institution}
                        </p>
                    </article>
                {/each}
            </div>
        </div>
    </section>

    <!-- CEDIM Board -->
    <section id="comision-cedim" class="bg-white py-16">
        <div class="container mx-auto px-4">
            <div class="flex items-center mb-12">
                <h2
                    class="text-2xl md:text-3xl font-bold text-gray-800 whitespace-nowrap mr-6"
                >
                    Comisión Directiva CEDIM
                </h2>
                <div class="h-0.5 bg-[var(--primary-cyan)] w-full"></div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {#each cedimBoard as member}
                    <article
                        class="rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
                    >
                        <h3 class="text-gray-900 font-bold mb-1">
                            {member.name}
                        </h3>
                        <p
                            class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2"
                        >
                            {member.role}
                        </p>
                        <p class="text-xs text-gray-600 leading-snug">
                            {member.institution}
                        </p>
                    </article>
                {/each}
            </div>
        </div>
    </section>
</main>
