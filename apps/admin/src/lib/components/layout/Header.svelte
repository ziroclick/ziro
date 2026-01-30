<script lang="ts">
  import { Search, User, LogOut, Settings } from "lucide-svelte";
  import ThemeToggle from "../ui/ThemeToggle.svelte";
  import Avatar from "../ui/Avatar.svelte";
  import { user, authStore } from "$lib/stores/auth";
  import { goto } from "$app/navigation";

  let searchQuery = "";
  let showUserMenu = false;

  async function handleLogout() {
    await authStore.logout();
    goto("/login");
  }
</script>

<header
  class="glass-surface h-[var(--header-height)] flex items-center justify-between px-6"
>
  <!-- Search -->
  <div class="relative w-80">
    <Search
      class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
    />
    <input
      type="text"
      placeholder="Search..."
      class="input-search w-full"
      bind:value={searchQuery}
    />
    <kbd
      class="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-xs text-[var(--text-tertiary)] bg-[var(--bg-surface)] rounded border border-[var(--border-default)]"
    >
      ⌘K
    </kbd>
  </div>

  <!-- Right Side -->
  <div class="flex items-center gap-3">
    <!-- Theme Toggle -->
    <ThemeToggle />

    <!-- User Menu -->
    <div class="relative">
      <button
        class="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[var(--bg-surface)] transition-colors"
        on:click={() => (showUserMenu = !showUserMenu)}
      >
        <Avatar name={$user?.name || "User"} src={$user?.avatar} size="sm" />
        <span class="text-sm font-medium hidden sm:block"
          >{$user?.name || "User"}</span
        >
      </button>

      {#if showUserMenu}
        <div
          class="absolute right-0 top-full mt-2 w-56 glass-card py-2 animate-in z-50"
          role="menu"
          tabindex="-1"
          on:mouseleave={() => (showUserMenu = false)}
        >
          <div class="px-4 py-2 border-b border-[var(--border-default)]">
            <div class="font-medium text-sm">{$user?.name || "User"}</div>
            <div class="text-xs text-[var(--text-secondary)]">
              {$user?.email || ""}
            </div>
          </div>

          <a
            href="/settings"
            class="flex items-center gap-3 px-4 py-2 text-sm hover:bg-[var(--bg-surface)] transition-colors"
          >
            <Settings class="w-4 h-4" />
            Settings
          </a>

          <div class="border-t border-[var(--border-default)] mt-2 pt-2">
            <button
              on:click={handleLogout}
              class="flex items-center gap-3 px-4 py-2 text-sm w-full text-left text-[var(--error)] hover:bg-[var(--bg-surface)] transition-colors"
            >
              <LogOut class="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
</header>
