<script lang="ts">
    import { user } from "$lib/stores/auth";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import {
        Globe,
        Share2,
        Sparkles,
        Settings,
        ArrowRight,
    } from "lucide-svelte";

    // Get user's first name
    $: firstName = $user?.name?.split(" ")[0] || "Creator";

    // Construct user's site URL (assuming subdomain from organization or user)
    // For now, prompt them to configure if not set
    $: siteUrl = $user?.organizationId
        ? `https://${$user.organizationId}.ziro.click`
        : null;

    const steps = [
        {
            title: "View Your Site",
            description: "Your serverless site is live and ready.",
            icon: Globe,
            href: siteUrl || "/settings/domain",
            action: "Visit Site",
            color: "blue",
        },
        {
            title: "Connect Socials",
            description: "Link your accounts to auto-publish content.",
            icon: Share2,
            href: "/tools/social",
            action: "Connect",
            color: "pink",
        },
        {
            title: "Generate with AI",
            description: "Create professional pages in seconds.",
            icon: Sparkles,
            href: "/pages?action=generate",
            action: "Try AI",
            color: "purple",
        },
        {
            title: "Configure Domain",
            description: "Set up your custom domain name.",
            icon: Settings,
            href: "/settings/domain",
            action: "Setup",
            color: "emerald",
        },
    ];
</script>

<div
    class="min-h-screen w-full bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8 text-white relative overflow-hidden"
>
    <!-- Background Ambient Glow -->
    <div
        class="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none"
    >
        <div
            class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]"
        ></div>
        <div
            class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"
        ></div>
    </div>

    <div class="max-w-6xl mx-auto relative z-10 pt-12">
        <!-- Header -->
        <div class="mb-16 text-center">
            <h1
                class="text-5xl md:text-6xl font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400"
            >
                Welcome to ZIRO, {firstName}
            </h1>
            <p class="text-xl text-gray-400 max-w-2xl mx-auto">
                Your workspace is ready. You have 0 servers to manage and
                infinite scalability. Here's how to get started.
            </p>
        </div>

        <!-- Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {#each steps as step}
                <GlassCard
                    className="h-full flex flex-col p-6 hover:translate-y-[-4px] transition-transform duration-300"
                >
                    <div
                        class="w-12 h-12 rounded-xl bg-{step.color}-500/20 flex items-center justify-center mb-4 text-{step.color}-400"
                    >
                        <svelte:component this={step.icon} size={24} />
                    </div>
                    <h3 class="text-xl font-bold mb-2">{step.title}</h3>
                    <p class="text-gray-400 text-sm mb-6 flex-grow">
                        {step.description}
                    </p>
                    <LiquidButton
                        href={step.href}
                        variant="ghost"
                        className="w-full justify-between group bg-white/5 hover:bg-white/10"
                    >
                        {step.action}
                        <ArrowRight
                            size={16}
                            class="group-hover:translate-x-1 transition-transform"
                        />
                    </LiquidButton>
                </GlassCard>
            {/each}
        </div>

        <!-- Footer / Showcase -->
        <div class="text-center border-t border-white/10 pt-12">
            <p
                class="text-sm text-gray-500 uppercase tracking-widest font-semibold mb-4"
            >
                Powered by
            </p>
            <div
                class="flex justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500"
            >
                <!-- Placeholder logos or text -->
                <span class="font-bold flex items-center gap-2"
                    ><div class="w-2 h-2 rounded-full bg-orange-500"></div>
                    Cloudflare</span
                >
                <span class="font-bold flex items-center gap-2"
                    ><div class="w-2 h-2 rounded-full bg-blue-500"></div>
                    D1 Database</span
                >
                <span class="font-bold flex items-center gap-2"
                    ><div class="w-2 h-2 rounded-full bg-green-500"></div>
                    Workers AI</span
                >
            </div>
        </div>
    </div>
</div>
