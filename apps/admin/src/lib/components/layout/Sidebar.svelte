<script lang="ts">
  import { page } from "$app/stores";
  import { Sparkles, LogOut, ChevronLeft, ChevronDown } from "lucide-svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth";
  import { adminMenuRaw, adminSidebar } from "$lib/stores/menu";

  // Use the dynamic store
  $: navigation = $adminSidebar;

  onMount(() => {
    // Load the menu from the API
    adminMenuRaw.load();
  });

  let collapsed = false;
  let expanded: Record<string, boolean> = {
    Blog: true,
    Catalog: true,
    Properties: true,
  };

  function toggle(e: Event, label: string) {
    e.preventDefault();
    e.stopPropagation();
    expanded[label] = !expanded[label];
  }

  $: currentPath = $page.url.pathname;

  function isActive(href: string): boolean {
    if (href === "/") return currentPath === "/";
    return currentPath === href || currentPath.startsWith(href + "/");
  }

  async function handleLogout() {
    await authStore.logout();
    goto("/login");
  }
</script>

<aside
  class="glass-panel flex flex-col h-full transition-all duration-300 ease-out z-50"
  style="width: {collapsed
    ? 'var(--sidebar-collapsed)'
    : 'var(--sidebar-width)'}"
>
  <!-- Logo -->
  <div
    class="flex items-center justify-between h-[var(--header-height)] px-4 border-b border-[var(--border-default)]"
  >
    {#if !collapsed}
      <div class="flex items-center gap-2">
        <div
          class="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-purple-500 flex items-center justify-center"
        >
          <Sparkles class="w-5 h-5 text-white" />
        </div>
        <span class="font-semibold text-lg tracking-tight">ZIRO</span>
      </div>
    {:else}
      <div
        class="w-8 h-8 mx-auto rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-purple-500 flex items-center justify-center"
      >
        <Sparkles class="w-5 h-5 text-white" />
      </div>
    {/if}

    <LiquidButton
      variant="ghost"
      size="icon"
      className="hidden lg:flex"
      on:click={() => (collapsed = !collapsed)}
    >
      <ChevronLeft
        class="w-4 h-4 transition-transform {collapsed ? 'rotate-180' : ''}"
      />
    </LiquidButton>
  </div>

  <!-- Navigation -->
  <nav class="flex-1 overflow-y-auto py-6 px-3 space-y-1">
    {#each navigation as item}
      <div class="space-y-1">
        <div class="relative flex items-center">
          <a
            href={item.href}
            class="nav-item flex-1 {isActive(item.href) &&
            (!item.children || collapsed)
              ? 'active'
              : ''}"
            title={collapsed ? item.label : ""}
          >
            <svelte:component this={item.icon} class="w-5 h-5 flex-shrink-0" />
            {#if !collapsed}
              <span class="font-medium">{item.label}</span>
            {/if}
          </a>

          {#if item.children && !collapsed}
            <button
              class="absolute right-2 p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              on:click={(e) => toggle(e, item.label)}
            >
              <ChevronDown
                class="w-4 h-4 transition-transform {expanded[item.label]
                  ? 'rotate-180'
                  : ''}"
              />
            </button>
          {/if}
        </div>

        {#if item.children && expanded[item.label] && !collapsed}
          <div
            class="ml-9 space-y-1 border-l border-[var(--border-default)] pl-2"
          >
            {#each item.children as child}
              <a
                href={child.href}
                class="block px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors {isActive(
                  child.href,
                )
                  ? 'bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium'
                  : ''}"
              >
                {child.label}
              </a>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </nav>

  <!-- Footer -->
  <div class="p-4 border-t border-[var(--border-default)]">
    <button
      on:click={handleLogout}
      class="nav-item text-[var(--error)] hover:bg-[var(--error)]/10 hover:text-[var(--error)] w-full text-left"
      title={collapsed ? "Sign Out" : ""}
    >
      <LogOut class="w-5 h-5 flex-shrink-0" />
      {#if !collapsed}
        <span class="font-medium">Sign Out</span>
      {/if}
    </button>
  </div>
</aside>
