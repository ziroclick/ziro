<script lang="ts">
  import { onMount } from "svelte";
  import MainLanding from "$lib/components/landing/MainLanding.svelte";
  import WidgetRenderer from "$lib/components/WidgetRenderer.svelte";
  import MaintenancePage from "$lib/components/MaintenancePage.svelte";

  export let data: any;
  $: config = data.siteConfig;
  $: isZiro = config.name === "ZIRO CMS" || config.name === "ZIRO";
  $: page = data.page;

  // Scripts for carousels from Adecra's main.js logic (simplified adaptation)
  // Scripts for carousels from Adecra's main.js logic (simplified adaptation)
  let countdownValues = { days: 0, hours: 0, minutes: 0, seconds: 0 };

  onMount(() => {
    // Countdown Logic (VII Congreso)
    const targetDate = new Date("2025-08-24T09:00:00").getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
        return;
      }

      countdownValues = {
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        ),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      };
    }, 1000);

    return () => clearInterval(interval);
  });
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
