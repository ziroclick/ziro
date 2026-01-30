<script lang="ts">
  import "../app.css";
  import "$lib/i18n"; // Initialize i18n
  import Sidebar from "$components/layout/Sidebar.svelte";
  import Header from "$components/layout/Header.svelte";
  import { Toaster } from "svelte-sonner";
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import { browser } from "$app/environment";
  import {
    authStore,
    isAuthenticated,
    isAuthLoading,
    settingsStore,
  } from "$lib/stores";

  import { Loader2 } from "lucide-svelte";
  import Breadcrumbs from "$lib/components/ui/Breadcrumbs.svelte";
  import { fade } from "svelte/transition";

  const publicRoutes = ["/login", "/forgot-password", "/signup"];

  // Initialize auth state on client
  if (browser) {
    authStore.init();
    settingsStore.fetch();
  }

  // Client-side auth guard: redirect unauthenticated users to /login
  $: if (
    browser &&
    !$isAuthLoading &&
    !$isAuthenticated &&
    !publicRoutes.includes($page.url.pathname)
  ) {
    goto("/login");
  }

  // Check if current route is public
  $: isPublicRoute = publicRoutes.includes($page.url.pathname);
</script>

{#if $isAuthLoading && !isPublicRoute}
  <!-- Loading state: show spinner while checking auth -->
  <div class="flex h-screen items-center justify-center bg-[var(--bg-base)]">
    <div class="text-center">
      <Loader2
        class="w-12 h-12 animate-spin text-[var(--accent-primary)] mx-auto mb-4"
      />
      <p class="text-[var(--text-secondary)]">Loading...</p>
    </div>
  </div>
{:else if isPublicRoute || $isAuthenticated}
  <!-- Show admin UI only when authenticated or on public routes -->
  <div class="flex h-screen bg-transparent">
    <div class="liquid-background" />
    {#if !isPublicRoute}
      <!-- Sidebar -->
      <Sidebar />

      <!-- Main Content -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Header -->
        <Header />

        <!-- Page Content -->
        <main
          class="flex-1 overflow-auto p-6"
          in:fade={{ duration: 300, delay: 150 }}
          out:fade={{ duration: 150 }}
        >
          {#key $page.url.pathname}
            <div in:fade={{ duration: 300, delay: 150 }}>
              <Breadcrumbs />
              <slot />
            </div>
          {/key}
        </main>
      </div>
    {:else}
      <!-- Public route content (login, etc.) -->
      <div class="flex-1">
        <slot />
      </div>
    {/if}
  </div>
{:else}
  <!-- Fallback: should not reach here due to redirect -->
  <div class="flex h-screen items-center justify-center bg-[var(--bg-base)]">
    <p class="text-[var(--text-secondary)]">Redirecting...</p>
  </div>
{/if}

<!-- Toast Notifications -->
<Toaster position="top-right" richColors closeButton />
