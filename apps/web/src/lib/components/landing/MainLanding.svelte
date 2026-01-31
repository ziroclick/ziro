<script lang="ts">
    import { onMount } from "svelte";
    import { fade, fly } from "svelte/transition";
    import {
        Check,
        Star,
        Zap,
        Shield,
        Globe,
        Cpu,
        ArrowRight,
        Rocket,
        TrendingUp,
        Users,
        Sparkles,
    } from "lucide-svelte";

    // Data from docs/PRICING.md
    const plans = [
        {
            name: "Starter",
            price: "$39",
            period: "/mes",
            description: "Ideal para proyectos personales y emprendedores.",
            features: [
                "1 Dominio",
                "3 Usuarios",
                "10GB Storage",
                "3 Redes Sociales",
                "1K Suscriptores Newsletter",
                "100 Créditos AI",
                "Backups Semanales",
                "Soporte por Email",
            ],
            highlight: false,
            cta: "Empezar Gratis",
        },
        {
            name: "Studio Dev",
            price: "$69",
            period: "/mes",
            description: "Para desarrolladores y estudios creativos.",
            features: [
                "3 Dominios",
                "10 Usuarios",
                "50GB Storage",
                "10 Redes Sociales",
                "10K Suscriptores Newsletter",
                "500 Créditos AI",
                "Backups Diarios",
                "API Pública",
                "Editor AI Avanzado",
            ],
            highlight: true,
            cta: "Elegir Plan",
        },
        {
            name: "Enterprise",
            price: null,
            period: "",
            description: "Para empresas que necesitan escalar globalmente.",
            features: [
                "Dominios Ilimitados",
                "Usuarios Ilimitados",
                "1TB Storage",
                "Redes Sociales Ilimitadas",
                "Suscriptores Ilimitados",
                "5000 Créditos AI",
                "Backups en Tiempo Real",
                "Soporte Dedicado 24/7",
                "SLA Garantizado",
                "Onboarding Personalizado",
                "White-label Completo",
            ],
            highlight: false,
            cta: "Llamar a Ventas",
        },
        {
            name: "Enterprise+",
            price: null,
            period: "",
            description: "Infraestructura de nivel empresarial.",
            features: [
                "Todo lo de Enterprise",
                "Servidores Dedicados",
                "Compliance GDPR/SOC2",
                "Auditoría de Seguridad",
                "Account Manager Dedicado",
                "Training para Equipos",
                "Integraciones Personalizadas",
                "Migración Gratuita",
                " soporte telefónico 24/7",
            ],
            highlight: false,
            cta: "Consultar Precio",
        },
    ];

    const features = [
        {
            icon: Sparkles,
            title: "IA Integrada",
            description:
                "Genera contenido, optimiza SEO y traduce automáticamente. Tu asistente AI trabaja 24/7.",
        },
        {
            icon: Globe,
            title: "Edge Global",
            description:
                "Tu contenido carga instantáneamente en todo el mundo gracias a Cloudflare.",
        },
        {
            icon: TrendingUp,
            title: "Multiplicador de Tráfico",
            description:
                "Publica en Web, Redes y Email con un solo click. Llega a más audiencia, menos esfuerzo.",
        },
        {
            icon: Shield,
            title: "Seguridad Enterprise",
            description:
                "Backups automáticos, DDoS protection y permisos granulares. Duerme tranquilo.",
        },
    ];

    const stats = [
        { value: "10x", label: "Más Rápido" },
        { value: "5000+", label: "Creadores" },
        { value: "99.9%", label: "Uptime" },
        { value: "$0", label: "Para Empezar" },
    ];

    let visible = false;
    onMount(() => {
        visible = true;

        // Easter Egg Log
        console.log(
            "%c✨ ZIRO CMS %c\n%cListo para el futuro.",
            "font-weight: bold; font-size: 24px; color: #06b6d4; text-shadow: 0 0 10px rgba(6, 182, 212, 0.5);",
            "font-size: 14px; color: #a855f7;",
            "font-size: 12px; color: #64748b;",
        );
    });
