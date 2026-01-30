<script lang="ts">
    import type { SplitContentWidgetProps } from "@ziro/types";

    export let image: string = "";
    export let title: string = "";
    export let text: string = "";
    export let imagePosition: SplitContentWidgetProps["imagePosition"] = "left";
    export let stats: SplitContentWidgetProps["stats"] = [];
    export let buttons: SplitContentWidgetProps["buttons"] = [];

    // Layout configuration
    // Original ADECRA was 2/6 (Image) and 4/6 (Content) -> roughly 33% / 66%
    const gridCols = "xl:grid-cols-6";
    const imageSpan = "xl:col-span-2"; // 2/6
    const contentSpan = "xl:col-span-4"; // 4/6
</script>

<section class="bg-white py-12 md:py-0">
    <div class="container-fluid mx-auto">
        <div class="grid grid-cols-1 {gridCols} gap-12 relative items-stretch">
            <!-- Image Section -->
            <div
                class="w-full {imageSpan} {imagePosition === 'right'
                    ? 'xl:order-2'
                    : ''} min-h-[400px] xl:min-h-[540px] relative overflow-hidden"
            >
                {#if image}
                    <div
                        class="absolute inset-0 bg-cover bg-center transition-transform hover:scale-105 duration-700"
                        style="background-image: url('{image}')"
                    ></div>
                {:else}
                    <div class="w-full h-full bg-gray-200 animate-pulse"></div>
                {/if}
            </div>

            <!-- Content Section -->
            <div class="w-full {contentSpan} flex items-center">
                <div
                    class="grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10 gap-8"
                >
                    <!-- Text Area -->
                    <div class="md:pr-[20px]">
                        <h2
                            class="text-3xl lg:text-4xl font-bold text-gray-800 mb-6 leading-tight"
                        >
                            {title}
                        </h2>
                        <div
                            class="text-base lg:text-lg text-gray-600 mb-8 leading-relaxed prose"
                        >
                            {@html text}
                        </div>
                    </div>

                    <!-- Stats & Actions Area -->
                    <div>
                        <!-- Floating Stats Pills -->
                        {#if stats && stats.length > 0}
                            <div class="space-y-4 mb-8">
                                {#each stats as stat}
                                    <div
                                        class="flex flex-col md:flex-row w-full justify-around items-center bg-[var(--primary-cyan)] text-white p-4 rounded-3xl shadow-lg hover:shadow-xl transition-shadow transform hover:-translate-y-1"
                                    >
                                        <span
                                            class="text-3xl font-bold whitespace-nowrap"
                                            >{stat.value}</span
                                        >
                                        <span
                                            class="text-sm text-center md:text-left ml-2 leading-tight opacity-90"
                                            >{stat.label}</span
                                        >
                                    </div>
                                {/each}
                            </div>
                        {/if}

                        <!-- Buttons -->
                        {#if buttons && buttons.length > 0}
                            <div class="flex flex-col sm:flex-row gap-4">
                                {#each buttons as btn}
                                    <a
                                        href={btn.href}
                                        class="px-6 py-3 rounded-full font-bold text-center transition-all shadow-md hover:shadow-lg
                                        {btn.variant === 'primary'
                                            ? 'bg-[var(--secondary-pink)] text-white hover:bg-pink-600'
                                            : btn.variant === 'secondary'
                                              ? 'bg-gray-800 text-white hover:bg-black'
                                              : 'border-2 border-gray-300 text-gray-700 hover:border-gray-800'}"
                                    >
                                        {btn.text}
                                    </a>
                                {/each}
                            </div>
                        {/if}
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
