<script lang="ts">
    import type { FeaturesWidgetProps } from "@ziro/types";
    import * as Icons from "lucide-svelte";

    export let title: string = "";
    export let subtitle: string = "";
    export let items: FeaturesWidgetProps["items"] = [];
    export let columns: FeaturesWidgetProps["columns"] = 3;
    export let style: FeaturesWidgetProps["style"] = "cards";

    const gridColsMap: Record<number, string> = {
        2: "md:grid-cols-2",
        3: "md:grid-cols-3",
        4: "md:grid-cols-2 lg:grid-cols-4",
        5: "md:grid-cols-3 lg:grid-cols-5",
        6: "md:grid-cols-3 lg:grid-cols-6",
    };

    $: gridCols = gridColsMap[columns || 3] || gridColsMap[3];

    // Helper to get icon component dynamically
    function getIcon(name: string) {
        if (!name) return null;
        // @ts-ignore - Lucide generic access
        return Icons[name] || Icons.Circle;
    }
</script>

<section class="py-20 px-4 bg-gray-50">
    <div class="container mx-auto">
        {#if title}
            <div class="text-center mb-16 max-w-3xl mx-auto">
                <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                    {title}
                </h2>
                {#if subtitle}
                    <p class="text-lg text-gray-600">{subtitle}</p>
                {/if}
            </div>
        {/if}

        <div class="grid grid-cols-1 {gridCols} gap-8">
            {#each items as item}
                <div
                    class="group h-full transition-all duration-300
          {style === 'cards'
                        ? 'bg-white p-8 rounded-2xl shadow-sm hover:shadow-md border border-gray-100'
                        : ''}
          {style === 'minimal' ? 'text-left' : 'text-center'}
        "
                >
                    {#if item.icon}
                        <div
                            class="mb-6 inline-flex p-4 rounded-xl
              {style === 'cards'
                                ? 'bg-blue-50 text-blue-600'
                                : 'bg-transparent text-blue-600 pl-0'}
            "
                        >
                            <svelte:component
                                this={getIcon(item.icon)}
                                size={32}
                            />
                        </div>
                    {/if}

                    <h3 class="text-xl font-bold text-gray-900 mb-3">
                        {item.title}
                    </h3>

                    {#if item.desc}
                        <p class="text-gray-600 leading-relaxed">
                            {item.desc}
                        </p>
                    {/if}

                    {#if item.link}
                        <a
                            href={item.link}
                            class="mt-4 inline-flex items-center text-blue-600 font-semibold hover:text-blue-700"
                        >
                            Ver más <Icons.ArrowRight size={16} class="ml-1" />
                        </a>
                    {/if}
                </div>
            {/each}
        </div>
    </div>
</section>
