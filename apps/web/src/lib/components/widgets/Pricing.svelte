<script lang="ts">
    /**
     * Pricing Widget
     * Display pricing plans and options
     */
    import { Check } from "lucide-svelte";

    export let title: string = "Choose Your Plan";
    export let subtitle: string = "";
    export let items: {
        name: string;
        price: string;
        period?: string;
        features?: string[];
        cta?: string;
        highlighted?: boolean;
    }[] = [];
</script>

<section class="py-20 px-4 bg-gray-50">
    <div class="container mx-auto">
        {#if title}
            <div class="text-center mb-12">
                <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                    {title}
                </h2>
                {#if subtitle}
                    <p class="text-lg text-gray-600 max-w-2xl mx-auto">
                        {subtitle}
                    </p>
                {/if}
            </div>
        {/if}

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {#each items as plan}
                <div
                    class="relative flex flex-col p-8 rounded-2xl transition-all duration-300
                    {plan.highlighted
                        ? 'bg-gradient-to-br from-blue-600 to-purple-700 text-white shadow-xl scale-105 z-10'
                        : 'bg-white border border-gray-200 hover:shadow-lg'}"
                >
                    <!-- Popular badge -->
                    {#if plan.highlighted}
                        <div
                            class="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wider"
                        >
                            Most Popular
                        </div>
                    {/if}

                    <!-- Plan name -->
                    <h3
                        class="text-xl font-bold mb-4 {plan.highlighted
                            ? ''
                            : 'text-gray-900'}"
                    >
                        {plan.name}
                    </h3>

                    <!-- Price -->
                    <div class="mb-6">
                        <span class="text-5xl font-bold">{plan.price}</span>
                        {#if plan.period}
                            <span
                                class="text-lg {plan.highlighted
                                    ? 'text-blue-100'
                                    : 'text-gray-500'}"
                            >
                                {plan.period}
                            </span>
                        {/if}
                    </div>

                    <!-- Features -->
                    {#if plan.features && plan.features.length > 0}
                        <ul class="space-y-3 mb-8 flex-1">
                            {#each plan.features as feature}
                                <li class="flex items-start gap-3">
                                    <Check
                                        size={20}
                                        class="shrink-0 mt-0.5 {plan.highlighted
                                            ? 'text-blue-200'
                                            : 'text-green-500'}"
                                    />
                                    <span
                                        class={plan.highlighted
                                            ? "text-blue-50"
                                            : "text-gray-600"}
                                    >
                                        {feature}
                                    </span>
                                </li>
                            {/each}
                        </ul>
                    {/if}

                    <!-- CTA Button -->
                    <button
                        class="w-full py-3 px-6 rounded-xl font-bold transition-all
                        {plan.highlighted
                            ? 'bg-white text-blue-600 hover:bg-blue-50'
                            : 'bg-gray-900 text-white hover:bg-gray-800'}"
                    >
                        {plan.cta || "Get Started"}
                    </button>
                </div>
            {/each}
        </div>

        {#if items.length === 0}
            <div class="text-center text-gray-400 py-8">
                No pricing plans configured.
            </div>
        {/if}
    </div>
</section>
