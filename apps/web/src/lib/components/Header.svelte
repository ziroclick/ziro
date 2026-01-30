<script lang="ts">
  import { page } from "$app/stores";
  import {
    Menu,
    X,
    Search,
    Moon,
    Sun,
    Phone,
    Mail,
    MapPin,
    Podcast,
    Gift,
    User,
    ArrowRight,
  } from "lucide-svelte";
  import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
  import DesktopNav from "$lib/components/layout/Navigation/DesktopNav.svelte";
  import MobileNav from "$lib/components/layout/Navigation/MobileNav.svelte";
  import { _ } from "svelte-i18n";
  import type { SiteConfig } from "$lib/types";

  // Accepting the full config object now for flexibility
  export let config: SiteConfig | undefined = undefined;

  // Backwards compatibility props (if used elsewhere without config object)
  export let siteName = config?.name || "ZIRO";
  export let logoUrl = config?.logo || "";
  export let navItems = config?.nav || [];
  export let showSearch = config?.header?.showSearch ?? true;
  export let showThemeToggle = config?.header?.showThemeToggle ?? true;
  export let showLanguage = config?.header?.showLanguage ?? true;

  let mobileMenuOpen = false;
  let isDark = false;

  // Default items if none provided (fallback)
  $: items =
    navItems.length > 0
      ? navItems
      : [
          { href: "/", label: "nav.home" },
          { href: "/blog", label: "nav.blog" },
          { href: "/about", label: "nav.about" },
          { href: "/contact", label: "nav.contact" },
        ];

  function toggleTheme() {
    isDark = !isDark;
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  // Icon mapper
  const icons: Record<string, any> = {
    Phone,
    Mail,
    MapPin,
    Podcast,
    Gift,
    User,
    ArrowRight,
  };

  $: currentPath = $page.url.pathname;
  $: hasTopBar = config?.header?.topBar !== undefined;
  $: style = config?.theme?.style || "modern";
  $: topBarActions = config?.header?.topBar?.actions || [];
</script>

<header
  class="w-full z-50 transition-all duration-300 {style === 'modern'
    ? 'sticky top-0 glass-surface'
    : 'bg-white shadow-sm sticky top-0'}"
>
  <!-- OPTIONAL: Top Bar (Classic Style) -->
  {#if hasTopBar && config?.header?.topBar}
    <div
      style="background-color: var(--primary-cyan, var(--color-primary, #3b82f6));"
      class="text-white text-xs py-2 hidden lg:block"
    >
      <div class="container-wide flex justify-between items-center">
        <!-- Contacts -->
        <div class="flex gap-4">
          {#each config.header.topBar.contacts as contact}
            <div
              class="flex items-center gap-1 opacity-90 hover:opacity-100 cursor-default"
            >
              {#if icons[contact.icon]}
                <svelte:component this={icons[contact.icon]} size={12} />
              {/if}
              <span>{contact.text}</span>
            </div>
          {/each}
        </div>
        <!-- Actions -->
        <div class="flex gap-2">
          {#each config.header.topBar.actions as action}
            <a
              href={action.href}
              class="flex items-center gap-1 px-3 py-1 rounded-full transition-colors font-medium
                        {action.variant === 'primary'
                ? 'bg-white text-black hover:bg-gray-100'
                : 'border border-white/40 text-white hover:bg-white hover:text-[#459DDC]'}"
            >
              {#if icons[action.icon]}
                <svelte:component this={icons[action.icon]} size={12} />
              {/if}
              {action.label}
            </a>
          {/each}
        </div>
      </div>
    </div>
  {/if}

  <div class="container-wide">
    <nav class="flex items-center justify-between h-16 relative">
      <!-- Logo -->
      <a
        href="/"
        class="flex items-center gap-2 font-bold text-xl flex-shrink-0"
      >
        {#if logoUrl}
          <img
            src={logoUrl}
            alt={siteName}
            class="h-10 w-auto object-contain"
          />
        {:else}
          <div
            class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm"
          >
            {siteName.charAt(0)}
          </div>
          <span>{siteName}</span>
        {/if}
      </a>

      <!-- Desktop Navigation (Extracted Component) -->
      <DesktopNav {items} {style} />

      <!-- Right Actions -->
      <div class="flex items-center gap-2">
        {#if showSearch}
          <button class="btn-ghost p-2" aria-label="Search">
            <Search class="w-5 h-5" />
          </button>
        {/if}

        {#if showLanguage}
          <LanguageSwitcher />
        {/if}

        {#if showThemeToggle}
          <button
            class="btn-ghost p-2"
            on:click={toggleTheme}
            aria-label="Toggle theme"
          >
            {#if isDark}
              <Sun class="w-5 h-5" />
            {:else}
              <Moon class="w-5 h-5" />
            {/if}
          </button>
        {/if}

        <!-- Mobile Menu Button -->
        <button
          class="xl:hidden btn-ghost p-2"
          on:click={() => (mobileMenuOpen = !mobileMenuOpen)}
          aria-label="Menu"
        >
          {#if mobileMenuOpen}
            <X class="w-6 h-6" />
          {:else}
            <Menu class="w-6 h-6" />
          {/if}
        </button>
      </div>
    </nav>

    <!-- Mobile Navigation (Extracted Component) -->
    <MobileNav
      {items}
      isOpen={mobileMenuOpen}
      {topBarActions}
      on:close={() => (mobileMenuOpen = false)}
    />
  </div>
</header>
