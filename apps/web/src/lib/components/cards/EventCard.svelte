<script lang="ts">
    import { MapPin, Clock } from "lucide-svelte";

    export let href: string;
    export let title: string;
    export let excerpt: string = "";
    export let image: string = "";
    export let startDate: string;
    // export let endDate: string = "";
    export let location: string = "";
    export let locationType: "virtual" | "physical" | "hybrid" = "physical";
    export let isPaid: boolean = false;
    export let price: number | null = null;
    export let currency: string = "$";

    function formatDayMonth(dateStr: string): { day: string; month: string } {
        const date = new Date(dateStr);
        return {
            day: date.getDate().toString(),
            month: date
                .toLocaleDateString("en-US", { month: "short" })
                .toUpperCase(),
        };
    }

    function formatTime(dateStr: string): string {
        return new Date(dateStr).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    }

    $: dateInfo = formatDayMonth(startDate);
</script>

<a {href} class="card-content card-event group">
    <div class="card-content-image relative">
        {#if image}
            <img src={image} alt={title} loading="lazy" />
        {:else}
            <div
                class="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600"
            ></div>
        {/if}
        <div class="image-overlay"></div>

        <div class="card-event-date">
            <span class="card-event-date-day">{dateInfo.day}</span>
            <span class="card-event-date-month">{dateInfo.month}</span>
        </div>

        {#if isPaid && price}
            <span class="absolute top-4 right-4 badge badge-price"
                >{currency}{price}</span
            >
        {:else if !isPaid}
            <span class="absolute top-4 right-4 badge badge-new">Free</span>
        {/if}
    </div>

    <div class="card-content-body">
        <h3 class="card-content-title">{title}</h3>

        {#if excerpt}
            <p class="card-content-excerpt">{excerpt}</p>
        {/if}

        <div class="card-content-meta flex-wrap">
            {#if location}
                <span class="card-event-location">
                    <MapPin class="w-3.5 h-3.5" />
                    {location}
                </span>
            {/if}

            <span class="flex items-center gap-1">
                <Clock class="w-3.5 h-3.5" />
                {formatTime(startDate)}
            </span>

            {#if locationType === "virtual"}
                <span class="badge badge-category">Online</span>
            {:else if locationType === "hybrid"}
                <span class="badge badge-category">Hybrid</span>
            {/if}
        </div>
    </div>
</a>
