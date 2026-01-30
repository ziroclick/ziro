<script lang="ts">
    /**
     * Testimonials Widget
     * Customer reviews and quotes
     */
    import * as Icons from "lucide-svelte";

    export let title: string = "What Our Customers Say";
    export let style: "cards" | "minimal" | "slider" = "cards";
    export let items: {
        quote: string;
        author: string;
        role?: string;
        avatar?: string;
        rating?: number;
    }[] = [];
</script>

<section class="py-20 px-4 {style === 'minimal' ? 'bg-white' : 'bg-gray-50'}">
    <div class="container mx-auto">
        {#if title}
            <h2
                class="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12"
            >
                {title}
            </h2>
        {/if}

        <div
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto"
        >
            {#each items as item}
                <div
                    class="flex flex-col {style === 'cards'
                        ? 'bg-white p-8 rounded-2xl shadow-sm border border-gray-100'
                        : 'p-4'}"
                >
                    <!-- Rating Stars -->
                    {#if item.rating}
                        <div class="flex gap-1 mb-4">
                            {#each Array(5) as _, i}
                                <Icons.Star
                                    size={18}
                                    class={i < item.rating
                                        ? "text-yellow-400 fill-yellow-400"
                                        : "text-gray-200"}
                                />
                            {/each}
                        </div>
                    {/if}

                    <!-- Quote -->
                    <blockquote
                        class="text-gray-700 leading-relaxed mb-6 flex-1"
                    >
                        "{item.quote}"
                    </blockquote>

                    <!-- Author -->
                    <div class="flex items-center gap-4">
                        {#if item.avatar}
                            <img
                                src={item.avatar}
                                alt={item.author}
                                class="w-12 h-12 rounded-full object-cover"
                            />
                        {:else}
                            <div
                                class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold"
                            >
                                {item.author.charAt(0)}
                            </div>
                        {/if}
                        <div>
                            <div class="font-semibold text-gray-900">
                                {item.author}
                            </div>
                            {#if item.role}
                                <div class="text-sm text-gray-500">
                                    {item.role}
                                </div>
                            {/if}
                        </div>
                    </div>
                </div>
            {/each}
        </div>

        {#if items.length === 0}
            <div class="text-center text-gray-400 py-8">
                No testimonials configured.
            </div>
        {/if}
    </div>
</section>
