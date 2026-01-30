<script lang="ts">
    import { locale } from "svelte-i18n";
    import { page } from "$app/stores";
    import type { LayoutData } from "./$types";
    import { PUBLIC_SITE_URL } from "$env/static/public";

    export let data: LayoutData;

    // Set locale from route params
    $: if (data.locale) {
        $locale = data.locale;
    }

    // Get site URL from env or fallback
    $: siteUrl = PUBLIC_SITE_URL || "https://ziro.click";
    $: currentPath = $page.url.pathname.replace(/^\/[a-z]{2}/, "");
</script>

<svelte:head>
    <!-- hreflang tags for SEO -->
    {#each data.supportedLocales as loc}
        <link
            rel="alternate"
            hreflang={loc}
            href={`${siteUrl}/${loc}${currentPath}`}
        />
    {/each}
    <link
        rel="alternate"
        hreflang="x-default"
        href={`${siteUrl}/en${currentPath}`}
    />
</svelte:head>

<slot />
