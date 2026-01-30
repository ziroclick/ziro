<script lang="ts">
    import type { CTAWidgetProps } from "@ziro/types";

    export let title: string;
    export let description: string = "";
    export let buttonText: string;
    export let buttonHref: string;
    export let background: CTAWidgetProps["background"] = "brand";
    export let backgroundImage: string = "";

    const bgClassMap: Record<string, string> = {
        light: "bg-white text-gray-900",
        dark: "bg-gray-900 text-white",
        brand: "bg-[var(--primary-cyan)] text-white",
        image: "bg-cover bg-center text-white relative",
    };

    $: bgClass = bgClassMap[background || "brand"] || bgClassMap["brand"];

    const btnClassMap: Record<string, string> = {
        light: "bg-[var(--primary-cyan)] text-white hover:bg-blue-600",
        dark: "bg-white text-gray-900 hover:bg-gray-100",
        brand: "bg-white text-[var(--primary-cyan)] hover:bg-cyan-50",
        image: "bg-white text-gray-900 hover:bg-gray-100",
    };

    $: btnClass = btnClassMap[background || "brand"] || btnClassMap["brand"];
</script>

<section
    class="py-20 px-4 {bgClass}"
    style={background === "image" && backgroundImage
        ? `background-image: url('${backgroundImage}')`
        : ""}
>
    {#if background === "image"}
        <div class="absolute inset-0 bg-black/60 z-0"></div>
    {/if}

    <div class="container mx-auto text-center relative z-10">
        <div class="max-w-3xl mx-auto">
            <h2 class="text-3xl md:text-5xl font-bold mb-6">{title}</h2>
            {#if description}
                <p class="text-xl mb-10 opacity-90">{description}</p>
            {/if}
            <a
                href={buttonHref}
                class="inline-block px-10 py-4 rounded-full font-bold text-lg shadow-lg transform transition hover:scale-105 {btnClass}"
            >
                {buttonText} // Using buttonText here
            </a>
        </div>
    </div>
</section>
