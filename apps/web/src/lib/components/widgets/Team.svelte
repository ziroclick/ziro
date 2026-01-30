<script lang="ts">
    /**
     * Team Widget
     * Display team members or staff
     */
    export let title: string = "Meet Our Team";
    export let columns: 2 | 3 | 4 = 3;
    export let items: {
        name: string;
        role: string;
        image?: string;
        bio?: string;
    }[] = [];

    const gridColsMap: Record<number, string> = {
        2: "md:grid-cols-2",
        3: "md:grid-cols-3",
        4: "md:grid-cols-2 lg:grid-cols-4",
    };

    $: gridCols = gridColsMap[columns] || gridColsMap[3];
</script>

<section class="py-20 px-4 bg-white">
    <div class="container mx-auto">
        {#if title}
            <h2
                class="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12"
            >
                {title}
            </h2>
        {/if}

        <div class="grid grid-cols-1 {gridCols} gap-8 max-w-6xl mx-auto">
            {#each items as member}
                <div class="text-center group">
                    <!-- Photo -->
                    <div class="relative mb-6 inline-block">
                        {#if member.image}
                            <img
                                src={member.image}
                                alt={member.name}
                                class="w-40 h-40 rounded-full object-cover mx-auto shadow-lg group-hover:shadow-xl transition-shadow"
                            />
                        {:else}
                            <div
                                class="w-40 h-40 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 mx-auto flex items-center justify-center text-gray-500 text-5xl font-bold"
                            >
                                {member.name.charAt(0)}
                            </div>
                        {/if}
                    </div>

                    <!-- Info -->
                    <h3 class="text-xl font-bold text-gray-900 mb-1">
                        {member.name}
                    </h3>
                    <p class="text-blue-600 font-medium mb-3">
                        {member.role}
                    </p>
                    {#if member.bio}
                        <p
                            class="text-gray-600 text-sm leading-relaxed max-w-xs mx-auto"
                        >
                            {member.bio}
                        </p>
                    {/if}
                </div>
            {/each}
        </div>

        {#if items.length === 0}
            <div class="text-center text-gray-400 py-8">
                No team members configured.
            </div>
        {/if}
    </div>
</section>
