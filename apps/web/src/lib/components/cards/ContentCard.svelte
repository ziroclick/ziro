<script lang="ts">
    import { Calendar } from "lucide-svelte";

    export let href: string;
    export let title: string;
    export let excerpt: string = "";
    export let image: string = "";
    export let date: string = "";
    export let readTime: string = "";
    export let categories: Array<{ name: string; slug: string }> = [];
    export let author: { name: string; avatar?: string } = { name: "Admin" };

    function formatDate(dateStr: string): string {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    }
</script>

<a {href} class="card-content group">
    {#if image}
        <div class="card-content-image">
            <img src={image} alt={title} loading="lazy" />
            <div class="image-overlay"></div>

            {#if categories.length > 0}
                <div class="absolute top-4 left-4 flex gap-2">
                    {#each categories.slice(0, 2) as category}
                        <span class="badge badge-category">{category.name}</span
                        >
                    {/each}
                </div>
            {/if}
        </div>
    {/if}

    <div class="card-content-body">
        <h3 class="card-content-title">{title}</h3>

        {#if excerpt}
            <p class="card-content-excerpt">{excerpt}</p>
        {/if}

        <div class="card-content-meta">
            {#if author}
                <span class="flex items-center gap-1">
                    {#if author.avatar}
                        <img
                            src={author.avatar}
                            alt={author.name}
                            class="w-5 h-5 rounded-full"
                        />
                    {/if}
                    {author.name}
                </span>
            {/if}

            {#if date}
                <span class="flex items-center gap-1">
                    <Calendar class="w-3.5 h-3.5" />
                    {formatDate(date)}
                </span>
            {/if}

            {#if readTime}
                <span>{readTime} read</span>
            {/if}
        </div>
    </div>
</a>
