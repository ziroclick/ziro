<script lang="ts">
    import { page } from "$app/stores";
    import { ChevronRight, Home } from "lucide-svelte";

    // Map path segments to readable labels if needed
    const labelMap: Record<string, string> = {
        new: "New",
        edit: "Edit",
    };

    $: crumbs = $page.url.pathname
        .split("/")
        .filter(Boolean)
        .map((segment, index, arr) => {
            const path = "/" + arr.slice(0, index + 1).join("/");
            let label = segment.replace(/-/g, " ");
            // Capitalize first letter of each word
            label = label.replace(/\b\w/g, (l) => l.toUpperCase());

            // Override with map if exists
            if (labelMap[segment]) label = labelMap[segment];

            return {
                label,
                path,
                isLast: index === arr.length - 1,
            };
        });
</script>

<nav
    class="flex items-center text-sm text-[var(--text-tertiary)] mb-6 animate-in fade-in slide-in-from-left-2 duration-300"
>
    <a
        href="/"
        class="hover:text-[var(--text-primary)] transition-colors flex items-center gap-1"
        title="Dashboard"
    >
        <Home class="w-4 h-4" />
    </a>

    {#each crumbs as crumb}
        <ChevronRight class="w-4 h-4 mx-2 opacity-50" />
        {#if crumb.isLast}
            <span class="font-medium text-[var(--text-primary)]"
                >{crumb.label}</span
            >
        {:else}
            <a
                href={crumb.path}
                class="hover:text-[var(--text-primary)] transition-colors"
            >
                {crumb.label}
            </a>
        {/if}
    {/each}
</nav>
