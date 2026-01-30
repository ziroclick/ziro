<script lang="ts">
    /**
     * FAQ Accordion Widget
     * Expandable Q&A sections
     */
    export let title: string = "Frequently Asked Questions";
    export let items: { question: string; answer: string }[] = [];

    let openIndex: number | null = null;

    function toggle(index: number) {
        openIndex = openIndex === index ? null : index;
    }
</script>

<section class="py-20 px-4 bg-white">
    <div class="container mx-auto max-w-3xl">
        {#if title}
            <h2
                class="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12"
            >
                {title}
            </h2>
        {/if}

        <div class="space-y-4">
            {#each items as item, index}
                <div class="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                        on:click={() => toggle(index)}
                        class="w-full px-6 py-5 text-left flex justify-between items-center gap-4 hover:bg-gray-50 transition-colors"
                    >
                        <span class="font-semibold text-gray-900 text-lg"
                            >{item.question}</span
                        >
                        <svg
                            class="w-5 h-5 text-gray-500 transition-transform duration-200 shrink-0 {openIndex ===
                            index
                                ? 'rotate-180'
                                : ''}"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </button>

                    {#if openIndex === index}
                        <div
                            class="px-6 pb-5 text-gray-600 leading-relaxed animate-fade-in"
                        >
                            {item.answer}
                        </div>
                    {/if}
                </div>
            {/each}
        </div>

        {#if items.length === 0}
            <div class="text-center text-gray-400 py-8">
                No FAQ items configured.
            </div>
        {/if}
    </div>
</section>

<style>
    @keyframes fade-in {
        from {
            opacity: 0;
            transform: translateY(-8px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fade-in {
        animation: fade-in 0.2s ease-out;
    }
</style>
