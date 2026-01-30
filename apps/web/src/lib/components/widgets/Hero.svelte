<script lang="ts">
    import type { HeroWidgetProps } from "@ziro/types";
    import { onMount, onDestroy } from "svelte";
    import { fade } from "svelte/transition";

    export let title: string = "";
    export let subtitle: string = "";
    export let style: HeroWidgetProps["style"] = "simple";
    export let image: string = "";
    export let cta: HeroWidgetProps["cta"] = undefined;
    export let alignment: HeroWidgetProps["alignment"] = "center";
    export let slides: HeroWidgetProps["slides"] = [];

    // Normalize input to slides array
    $: activeSlides = (slides && slides.length > 0) 
        ? slides 
        : [{ title, subtitle, image, ctaText: cta?.text, ctaHref: cta?.href }];

    let currentIndex = 0;
    let interval: any;

    const nextSlide = () => {
        currentIndex = (currentIndex + 1) % activeSlides.length;
    };

    const setSlide = (index: number) => {
        currentIndex = index;
        resetInterval();
    };

    const resetInterval = () => {
        clearInterval(interval);
        if (activeSlides.length > 1) {
            interval = setInterval(nextSlide, 5000);
        }
    };

    onMount(() => {
        if (activeSlides.length > 1) {
            interval = setInterval(nextSlide, 5000);
        }
    });

    onDestroy(() => {
        clearInterval(interval);
    });

    // Helper for alignment classes
    const alignClassMap: Record<string, string> = {
        left: "text-left items-start",
        center: "text-center items-center",
        right: "text-right items-end",
    };
    
    $: alignClass = alignClassMap[alignment || "center"] || alignClassMap["center"];

    // Background logic
    // If multiple slides, we render each slide with its own background
    // If single slide and style=simple/gradient, we use outer logic
    // But for consistency, let's render background per slide if provided, or fallback to outer style
</script>

<section class="relative w-full h-[600px] overflow-hidden bg-gray-900 text-white">
    {#each activeSlides as slide, i (i)}
        {#if i === currentIndex}
            <div 
                class="absolute inset-0 w-full h-full flex flex-col justify-center px-4 transition-opacity duration-1000"
                in:fade={{ duration: 1000 }}
                out:fade={{ duration: 1000 }}
            >
                <!-- Background Layer -->
                {#if slide.image || (i===0 && image && style === 'image')}
                    <div 
                        class="absolute inset-0 bg-cover bg-center z-0"
                        style="background-image: url('{slide.image || image}')"
                    >
                        <div class="absolute inset-0 bg-black/40"></div>
                    </div>
                {:else if style === 'gradient'}
                    <div class="absolute inset-0 bg-gradient-to-r from-[var(--primary-cyan)] to-blue-600 z-0"></div>
                {:else}
                     <div class="absolute inset-0 bg-white z-0"></div>
                {/if}

                <!-- Content Layer -->
                <div class="container mx-auto relative z-10 flex flex-col justify-center {alignClass} {style==='simple' ? 'text-gray-900' : 'text-white'}">
                    <h1 class="text-4xl md:text-6xl font-bold mb-6 max-w-4xl tracking-tight leading-tight">
                        {slide.title || title}
                    </h1>

                    {#if slide.subtitle || subtitle}
                        <p class="text-xl md:text-2xl mb-8 opacity-90 max-w-2xl leading-relaxed">
                            {slide.subtitle || subtitle}
                        </p>
                    {/if}

                    {#if (slide.ctaText && slide.ctaHref) || cta}
                        <a
                            href={slide.ctaHref || cta?.href}
                            class="inline-block px-8 py-4 rounded-full font-bold transition-transform hover:scale-105 shadow-lg bg-[var(--secondary-pink)] text-white hover:bg-pink-600"
                        >
                            {slide.ctaText || cta?.text}
                        </a>
                    {/if}
                </div>
            </div>
        {/if}
    {/each}

    <!-- Navigation Dots -->
    {#if activeSlides.length > 1}
        <div class="absolute bottom-8 left-0 right-0 z-20 flex justify-center gap-3">
            {#each activeSlides as _, i}
                <button
                    class="w-3 h-3 rounded-full transition-all {i === currentIndex ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/80'}"
                    on:click={() => setSlide(i)}
                    aria-label="Go to slide {i + 1}"
                ></button>
            {/each}
        </div>
    {/if}
</section>
