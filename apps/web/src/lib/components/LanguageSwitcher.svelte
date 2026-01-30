<script lang="ts">
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import { Globe } from "lucide-svelte";
  import { availableLocales } from "$lib/i18n";

  let showMenu = false;

  // Get current locale from URL or default to 'es'
  $: currentPath = $page.url.pathname;
  $: pathParts = currentPath.split("/").filter(Boolean);
  $: urlLocale =
    $availableLocales.find((l) => l.code === pathParts[0])?.code || "es";
  $: currentLocale =
    $availableLocales.find((l) => l.code === urlLocale) || $availableLocales[0];

  function setLocale(code: string) {
    // Build new path with locale prefix
    const hasLocalePrefix = $availableLocales.some(
      (l) => l.code === pathParts[0],
    );
    const restPath = hasLocalePrefix
      ? pathParts.slice(1).join("/")
      : pathParts.join("/");
    const newPath = `/${code}/${restPath}`;

    goto(newPath);
    showMenu = false;
  }

  function handleWindowClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (!target.closest(".language-switcher")) {
      showMenu = false;
    }
  }
</script>

<div class="relative language-switcher">
  <button
    class="glass-button p-2 flex items-center gap-2"
    on:click={() => (showMenu = !showMenu)}
    aria-label="Change language"
  >
    <span class="text-xl">{currentLocale.flag}</span>
    <Globe class="w-4 h-4" />
  </button>

  {#if showMenu}
    <div
      class="absolute right-0 top-full mt-2 glass-card p-2 min-w-[180px] z-50"
    >
      {#each $availableLocales as lang}
        <button
          class="w-full px-4 py-2 rounded-lg flex items-center gap-3 text-left transition-colors hover:bg-white/10 {lang.code ===
          urlLocale
            ? 'bg-white/10 text-blue-400'
            : 'text-white/80'}"
          on:click={() => setLocale(lang.code)}
        >
          <span class="text-xl">{lang.flag}</span>
          <div class="flex-1">
            <div class="font-medium text-sm">{lang.nativeName}</div>
            <div class="text-xs text-white/50">{lang.name}</div>
          </div>
          {#if lang.code === urlLocale}
            <div class="w-2 h-2 rounded-full bg-blue-400"></div>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<svelte:window on:click={handleWindowClick} />
