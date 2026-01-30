<script lang="ts">
  import { onMount } from "svelte";
  import { browser } from "$app/environment";
  import { page } from "$app/stores";
  import Header from "$lib/components/Header.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import AdecraHeader from "$lib/components/adecra/AdecraHeader.svelte";
  import AdecraFooter from "$lib/components/adecra/AdecraFooter.svelte";
  import "../app.css";
  import "$lib/i18n"; // Initialize i18n
  import { isLoading } from "svelte-i18n";
  import type { SiteConfig } from "$lib/types";

  export let data: { siteConfig: SiteConfig; isTemplates?: boolean };

  $: config = data.siteConfig;
  $: isTemplates = data.isTemplates || false;

  // Check if we're on a templates route (for both subdomain and path)
  $: isTemplatesRoute =
    isTemplates || $page.url.pathname.startsWith("/templates");

  // Check if we should use Adecra Layout
  $: isAdecra =
    config?.name?.includes("ADECRA") || $page.url.hostname.includes("adecra");
  $: console.log("DEBUG: isAdecra", isAdecra, "Config:", config);

  onMount(() => {
    if (!browser) return;

    // Apply server theme if present
    if (config.theme?.primary) {
      document.documentElement.style.setProperty(
        "--color-primary",
        config.theme.primary,
      );
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "ZIRO_THEME_UPDATE" && event.data?.css) {
        applyThemeCSS(event.data.css);
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  });

  // Easter Egg & Console Greeting
  onMount(() => {
    if (!browser) return;

    // Enterprise "Gag" - Console Greeting
    console.log(
      "%c✨ ZIRO CMS %c\n%cReady for the future.",
      "font-weight: bold; font-size: 24px; color: #3b82f6; text-shadow: 0 0 10px rgba(59, 130, 246, 0.5);",
      "font-size: 14px; color: #a855f7;",
      "font-size: 12px; color: #64748b;",
    );

    // Konami Code Logic
    const konamiCode = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];
    let konamiIndex = 0;

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiCode.length) {
          activatePartyMode();
          konamiIndex = 0;
        }
      } else {
        konamiIndex = 0;
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  });

  let partyMode = false;
  function activatePartyMode() {
    partyMode = !partyMode;
    if (partyMode) {
      document.body.classList.add("party-mode");
      console.log("🎉 Party Mode Activated! 🕺");
    } else {
      document.body.classList.remove("party-mode");
      console.log("Party Mode Deactivated. Back to work. 💼");
    }
  }

  function applyThemeCSS(css: string) {
    let styleEl = document.getElementById("ziro-live-theme");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "ziro-live-theme";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = css;
  }
</script>

<svelte:head>
  {#if isAdecra}
    <!-- ADECRA Specific Assets -->
    <link
      href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
      rel="stylesheet"
    />
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    />
    <link rel="stylesheet" href="/adecra-styles.css" />
    <link rel="stylesheet" href="/adecra-tailwind.css" />
    <script src="/adecra-main.js" defer></script>
  {/if}
</svelte:head>

{#if $isLoading}
  <div class="flex items-center justify-center min-h-screen">
    <div
      class="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
    ></div>
  </div>
{:else if isTemplatesRoute}
  <!-- Templates subdomain/routes: minimal layout without site header/footer -->
  <slot />
{:else}
  <div class="min-h-screen flex flex-col relative">
    <div class="liquid-background" />

    {#if isAdecra}
      <AdecraHeader {config} />
    {:else}
      <Header
        {config}
        siteName={config.name}
        logoUrl={config.logo || ""}
        navItems={config.nav}
      />
    {/if}

    <main class="flex-1 relative z-10 module-glass">
      <slot />
    </main>

    {#if isAdecra}
      <AdecraFooter {config} />
    {:else}
      <Footer
        siteName={config.name}
        description={config.description}
        footerLinks={config.footer}
        socialLinks={config.social}
        customColumns={config.footer?.layout || []}
      />
    {/if}
  </div>
{/if}
