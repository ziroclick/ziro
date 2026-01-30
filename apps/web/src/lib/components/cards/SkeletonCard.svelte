<script lang="ts">
    export let variant: "content" | "product" | "property" | "event" =
        "content";
    export let animated: boolean = true;
</script>

<div class="skeleton-card {animated ? 'animate-pulse-soft' : ''}">
    {#if variant === "content" || variant === "product" || variant === "event"}
        <div class="skeleton-image rounded-xl"></div>
        <div class="space-y-3">
            <div class="skeleton-title"></div>
            <div class="skeleton-text"></div>
            <div class="skeleton-text w-2/3"></div>
        </div>
        <div class="flex items-center gap-3 mt-4">
            <div class="skeleton-avatar w-8 h-8"></div>
            <div class="skeleton-text w-24"></div>
        </div>
    {:else if variant === "property"}
        <div class="skeleton-image rounded-xl"></div>
        <div class="space-y-3">
            <div class="skeleton-title"></div>
            <div class="skeleton-text w-1/2"></div>
        </div>
        <div class="flex gap-6 mt-4">
            <div class="skeleton-text w-16"></div>
            <div class="skeleton-text w-16"></div>
            <div class="skeleton-text w-20"></div>
        </div>
    {/if}
</div>
