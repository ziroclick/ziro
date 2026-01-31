<script lang="ts">
  import { onMount } from "svelte";
  import MainLanding from "$lib/components/landing/MainLanding.svelte";
  import WidgetRenderer from "$lib/components/WidgetRenderer.svelte";
  import MaintenancePage from "$lib/components/MaintenancePage.svelte";

  export let data: any;
  $: config = data.siteConfig;
  $: isZiro = config.name === "ZIRO CMS" || config.name === "ZIRO";
  $: page = data.page;
</script>

<svelte:head>
  <title>ZIRO CMS - El CMS con Inteligencia Artificial</title>
  <meta name="description" content="Crea, gestiona y publica contenido web 10x más rápido con IA. Cloudflare powered, seguro y escalable." />
</svelte:head>

{#if isZiro}
  <MainLanding />
{:else if data.page && data.page.content}
  {@const blocks =
    typeof data.page.content === "string"
      ? JSON.parse(data.page.content)
      : data.page.content}
  <div class="cms-page">
    {#each blocks as block}
      <WidgetRenderer {block} />
    {/each}
  </div>
{:else}
  <MaintenancePage />
{/if}

<style>
  /* Custom styles if needed, mostly using Tailwind utility classes */
</style>
