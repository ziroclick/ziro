<script lang="ts">
    import type { ContactWidgetProps } from "@ziro/types";
    import { Map, Mail, Phone } from "lucide-svelte";

    export let title: string;
    export let subtitle: string = "";
    export let showMap: boolean = false;
    export let address: string = "";
    export let email: string = "";
    export let phone: string = "";

    // Mock form submission
    let formState: "idle" | "submitting" | "success" | "error" = "idle";

    async function handleSubmit(e: SubmitEvent) {
        if (formState === "submitting") return;
        formState = "submitting";

        // Simulate API call
        setTimeout(() => {
            formState = "success";
        }, 1500);
    }
</script>

<section class="py-20 px-4 bg-white">
    <div class="container mx-auto">
        <div class="grid md:grid-cols-2 gap-12 items-start">
            <!-- Contact Info & Form -->
            <div>
                <h2 class="text-3xl font-bold mb-4">{title}</h2>
                {#if subtitle}
                    <p class="text-gray-600 mb-8">{subtitle}</p>
                {/if}

                <div class="space-y-6 mb-10">
                    {#if address}
                        <div class="flex items-start">
                            <div
                                class="bg-blue-100 p-3 rounded-full mr-4 text-blue-600"
                            >
                                <Map size={24} />
                            </div>
                            <div>
                                <h4 class="font-bold">Dirección</h4>
                                <p class="text-gray-600">{address}</p>
                            </div>
                        </div>
                    {/if}
                    {#if email}
                        <div class="flex items-start">
                            <div
                                class="bg-blue-100 p-3 rounded-full mr-4 text-blue-600"
                            >
                                <Mail size={24} />
                            </div>
                            <div>
                                <h4 class="font-bold">Email</h4>
                                <a
                                    href="mailto:{email}"
                                    class="text-gray-600 hover:text-blue-600"
                                    >{email}</a
                                >
                            </div>
                        </div>
                    {/if}
                    {#if phone}
                        <div class="flex items-start">
                            <div
                                class="bg-blue-100 p-3 rounded-full mr-4 text-blue-600"
                            >
                                <Phone size={24} />
                            </div>
                            <div>
                                <h4 class="font-bold">Teléfono</h4>
                                <a
                                    href="tel:{phone}"
                                    class="text-gray-600 hover:text-blue-600"
                                    >{phone}</a
                                >
                            </div>
                        </div>
                    {/if}
                </div>

                <!-- Form -->
                <form
                    on:submit|preventDefault={handleSubmit}
                    class="space-y-4 max-w-lg"
                >
                    {#if formState === "success"}
                        <div class="bg-green-100 text-green-800 p-4 rounded-lg">
                            ¡Gracias! Tu mensaje ha sido enviado.
                        </div>
                    {:else}
                        <div>
                            <label
                                class="block text-sm font-bold text-gray-700 mb-1"
                            >
                                Nombre
                                <input
                                    type="text"
                                    required
                                    class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mt-1"
                                    placeholder="Tu nombre"
                                />
                            </label>
                        </div>
                        <div>
                            <label
                                class="block text-sm font-bold text-gray-700 mb-1"
                            >
                                Email
                                <input
                                    type="email"
                                    required
                                    class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mt-1"
                                    placeholder="tu@email.com"
                                />
                            </label>
                        </div>
                        <div>
                            <label
                                class="block text-sm font-bold text-gray-700 mb-1"
                            >
                                Mensaje
                                <textarea
                                    required
                                    rows="4"
                                    class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mt-1"
                                    placeholder="¿En qué podemos ayudarte?"
                                ></textarea>
                            </label>
                        </div>
                        <button
                            type="submit"
                            class="w-full bg-[var(--primary-cyan)] text-white font-bold py-3 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                            disabled={formState === "submitting"}
                        >
                            {formState === "submitting"
                                ? "Enviando..."
                                : "Enviar Mensaje"}
                        </button>
                    {/if}
                </form>
            </div>

            <!-- Map Placeholder -->
            {#if showMap}
                <div
                    class="hidden md:block h-full min-h-[500px] bg-gray-200 rounded-2xl overflow-hidden relative"
                >
                    <!-- Placeholder map -->
                    <div
                        class="absolute inset-0 flex items-center justify-center text-gray-400 font-bold text-xl"
                    >
                        Google Maps Integration Mock
                    </div>
                    <!-- Real implementation would embed iframe or Maps API -->
                </div>
            {/if}
        </div>
    </div>
</section>