</script>

<div
    class="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden"
>
    <!-- Background Gradients -->
    <div class="fixed inset-0 z-0 pointer-events-none">
        <div
            class="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow"
        ></div>
        <div
            class="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow delay-1000"
        ></div>
    </div>

    <div class="relative z-10">
        <!-- Navbar -->
        <nav
            class="container mx-auto px-6 py-6 flex items-center justify-between"
        >
            <div class="flex items-center gap-2">
                <div
                    class="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-cyan-500/20"
                >
                    Z
                </div>
                <span class="text-xl font-bold tracking-tight">ZIRO CMS</span>
            </div>
            <div
                class="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300"
            >
                <a href="#features" class="hover:text-white transition-colors"
                    >Features</a
                >
                <a href="#pricing" class="hover:text-white transition-colors"
                    >Precios</a
                >
                <a href="#docs" class="hover:text-white transition-colors"
                    >Docs</a
                >
            </div>
            <div class="flex items-center gap-4">
                <a
                    href="/login"
                    class="text-sm font-medium text-slate-300 hover:text-white transition-colors hidden sm:block"
                    >Iniciar Sesión</a
                >
                <a
                    href="/signup"
                    class="px-5 py-2.5 rounded-full bg-white text-slate-900 text-sm font-semibold hover:bg-cyan-50 transition-all shadow-lg hover:shadow-cyan-500/20"
                    >Empezar</a
                >
            </div>
        </nav>

        <!-- Hero Section -->
        <section
            class="container mx-auto px-6 pt-20 pb-32 text-center md:text-left"
        >
            <div class="grid md:grid-cols-2 gap-12 items-center">
                <div class="space-y-8">
                    {#if visible}
                        <div
                            in:fly={{ y: 20, duration: 800, delay: 100 }}
                            class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/50 border border-slate-800 text-xs font-medium text-cyan-400"
                        >
                            <span
                                class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"
                            ></span>
                            v1.0 Public Beta is Live
                        </div>

                        <h1
                            in:fly={{ y: 20, duration: 800, delay: 200 }}
                            class="text-5xl md:text-7xl font-bold leading-tight tracking-tight"
                        >
                            Manage content at the <span
                                class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600"
                                >Speed of Thought</span
                            >
                        </h1>

                        <p
                            in:fly={{ y: 20, duration: 800, delay: 300 }}
                            class="text-lg md:text-xl text-slate-400 max-w-xl leading-relaxed"
                        >
                            The first AI-native CMS built for the modern web.
                            Generate, manage, and publish content across all
                            channels instantly.
                        </p>

                        <div
                            in:fly={{ y: 20, duration: 800, delay: 400 }}
                            class="flex flex-col sm:flex-row gap-4"
                        >
                            <a
                                href="/signup"
                                class="px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/25 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
                            >
                                Start Building Free <ArrowRight
                                    class="w-4 h-4"
                                />
                            </a>
                            <a
                                href="#demo"
                                class="px-8 py-4 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-semibold hover:bg-slate-800 transition-all flex items-center justify-center"
                            >
                                View Demo
                            </a>
                        </div>
                    {/if}
                </div>

                <div
                    class="relative hidden md:block"
                    in:fade={{ duration: 1000, delay: 300 }}
                >
                    <!-- Abstract UI Mockup -->
                    <div class="relative w-full aspect-square max-w-lg mx-auto">
                        <div
                            class="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-purple-500/10 rounded-2xl border border-slate-800/50 backdrop-blur-xl p-6 shadow-2xl"
                        >
                            <div
                                class="w-full h-full bg-slate-900/80 rounded-lg border border-slate-800 flex flex-col overflow-hidden"
                            >
                                <div
                                    class="h-10 border-b border-slate-800 flex items-center px-4 gap-2"
                                >
                                    <div
                                        class="w-3 h-3 rounded-full bg-red-500/50"
                                    ></div>
                                    <div
                                        class="w-3 h-3 rounded-full bg-yellow-500/50"
                                    ></div>
                                    <div
                                        class="w-3 h-3 rounded-full bg-green-500/50"
                                    ></div>
                                    <div
                                        class="ml-4 h-5 w-64 bg-slate-800 rounded-md"
                                    ></div>
                                </div>
                                <div class="flex-1 p-6 space-y-4">
                                    <div class="flex gap-4">
                                        <div
                                            class="w-1/3 h-32 bg-slate-800/50 rounded-lg animate-pulse"
                                        ></div>
                                        <div class="w-2/3 space-y-3">
                                            <div
                                                class="h-6 w-3/4 bg-slate-800/50 rounded animate-pulse"
                                            ></div>
                                            <div
                                                class="h-4 w-1/2 bg-slate-800/50 rounded animate-pulse delay-75"
                                            ></div>
                                            <div
                                                class="h-20 w-full bg-slate-800/30 rounded animate-pulse delay-150"
                                            ></div>
                                        </div>
                                    </div>
                                    <div class="grid grid-cols-3 gap-4 pt-4">
                                        <div
                                            class="h-24 bg-slate-800/30 rounded-lg border border-slate-800/50"
                                        ></div>
                                        <div
                                            class="h-24 bg-slate-800/30 rounded-lg border border-slate-800/50"
                                        ></div>
                                        <div
                                            class="h-24 bg-slate-800/30 rounded-lg border border-slate-800/50"
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Floating Elements -->
                        <div
                            class="absolute -top-6 -right-6 p-4 bg-slate-800/90 backdrop-blur-md border border-slate-700 rounded-xl shadow-xl flex items-center gap-3 animate-float"
                        >
                            <div
                                class="p-2 bg-green-500/10 rounded-lg text-green-400"
                            >
                                <Check class="w-5 h-5" />
                            </div>
                            <div>
                                <div class="text-xs text-slate-400">Estado</div>
                                <div class="text-sm font-semibold text-white">
                                    Todo Operativo
                                </div>
                            </div>
                        </div>

                        <div
                            class="absolute -bottom-8 -left-8 p-4 bg-slate-800/90 backdrop-blur-md border border-slate-700 rounded-xl shadow-xl flex items-center gap-3 animate-float delay-500"
                        >
                            <div
                                class="p-2 bg-purple-500/10 rounded-lg text-purple-400"
                            >
                                <Star class="w-5 h-5" />
                            </div>
                            <div>
                                <div class="text-xs text-slate-400">
                                    Créditos AI
                                </div>
                                <div class="text-sm font-semibold text-white">
                                    5,000 / 5,000
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Features Grid -->
        <section
            id="features"
            class="py-24 bg-slate-900/50 border-y border-slate-800/50"
        >
            <div class="container mx-auto px-6">
                <div class="text-center max-w-3xl mx-auto mb-16">
                    <h2 class="text-3xl md:text-4xl font-bold mb-4">
                        Todo lo que necesitas para escalar
                    </h2>
                    <p class="text-slate-400 text-lg">
                        Herramientas poderosas diseñadas para equipos de contenido modernos.
                    </p>
                </div>

                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {#each features as feature}
                        <div
                            class="p-8 rounded-2xl bg-slate-950 border border-slate-800 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10 transition-all group"
                        >
                            <div
                                class="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform"
                            >
                                <svelte:component
                                    this={feature.icon}
                                    class="w-6 h-6"
                                />
                            </div>
                            <h3 class="text-xl font-semibold mb-3">
                                {feature.title}
                            </h3>
                            <p class="text-slate-400 leading-relaxed text-sm">
                                {feature.description}
                            </p>
                        </div>
                    {/each}
                </div>
            </div>
        </section>

        <!-- Pricing Section -->
        <section id="pricing" class="py-24 relative overflow-hidden">
            <div class="container mx-auto px-6 relative z-10">
                <div class="text-center max-w-3xl mx-auto mb-16">
                    <h2 class="text-3xl md:text-4xl font-bold mb-4">
                        Precios simples y transparentes
                    </h2>
                    <p class="text-slate-400 text-lg">
                        Elige el plan que se adapte a tu crecimiento. Sin costos ocultos.
                    </p>
                </div>

                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {#each plans as plan}
                        <div
                            class="relative p-8 rounded-2xl bg-slate-950 border {plan.highlight
                                ? 'border-cyan-500 shadow-2xl shadow-cyan-500/10 scale-105 z-10'
                                : 'border-slate-800'} transition-all flex flex-col"
                        >
                            {#if plan.highlight}
                                <div
                                    class="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-cyan-500 text-white text-xs font-bold uppercase tracking-wide shadow-lg"
                                >
                                    Most Popular
                                </div>
                            {/if}

                            <div class="mb-8">
                                <h3
                                    class="text-lg font-semibold text-slate-200"
                                >
                                    {plan.name}
                                </h3>

                                <div
                                    class="mt-4 flex items-baseline text-white"
                                >
                                    {#if plan.price}
                                        <span
                                            class="text-4xl font-bold tracking-tight"
                                            >{plan.price}</span
                                        >
                                        <span class="text-slate-500 ml-1"
                                            >{plan.period}</span
                                        >
                                    {:else}
                                        <span
                                            class="text-2xl font-bold tracking-tight"
                                        >Consultar</span>
                                    {/if}
                                </div>
                                <p class="mt-4 text-sm text-slate-400">
                                    {plan.description}
                                </p>
                            </div>

                            <ul class="space-y-4 mb-8 flex-1">
                                {#each plan.features as feature}
                                    <li
                                        class="flex items-start gap-3 text-sm text-slate-300"
                                    >
                                        <Check
                                            class="w-5 h-5 text-cyan-500 shrink-0"
                                        />
                                        <span>{feature}</span>
                                    </li>
                                {/each}
                            </ul>

                            <a
                                href="/signup?plan={plan.name.toLowerCase()}"
                                class="w-full py-3 rounded-lg text-sm font-semibold transition-all {plan.highlight
                                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25'
                                    : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-700'} text-center"
                            >
                                {plan.cta}
                            </a>
                        </div>
                    {/each}
                </div>
            </div>
        </section>

        <!-- CTA Final -->
        <section class="py-20 bg-gradient-to-r from-cyan-600 to-blue-600">
            <div class="container mx-auto px-6 text-center">
                <h2 class="text-3xl md:text-4xl font-bold mb-4 text-white">
                    ¿Listo para transformar tu contenido?
                </h2>
                <p class="text-xl text-cyan-100 mb-8 max-w-2xl mx-auto">
                    Únete a miles de creadores que ya están usando ZIRO CMS para crecer más rápido.
                </p>
                <a
                    href="/signup"
                    class="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-cyan-600 font-semibold hover:bg-cyan-50 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                >
                    Empezar Gratis Ahora <ArrowRight class="w-5 h-5" />
                </a>
            </div>
        </section>

        <!-- Footer -->
        <footer
            class="py-12 border-t border-slate-900 bg-slate-950 text-slate-400 text-sm"
        >
            <div class="container mx-auto px-6 text-center">
                <p>© 2026 ZIRO CMS. Todos los derechos reservados.</p>
            </div>
        </footer>
    </div>
</div>

<style>
    /* Custom Animations */
    @keyframes float {
        0%,
        100% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-10px);
        }
    }
    .animate-float {
        animation: float 6s ease-in-out infinite;
    }
    .animate-pulse-slow {
        animation: pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
</style>
