<script lang="ts">
    import { ShoppingCart } from "lucide-svelte";

    export let href: string;
    export let title: string;
    export let image: string = "";
    export let price: number | null = null;
    export let salePrice: number | null = null;
    export let currency: string = "$";
    export let rating: number = 0;
    export let reviewCount: number = 0;
    export let inStock: boolean = true;
    export let isNew: boolean = false;

    $: hasDiscount = salePrice && price && salePrice < price;
    $: discountPercent = hasDiscount
        ? Math.round(((price! - salePrice!) / price!) * 100)
        : 0;
    $: displayPrice = salePrice || price;

    function formatPrice(amount: number | null): string {
        if (amount === null) return "N/A";
        return `${currency}${amount.toFixed(2)}`;
    }
</script>

<a {href} class="card-content card-product group">
    <div class="card-content-image relative">
        {#if image}
            <img src={image} alt={title} loading="lazy" />
        {:else}
            <div
                class="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center"
            >
                <ShoppingCart class="w-12 h-12 text-gray-400" />
            </div>
        {/if}
        <div class="image-overlay opacity-30"></div>

        {#if hasDiscount}
            <span class="card-product-sale">-{discountPercent}%</span>
        {/if}

        {#if isNew}
            <span class="absolute top-4 left-4 badge badge-new">New</span>
        {/if}

        {#if displayPrice}
            <span class="card-product-price">{formatPrice(displayPrice)}</span>
        {/if}
    </div>

    <div class="card-content-body">
        <h3 class="card-content-title">{title}</h3>

        {#if rating > 0}
            <div class="flex items-center gap-2 mb-2">
                <div class="flex items-center">
                    {#each Array(5) as _, i}
                        <svg
                            class="w-4 h-4 {i < Math.floor(rating)
                                ? 'text-yellow-400'
                                : 'text-gray-300'}"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                            />
                        </svg>
                    {/each}
                </div>
                <span class="text-xs text-[var(--liquid-text-secondary)]"
                    >({reviewCount})</span
                >
            </div>
        {/if}

        <div class="card-content-meta mt-auto">
            {#if hasDiscount && price}
                <span class="line-through text-[var(--liquid-text-secondary)]"
                    >{formatPrice(price)}</span
                >
            {/if}

            {#if !inStock}
                <span class="text-red-500 font-medium">Out of Stock</span>
            {/if}
        </div>
    </div>
</a>
