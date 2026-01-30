<script lang="ts">
    import { fade } from "svelte/transition";

    let formResult = "";

    const handleSubmit = async (e: Event) => {
        e.preventDefault();
        // In a real implementation, this would send data to an API endpoint
        // For now, we simulate success
        formResult =
            "Gracias por tu mensaje. Nos pondremos en contacto a la brevedad.";
        const form = e.target as HTMLFormElement;
        form.reset();
    };
</script>

<svelte:head>
    <title>Contacto - ADECRA + CEDIM</title>
    <meta
        name="description"
        content="Contactá con ADECRA + CEDIM para consultas, información sobre asociaciones y servicios"
    />
</svelte:head>

<main class="bg-gray-50">
    <!-- Hero Section -->
    <section class="bg-[var(--primary-cyan)] py-16 text-white text-center">
        <div class="container mx-auto px-4">
            <h1 class="text-4xl md:text-5xl font-bold mb-4">Contacto</h1>
            <p class="text-xl mb-8 opacity-90">Estamos aquí para ayudarte</p>
        </div>
    </section>

    <!-- Contact Section -->
    <section class="py-16 bg-white">
        <div class="container mx-auto px-4">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <!-- Contact Form -->
                <div class="fade-in">
                    <h2 class="text-3xl font-bold text-gray-800 mb-8">
                        Envianos tu consulta
                    </h2>

                    {#if formResult}
                        <div
                            class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6"
                            role="alert"
                        >
                            <span class="block sm:inline">{formResult}</span>
                        </div>
                    {/if}

                    <form class="space-y-6" on:submit={handleSubmit}>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label
                                    for="nombre"
                                    class="block text-sm font-medium text-gray-700 mb-2"
                                    >Nombre *</label
                                >
                                <input
                                    type="text"
                                    id="nombre"
                                    name="nombre"
                                    required
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none"
                                />
                            </div>
                            <div>
                                <label
                                    for="apellido"
                                    class="block text-sm font-medium text-gray-700 mb-2"
                                    >Apellido *</label
                                >
                                <input
                                    type="text"
                                    id="apellido"
                                    name="apellido"
                                    required
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                for="email"
                                class="block text-sm font-medium text-gray-700 mb-2"
                                >Email *</label
                            >
                            <input
                                type="email"
                                id="email"
                                name="email"
                                required
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none"
                            />
                        </div>

                        <div>
                            <label
                                for="telefono"
                                class="block text-sm font-medium text-gray-700 mb-2"
                                >Teléfono</label
                            >
                            <input
                                type="tel"
                                id="telefono"
                                name="telefono"
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none"
                            />
                        </div>

                        <div>
                            <label
                                for="institucion"
                                class="block text-sm font-medium text-gray-700 mb-2"
                                >Institución</label
                            >
                            <input
                                type="text"
                                id="institucion"
                                name="institucion"
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none"
                            />
                        </div>

                        <div>
                            <label
                                for="asunto"
                                class="block text-sm font-medium text-gray-700 mb-2"
                                >Asunto *</label
                            >
                            <select
                                id="asunto"
                                name="asunto"
                                required
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none bg-white"
                            >
                                <option value="">Seleccionar asunto</option>
                                <option value="asociacion"
                                    >Información sobre asociación</option
                                >
                                <option value="capacitaciones"
                                    >Capacitaciones</option
                                >
                                <option value="servicios">Servicios</option>
                                <option value="alianzas"
                                    >Alianzas estratégicas</option
                                >
                                <option value="prensa">Prensa</option>
                                <option value="otro">Otro</option>
                            </select>
                        </div>

                        <div>
                            <label
                                for="mensaje"
                                class="block text-sm font-medium text-gray-700 mb-2"
                                >Mensaje *</label
                            >
                            <textarea
                                id="mensaje"
                                name="mensaje"
                                rows="5"
                                required
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary-cyan)] focus:border-transparent outline-none"
                            ></textarea>
                        </div>

                        <div class="flex items-start">
                            <input
                                type="checkbox"
                                id="acepto"
                                name="acepto"
                                required
                                class="mt-1 mr-3 h-4 w-4 text-[var(--primary-cyan)] focus:ring-[var(--primary-cyan)] border-gray-300 rounded"
                            />
                            <label for="acepto" class="text-sm text-gray-600">
                                Acepto los <a
                                    href="#"
                                    class="text-[var(--primary-cyan)] hover:underline"
                                    >términos y condiciones</a
                                > y autorizo el tratamiento de mis datos personales
                                *
                            </label>
                        </div>

                        <button
                            type="submit"
                            class="bg-[var(--primary-cyan)] text-white font-semibold rounded-full hover:bg-cyan-600 transition-colors w-full md:w-auto px-8 py-3 shadow-lg"
                        >
                            Enviar mensaje
                        </button>
                    </form>
                </div>

                <!-- Contact Information -->
                <div class="fade-in">
                    <h2 class="text-3xl font-bold text-gray-800 mb-8">
                        Información de contacto
                    </h2>

                    <div class="space-y-8">
                        <!-- Address -->
                        <div class="flex items-start">
                            <div
                                class="bg-cyan-100 rounded-full p-3 mr-4 flex-shrink-0 text-[var(--primary-cyan)]"
                            >
                                <span class="text-xl">📍</span>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 mb-2">
                                    Dirección
                                </h3>
                                <p class="text-gray-600">
                                    Montevideo 459 Piso 10°<br />
                                    C1019ABK, Buenos Aires<br />
                                    Argentina
                                </p>
                            </div>
                        </div>

                        <!-- Phone -->
                        <div class="flex items-start">
                            <div
                                class="bg-cyan-100 rounded-full p-3 mr-4 flex-shrink-0 text-[var(--primary-cyan)]"
                            >
                                <span class="text-xl">📞</span>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 mb-2">
                                    Teléfonos
                                </h3>
                                <p class="text-gray-600">
                                    <a
                                        href="tel:+541122531655"
                                        class="hover:text-[var(--primary-cyan)] transition-colors"
                                        >+54 11 2253 1655</a
                                    ><br />
                                    <a
                                        href="tel:+541143794508"
                                        class="hover:text-[var(--primary-cyan)] transition-colors"
                                        >+54 11 4379 4508</a
                                    >
                                </p>
                            </div>
                        </div>

                        <!-- Email -->
                        <div class="flex items-start">
                            <div
                                class="bg-cyan-100 rounded-full p-3 mr-4 flex-shrink-0 text-[var(--primary-cyan)]"
                            >
                                <span class="text-xl">✉️</span>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 mb-2">
                                    Email
                                </h3>
                                <p class="text-gray-600">
                                    <a
                                        href="mailto:info@adecra.org.ar"
                                        class="hover:text-[var(--primary-cyan)] transition-colors"
                                        >info@adecra.org.ar</a
                                    >
                                </p>
                            </div>
                        </div>

                        <!-- Hours -->
                        <div class="flex items-start">
                            <div
                                class="bg-cyan-100 rounded-full p-3 mr-4 flex-shrink-0 text-[var(--primary-cyan)]"
                            >
                                <span class="text-xl">🕒</span>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 mb-2">
                                    Horarios de atención
                                </h3>
                                <p class="text-gray-600">
                                    Lunes a Viernes<br />
                                    9:00 AM - 18:00 PM
                                </p>
                            </div>
                        </div>

                        <!-- Social Media -->
                        <div class="flex items-start">
                            <div
                                class="bg-cyan-100 rounded-full p-3 mr-4 flex-shrink-0 text-[var(--primary-cyan)]"
                            >
                                <span class="text-xl">🔗</span>
                            </div>
                            <div>
                                <h3 class="font-semibold text-gray-800 mb-2">
                                    Redes sociales
                                </h3>
                                <div class="flex space-x-3">
                                    <!-- Replaced FA icons with generic placeholders or you can use lucide-svelte locally -->
                                    <a
                                        href="#"
                                        class="bg-[var(--primary-cyan)] hover:bg-cyan-600 text-white p-2 rounded-full transition-colors w-8 h-8 flex items-center justify-center"
                                        >f</a
                                    >
                                    <a
                                        href="#"
                                        class="bg-[var(--primary-cyan)] hover:bg-cyan-600 text-white p-2 rounded-full transition-colors w-8 h-8 flex items-center justify-center"
                                        >t</a
                                    >
                                    <a
                                        href="#"
                                        class="bg-[var(--primary-cyan)] hover:bg-cyan-600 text-white p-2 rounded-full transition-colors w-8 h-8 flex items-center justify-center"
                                        >in</a
                                    >
                                    <a
                                        href="#"
                                        class="bg-[var(--primary-cyan)] hover:bg-cyan-600 text-white p-2 rounded-full transition-colors w-8 h-8 flex items-center justify-center"
                                        >yt</a
                                    >
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Map Section -->
    <section class="py-16 bg-gray-50">
        <div class="container mx-auto px-4">
            <div class="text-center mb-12">
                <h2 class="text-3xl font-bold text-gray-800 mb-4">
                    Cómo llegar
                </h2>
                <p class="text-gray-600">
                    Encontranos en el corazón de Buenos Aires
                </p>
            </div>

            <div
                class="bg-white rounded-2xl shadow-lg overflow-hidden max-w-4xl mx-auto"
            >
                <!-- Using a placeholder for the map iframe for now -->
                <div
                    class="aspect-video bg-gray-200 flex items-center justify-center relative"
                >
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3283.987258485258!2d-58.390777023466185!3d-34.60447955753896!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x95bccac16616231f%3A0xe244099472dc352c!2sMontevideo%20459%2C%20C1019%20Cdad.%20Aut%C3%B3noma%20de%20Buenos%20Aires!5e0!3m2!1sen!2sar!4v1703080000000!5m2!1sen!2sar"
                        width="100%"
                        height="100%"
                        style="border:0;"
                        allowfullscreen
                        loading="lazy"
                        referrerpolicy="no-referrer-when-downgrade"
                    >
                    </iframe>
                </div>
            </div>

            <!-- Transportation Info -->
            <div
                class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 max-w-4xl mx-auto"
            >
                <div class="text-center fade-in">
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-[var(--primary-cyan)]"
                    >
                        <span class="text-2xl">🚇</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Subte</h3>
                    <p class="text-gray-600 text-sm">
                        Línea A - Estación Congreso<br />Línea E - Estación
                        Independencia
                    </p>
                </div>

                <div class="text-center fade-in">
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-[var(--primary-cyan)]"
                    >
                        <span class="text-2xl">🚌</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Colectivos</h3>
                    <p class="text-gray-600 text-sm">
                        Líneas: 7, 23, 24, 29, 45, 50, 56, 61, 74, 86, 105, 115,
                        126, 140
                    </p>
                </div>

                <div class="text-center fade-in">
                    <div
                        class="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-[var(--primary-cyan)]"
                    >
                        <span class="text-2xl">🚗</span>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Auto</h3>
                    <p class="text-gray-600 text-sm">
                        Estacionamiento disponible en la zona<br />Acceso fácil
                        desde Av. Corrientes
                    </p>
                </div>
            </div>
        </div>
    </section>

    <!-- FAQ Section -->
    <section class="py-16 bg-white">
        <div class="container mx-auto px-4">
            <div class="text-center mb-12">
                <h2 class="text-3xl font-bold text-gray-800 mb-4">
                    Preguntas frecuentes
                </h2>
            </div>

            <div class="max-w-3xl mx-auto space-y-6">
                <!-- FAQ Item 1 -->
                <div
                    class="bg-gray-50 rounded-lg p-6 fade-in border border-gray-100"
                >
                    <h3 class="font-semibold text-gray-800 mb-3">
                        ¿Cómo puedo asociar mi institución a ADECRA + CEDIM?
                    </h3>
                    <p class="text-gray-600 text-sm leading-relaxed">
                        Para asociar tu institución, podés contactarnos a través
                        de este formulario, por teléfono o email. Nuestro equipo
                        te brindará toda la información sobre requisitos y
                        beneficios.
                    </p>
                </div>

                <!-- FAQ Item 2 -->
                <div
                    class="bg-gray-50 rounded-lg p-6 fade-in border border-gray-100"
                >
                    <h3 class="font-semibold text-gray-800 mb-3">
                        ¿Qué servicios ofrecen a los asociados?
                    </h3>
                    <p class="text-gray-600 text-sm leading-relaxed">
                        Ofrecemos asesoramiento legal, capacitaciones,
                        representación gremial, alianzas estratégicas,
                        descuentos en servicios, y acceso a comisiones de
                        trabajo especializadas.
                    </p>
                </div>

                <!-- FAQ Item 3 -->
                <div
                    class="bg-gray-50 rounded-lg p-6 fade-in border border-gray-100"
                >
                    <h3 class="font-semibold text-gray-800 mb-3">
                        ¿Cuáles son los costos de asociación?
                    </h3>
                    <p class="text-gray-600 text-sm leading-relaxed">
                        Los costos varían según el tipo y tamaño de la
                        institución. Contactanos para recibir información
                        personalizada sobre las cuotas de asociación.
                    </p>
                </div>

                <!-- FAQ Item 4 -->
                <div
                    class="bg-gray-50 rounded-lg p-6 fade-in border border-gray-100"
                >
                    <h3 class="font-semibold text-gray-800 mb-3">
                        ¿Organizan eventos y capacitaciones?
                    </h3>
                    <p class="text-gray-600 text-sm leading-relaxed">
                        Sí, organizamos regularmente congresos, seminarios,
                        capacitaciones y eventos de networking para nuestros
                        asociados y la comunidad médica en general.
                    </p>
                </div>
            </div>
        </div>
    </section>
</main>
