<script lang="ts">
    import { Bed, Bath, Square, MapPin } from "lucide-svelte";

    export let href: string;
    export let title: string;
    export let image: string = "";
    export let price: number;
    export let currency: string = "$";
    export let priceDisplay: string = "";
    export let location: string = "";
    export let bedrooms: number = 0;
    export let bathrooms: number = 0;
    export let area: number = 0;
    export let areaUnit: string = "sqft";
    export let propertyType: string = "";
    export let status: "sale" | "rent" | "sold" = "sale";

    function formatPrice(amount: number): string {
        if (amount >= 1000000) {
            return `${currency}${(amount / 1000000).toFixed(1)}M`;
        } else if (amount >= 1000) {
            return `${currency}${(amount / 1000).toFixed(0)}K`;
        }
        return `${currency}${amount}`;
    }
</script>

<a {href} class="card-content card-property group">
    <div class="card-content-image relative">
        {#if image}
            <img src={image} alt={title} loading="lazy" />
        {:else}
            <div
                class="w-full h-full bg-gradient-to-br from-emerald-500 to-teal-600"
            ></div>
        {/if}
        <div class="image-overlay"></div>

        <div class="card-property-price">
            {priceDisplay || formatPrice(price)}
            {#if status === "rent"}
                <span class="text-sm font-normal">/mo</span>
            {/if}
        </div>

        {#if status === "sold"}
            <span class="absolute top-4 right-4 badge badge-sale">Sold</span>
        {:else if propertyType}
            <span class="absolute top-4 left-4 badge badge-category"
                >{propertyType}</span
            >
        {/if}
    </div>

    <div class="card-content-body pb-0">
        <h3 class="card-content-title">{title}</h3>

        {#if location}
            <p
                class="flex items-center gap-1 text-sm text-[var(--liquid-text-secondary)] mb-4"
            >
                <MapPin class="w-4 h-4" />
                {location}
            </p>
        {/if}
    </div>

    <div class="card-property-specs">
        {#if bedrooms > 0}
            <div class="card-property-spec">
                <Bed class="w-4 h-4" />
                <strong>{bedrooms}</strong> Beds
            </div>
        {/if}

        {#if bathrooms > 0}
            <div class="card-property-spec">
                <Bath class="w-4 h-4" />
                <strong>{bathrooms}</strong> Baths
            </div>
        {/if}

        {#if area > 0}
            <div class="card-property-spec">
                <Square class="w-4 h-4" />
                <strong>{area.toLocaleString()}</strong>
                {areaUnit}
            </div>
        {/if}
    </div>
</a>
