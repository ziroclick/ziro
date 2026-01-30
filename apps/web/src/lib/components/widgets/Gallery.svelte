<script lang="ts">
    import type { GalleryWidgetProps } from "@ziro/types";

    export let images: GalleryWidgetProps["images"] = [];
    export let layout: GalleryWidgetProps["layout"] = "grid";
    export let columns: GalleryWidgetProps["columns"] = 3;
    export let gap: GalleryWidgetProps["gap"] = "md";

    $: gridCols = {
        2: "md:grid-cols-2",
        3: "md:grid-cols-3",
        4: "md:grid-cols-4",
        5: "md:grid-cols-5",
        6: "md:grid-cols-6",
    }[columns || 3];

    $: gapClass = {
        sm: "gap-2",
        md: "gap-4",
        lg: "gap-8",
    }[gap || "md"];
</script>

<section class="py-12 px-4">
    <div class="container mx-auto">
        <div class="grid grid-cols-1 {gridCols} {gapClass}">
            {#each images as img, i}
                <div
                    class="relative group overflow-hidden rounded-lg aspect-square"
                >
                    <img
                        src={img.src}
                        alt={img.alt || `Gallery image ${i + 1}`}
                        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                    />
                    {#if img.caption}
                        <div
                            class="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-sm text-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            {img.caption}
                        </div>
                    {/if}
                </div>
            {/each}
        </div>
    </div>
</section>
