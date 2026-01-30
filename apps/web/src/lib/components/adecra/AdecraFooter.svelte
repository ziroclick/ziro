<script lang="ts">
    import type { SiteConfig } from "$lib/types";
    import {
        Facebook,
        Twitter,
        Linkedin,
        Youtube,
        Instagram,
        MapPin,
        Phone,
        Mail,
    } from "lucide-svelte";

    export let config: SiteConfig;
</script>

<footer class="bg-gray-800 text-white font-sans">
    <div class="container mx-auto px-4 py-12">
        <div class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-8">
            <!-- Logo and Description -->
            <div class="md:col-span-3 xl:col-span-1">
                <div
                    class="flex flex-col items-center xl:items-start text-center xl:text-left mb-6"
                >
                    <img
                        src="/images/logo-white.png"
                        alt="Adecra + Cedim"
                        class="h-12 mb-4 opacity-90"
                    />
                    <p class="text-gray-400 text-sm leading-relaxed">
                        {config.description}
                    </p>
                </div>
                <div class="flex space-x-3 justify-center xl:justify-start">
                    {#each config.social as social}
                        <a
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="bg-[#009fe3] hover:bg-[#007eb0] p-2 rounded-full transition-colors w-8 h-8 flex items-center justify-center text-white"
                        >
                            {#if social.platform === "Facebook"}
                                <Facebook size={16} />
                            {/if}
                            {#if social.platform === "Twitter"}
                                <Twitter size={16} />
                            {/if}
                            {#if social.platform === "LinkedIn"}
                                <Linkedin size={16} />
                            {/if}
                            {#if social.platform === "YouTube"}
                                <Youtube size={16} />
                            {/if}
                            {#if social.platform === "Instagram"}
                                <Instagram size={16} />
                            {/if}
                        </a>
                    {/each}
                </div>
            </div>

            <!-- Explorar -->
            <div class="hidden md:block text-center md:text-left">
                <h4 class="text-white font-semibold mb-4 text-lg">Explorar</h4>
                <ul class="space-y-2 text-sm">
                    <li>
                        <a
                            href="/autoridades"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Autoridades</a
                        >
                    </li>
                    <li>
                        <a
                            href="/mision"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Misión</a
                        >
                    </li>
                    <li>
                        <a
                            href="/staff"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Staff</a
                        >
                    </li>
                    <li>
                        <a
                            href="/socios"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Socios</a
                        >
                    </li>
                    <li>
                        <a
                            href="/capacitaciones"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Capacitaciones</a
                        >
                    </li>
                    <li>
                        <a
                            href="/investigaciones"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Investigaciones económicas</a
                        >
                    </li>
                    <li>
                        <a
                            href="/alianzas"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Alianzas estratégicas</a
                        >
                    </li>
                </ul>
            </div>

            <!-- Accesos -->
            <div class="hidden md:block text-center md:text-left">
                <h4 class="text-white font-semibold mb-4 text-lg">Accesos</h4>
                <ul class="space-y-2 text-sm">
                    {#each config.footer.main as link}
                        {#if ["Manual del asociado", "Ingresar", "Contacto"].includes(link.label)}
                            <li>
                                <a
                                    href={link.href}
                                    class="text-gray-400 hover:text-[#009fe3] transition-colors"
                                    >{link.label}</a
                                >
                            </li>
                        {/if}
                    {/each}
                    <li>
                        <a
                            href="#"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Registro</a
                        >
                    </li>
                    <li>
                        <a
                            href="#"
                            class="text-gray-400 hover:text-[#009fe3] transition-colors"
                            >Normativas</a
                        >
                    </li>
                </ul>
            </div>

            <!-- Contacto -->
            <div class="text-center md:text-left">
                <h4 class="text-white font-semibold mb-4 text-lg">Contacto</h4>
                <div class="space-y-3 text-sm text-gray-400">
                    <div
                        class="flex items-center justify-center md:justify-start gap-3"
                    >
                        <MapPin size={16} class="text-[#009fe3] shrink-0" />
                        <span>Montevideo 459 Piso 10°<br />CABA, Argentina</span
                        >
                    </div>
                    <div
                        class="flex items-center justify-center md:justify-start gap-3"
                    >
                        <Phone size={16} class="text-[#009fe3] shrink-0" />
                        <span>+54 11 2253 1655</span>
                    </div>
                    <div
                        class="flex items-center justify-center md:justify-start gap-3"
                    >
                        <Phone size={16} class="text-[#009fe3] shrink-0" />
                        <span>+54 11 4379 4508</span>
                    </div>
                    <div
                        class="flex items-center justify-center md:justify-start gap-3"
                    >
                        <Mail size={16} class="text-[#009fe3] shrink-0" />
                        <span>info@adecra.org.ar</span>
                    </div>
                    <div class="mt-4 pt-4 border-t border-gray-700">
                        <p class="text-xs">Horarios: Lun a Vie 9:00 - 18:00</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Bottom bar -->
        <div class="border-t border-gray-700 mt-12 pt-8">
            <div
                class="flex flex-col md:flex-row justify-between items-center text-xs text-gray-500"
            >
                <div class="mb-4 md:mb-0">
                    © {new Date().getFullYear()} ADECRA + CEDIM | Powered by
                    <span class="text-[#009fe3]">ZIRO CMS</span>
                </div>
                <div class="flex items-center space-x-4">
                    <span>Privacidad</span>
                    <span>Términos</span>
                </div>
            </div>
        </div>
    </div>
</footer>
