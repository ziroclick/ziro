<script lang="ts">
    /**
     * Stats Widget
     * Display key metrics and numbers
     */
    import * as Icons from "lucide-svelte";

    export let items: {
        value: string;
        label: string;
        icon?: string;
    }[] = [];
    export let columns: 2 | 3 | 4 = 4;

    const gridColsMap: Record<number, string> = {
        2: "grid-cols-2",
        3: "grid-cols-3",
        4: "grid-cols-2 lg:grid-cols-4",
    };

    $: gridCols = gridColsMap[columns] || gridColsMap[4];

    function getIcon(name: string) {
        if (!name) return null;
        // @ts-ignore
        return Icons[name] || null;
    }
</script>

<section class="py-20 px-4 bg-gradient-to-br from-blue-600 to-purple-700">
    <div class="container mx-auto">
        <div class="grid {gridCols} gap-8 max-w-5xl mx-auto">
            {#each items as item}
                <div class="text-center">
                    {#if item.icon}
                        {@const IconComponent = getIcon(item.icon)}
                        {#if IconComponent}
                            <div
                                class="inline-flex p-3 bg-white/10 rounded-xl mb-4"
                            >
                                <svelte:component
                                    this={IconComponent}
                                    size={28}
                                    class="text-white"
                                />
                            </div>
                        {/if}
                    {/if}

                    <div class="text-4xl md:text-5xl font-bold text-white mb-2">
                        {item.value}
                    </div>
                    <div class="text-blue-100 font-medium">
                        {item.label}
                    </div>
                </div>
            {/each}
        </div>

        {#if items.length === 0}
            <div class="text-center text-white/60 py-8">
                No statistics configured.
            </div>
        {/if}
    </div>
</section>
