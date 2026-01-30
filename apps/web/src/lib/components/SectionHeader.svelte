<script lang="ts">
    import { ArrowRight } from "lucide-svelte";

    export let title: string;
    export let subtitle: string = "";
    export let linkHref: string = "";
    export let linkText: string = "View All";
    export let centered: boolean = true;
</script>

<div class="section-header {centered ? 'text-center' : ''}">
    <h2 class="section-title">{title}</h2>

    {#if subtitle}
        <p class="section-subtitle">{subtitle}</p>
    {/if}

    {#if linkHref}
        <a href={linkHref} class="section-link mt-4 inline-flex">
            {linkText}
            <ArrowRight class="w-4 h-4" />
        </a>
    {/if}
</div>
