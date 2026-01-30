<script lang="ts">
    import type { HeroWidgetProps } from "@ziro/types";

    export let title: string;
    export let subtitle: string = "";
    export let style: HeroWidgetProps["style"] = "simple";
    export let image: string = "";
    // export let video: string = ''; // TODO
    export let cta: HeroWidgetProps["cta"] = undefined;
    export let alignment: HeroWidgetProps["alignment"] = "center";

    const alignClassMap: Record<string, string> = {
        left: "text-left items-start",
        center: "text-center items-center",
        right: "text-right items-end",
    };

    $: alignClass =
        alignClassMap[alignment || "center"] || alignClassMap["center"];

    const bgClassMap: Record<string, string> = {
        simple: "bg-white text-gray-900",
        gradient:
            "bg-gradient-to-r from-[var(--primary-cyan)] to-blue-600 text-white",
        image: "bg-cover bg-center text-white relative",
        video: "bg-black text-white relative",
    };

    $: bgClass = bgClassMap[style] || bgClassMap["simple"];
</script>

<section
    class="relative w-full py-20 px-4 {bgClass}"
    style={style === "image" && image
        ? `background-image: url('${image}')`
        : ""}
>
    {#if style === "image" || style === "video"}
        <div class="absolute inset-0 bg-black/50 z-0"></div>
    {/if}

    <div
        class="container mx-auto relative z-10 flex flex-col justify-center {alignClass}"
    >
        <h1
            class="text-4xl md:text-6xl font-bold mb-6 max-w-4xl tracking-tight"
        >
            {title}
        </h1>

        {#if subtitle}
            <p
                class="text-xl md:text-2xl mb-8 opacity-90 max-w-2xl leading-relaxed"
            >
                {subtitle}
            </p>
        {/if}

        {#if cta}
            <a
                href={cta.href}
                class="inline-block px-8 py-4 rounded-full font-bold transition-transform hover:scale-105 shadow-lg
        {cta.variant === 'outline'
                    ? 'border-2 border-white text-white hover:bg-white hover:text-gray-900'
                    : 'bg-[var(--secondary-pink)] text-white hover:bg-pink-600'}"
            >
                {cta.text}
            </a>
        {/if}
    </div>
</section>
