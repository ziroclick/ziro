<script lang="ts">
  import { onMount } from "svelte";
  import {
    Save,
    Globe,
    Clock,
    Image,
    Upload,
    X,
    Settings,
    Package,
  } from "lucide-svelte";
  import { settingsStore, settings } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

  let isSaving = false;

  // Local form state
  let siteName = "";
  let tagline = "";
  let siteUrl = "";
  let adminEmail = "";
  let timezone = "America/New_York";
  let dateFormat = "MMMM d, yyyy";
  let timeFormat = "h:mm a";
  let language = "en";
  let logo: string | null = null;
  let favicon: string | null = null;

  onMount(async () => {
    await settingsStore.fetch();
    if ($settings) {
      siteName = $settings.siteName || "";
      tagline = $settings.tagline || "";
      siteUrl = $settings.siteUrl || "";
      adminEmail = $settings.adminEmail || "";
      timezone = $settings.timezone || "America/New_York";
      dateFormat = $settings.dateFormat || "MMMM d, yyyy";
      timeFormat = $settings.timeFormat || "h:mm a";
      language = $settings.language || "en";
      logo = $settings.logo;
      favicon = $settings.favicon;
    }
  });

  // Feature Flags
  // Feature Flags

  const timezones = [
    { value: "America/New_York", label: "Eastern Time (US & Canada)" },
    { value: "America/Chicago", label: "Central Time (US & Canada)" },
    { value: "America/Denver", label: "Mountain Time (US & Canada)" },
    { value: "America/Los_Angeles", label: "Pacific Time (US & Canada)" },
    { value: "Europe/London", label: "London" },
    { value: "Europe/Paris", label: "Paris" },
    { value: "Europe/Madrid", label: "Madrid" },
    { value: "Asia/Tokyo", label: "Tokyo" },
    { value: "Asia/Shanghai", label: "Shanghai" },
    { value: "Australia/Sydney", label: "Sydney" },
  ];

  const languages = [
    { value: "en", label: "English" },
    { value: "es", label: "Español" },
    { value: "fr", label: "Français" },
    { value: "de", label: "Deutsch" },
    { value: "pt", label: "Português" },
    { value: "zh", label: "中文" },
    { value: "ja", label: "日本語" },
    { value: "ar", label: "العربية" },
  ];

  const dateFormats = [
    { value: "MMMM d, yyyy", example: "January 15, 2024" },
    { value: "MM/dd/yyyy", example: "01/15/2024" },
    { value: "dd/MM/yyyy", example: "15/01/2024" },
    { value: "yyyy-MM-dd", example: "2024-01-15" },
    { value: "d MMMM yyyy", example: "15 January 2024" },
  ];

  async function handleSave() {
    isSaving = true;
    const success = await settingsStore.save({
      siteName,
      tagline,
      siteUrl,
      adminEmail,
      timezone,
      dateFormat,
      timeFormat,
      language,
      logo,
      favicon,
    });

    if (success) {
      toastStore.success("Settings saved successfully");
    } else {
      toastStore.error("Failed to save settings");
    }
    isSaving = false;
  }
</script>

<svelte:head>
  <title>Settings | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-4xl">
  <!-- Header with Mesh Gradient -->
  <div class="relative overflow-hidden rounded-2xl p-6 mb-8">
    <div
      class="absolute inset-0 bg-gradient-to-br from-slate-600/20 via-gray-500/10 to-zinc-600/20"
    ></div>
    <div class="absolute inset-0 backdrop-blur-3xl"></div>
    <div
      class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-400/50 to-transparent"
    ></div>

    <div class="relative flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-500 to-gray-600 flex items-center justify-center"
        >
          <Settings class="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold">General Settings</h1>
          <p class="text-[var(--text-secondary)]">
            Configure your site's basic settings
          </p>
        </div>
      </div>
      <LiquidButton
        variant="primary"
        on:click={handleSave}
        disabled={isSaving}
        loading={isSaving}
      >
        <Save class="w-4 h-4 mr-2" />
        Save Changes
      </LiquidButton>
    </div>
  </div>

  <!-- Feature Modules -->
  <GlassCard className="p-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-semibold flex items-center gap-2 mb-1">
          <Package class="w-5 h-5" />
          Feature Modules
        </h2>
        <p class="text-sm text-[var(--text-secondary)]">
          Manage active verticals (Blog, Catalog, Properties, Events)
        </p>
      </div>
      <LiquidButton href="/settings/modules" variant="secondary">
        Manage Modules
      </LiquidButton>
    </div>
  </GlassCard>

  <!-- Navigation Menus -->
  <GlassCard className="p-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-semibold flex items-center gap-2 mb-1">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="w-5 h-5"
            ><line x1="4" x2="20" y1="12" y2="12" /><line
              x1="4"
              x2="20"
              y1="6"
              y2="6"
            /><line x1="4" x2="20" y1="18" y2="18" /></svg
          >
          Navigation Menus
        </h2>
        <p class="text-sm text-[var(--text-secondary)]">
          Edit header and footer navigation links
        </p>
      </div>
      <LiquidButton href="/settings/navigation" variant="secondary">
        Edit Menus
      </LiquidButton>
    </div>
  </GlassCard>

  <!-- Team Management -->
  <GlassCard className="p-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-semibold flex items-center gap-2 mb-1">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="w-5 h-5"
            ><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle
              cx="9"
              cy="7"
              r="4"
            /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path
              d="M16 3.13a4 4 0 0 1 0 7.75"
            /></svg
          >
          Team Members
        </h2>
        <p class="text-sm text-[var(--text-secondary)]">
          Manage team access and invitiations
        </p>
      </div>
      <LiquidButton href="/settings/team" variant="secondary">
        Manage Team
      </LiquidButton>
    </div>
  </GlassCard>

  <!-- Site Identity -->
  <GlassCard className="p-6">
    <h2 class="text-lg font-semibold mb-6">Site Identity</h2>

    <div class="grid gap-6 sm:grid-cols-2">
      <GlossInput
        id="site-name"
        label="Site Name"
        placeholder="Your Site Name"
        bind:value={siteName}
      />
      <GlossInput
        id="tagline"
        label="Tagline"
        placeholder="A short description"
        bind:value={tagline}
      />
    </div>

    <div class="grid gap-6 sm:grid-cols-2 mt-6">
      <div>
        <label for="logo-upload" class="block text-sm font-medium mb-2"
          >Site Logo</label
        >
        {#if logo}
          <div
            class="relative w-32 h-16 bg-[var(--bg-surface)] rounded-lg overflow-hidden"
          >
            <img src={logo} alt="Logo" class="w-full h-full object-contain" />
            <button
              class="absolute top-1 right-1 p-1 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
              on:click={() => (logo = null)}
              type="button"
            >
              <X class="w-3 h-3 text-white" />
            </button>
          </div>
        {:else}
          <button
            id="logo-upload"
            type="button"
            class="w-32 h-16 border-2 border-dashed border-[var(--border-default)] rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:border-violet-500/50 hover:bg-violet-500/5 transition-colors"
          >
            <Upload class="w-5 h-5" />
          </button>
        {/if}
      </div>

      <div>
        <label for="favicon-upload" class="block text-sm font-medium mb-2"
          >Favicon</label
        >
        {#if favicon}
          <div
            class="relative w-16 h-16 bg-[var(--bg-surface)] rounded-lg overflow-hidden"
          >
            <img
              src={favicon}
              alt="Favicon"
              class="w-full h-full object-contain"
            />
            <button
              class="absolute top-1 right-1 p-1 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
              on:click={() => (favicon = null)}
              type="button"
            >
              <X class="w-3 h-3 text-white" />
            </button>
          </div>
        {:else}
          <button
            id="favicon-upload"
            type="button"
            class="w-16 h-16 border-2 border-dashed border-[var(--border-default)] rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:border-violet-500/50 hover:bg-violet-500/5 transition-colors"
          >
            <Image class="w-5 h-5" />
          </button>
        {/if}
        <p class="text-xs text-[var(--text-tertiary)] mt-1">
          32x32 px recommended
        </p>
      </div>
    </div>
  </GlassCard>

  <!-- Site Address -->
  <GlassCard className="p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-lg font-semibold flex items-center gap-2">
        <Globe class="w-5 h-5" />
        Site Address
      </h2>
      <div class="flex gap-2">
        <LiquidButton href="/settings/sites" variant="secondary" size="sm">
          Microsites
        </LiquidButton>
        <LiquidButton href="/settings/domain" variant="secondary" size="sm">
          Domains
        </LiquidButton>
      </div>
    </div>

    <div class="grid gap-6 sm:grid-cols-2">
      <GlossInput
        id="site-url"
        label="Site URL"
        type="url"
        placeholder="https://yoursite.com"
        bind:value={siteUrl}
      />
      <GlossInput
        id="admin-email"
        label="Admin Email"
        type="email"
        placeholder="admin@yoursite.com"
        bind:value={adminEmail}
      />
    </div>
  </GlassCard>

  <!-- Localization -->
  <GlassCard className="p-6">
    <h2 class="text-lg font-semibold flex items-center gap-2 mb-6">
      <Clock class="w-5 h-5" />
      Localization
    </h2>

    <div class="grid gap-6 sm:grid-cols-2">
      <div>
        <label for="language-select" class="block text-sm font-medium mb-2 ml-1"
          >Default Language</label
        >
        <select id="language-select" class="select-glass" bind:value={language}>
          {#each languages as lang}
            <option value={lang.value}>{lang.label}</option>
          {/each}
        </select>
      </div>

      <div>
        <label for="timezone-select" class="block text-sm font-medium mb-2 ml-1"
          >Timezone</label
        >
        <select id="timezone-select" class="select-glass" bind:value={timezone}>
          {#each timezones as tz}
            <option value={tz.value}>{tz.label}</option>
          {/each}
        </select>
      </div>
    </div>

    <div class="grid gap-6 sm:grid-cols-2 mt-6">
      <div>
        <label
          for="date-format-select"
          class="block text-sm font-medium mb-2 ml-1">Date Format</label
        >
        <select
          id="date-format-select"
          class="select-glass"
          bind:value={dateFormat}
        >
          {#each dateFormats as format}
            <option value={format.value}>{format.example}</option>
          {/each}
        </select>
      </div>

      <div>
        <span class="block text-sm font-medium mb-2 ml-1">Time Format</span>
        <div class="flex items-center gap-4 mt-3">
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="timeFormat"
              value="h:mm a"
              bind:group={timeFormat}
              class="accent-violet-500"
            />
            <span class="text-sm">12-hour (3:30 PM)</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="timeFormat"
              value="HH:mm"
              bind:group={timeFormat}
              class="accent-violet-500"
            />
            <span class="text-sm">24-hour (15:30)</span>
          </label>
        </div>
      </div>
    </div>
  </GlassCard>

  <!-- Danger Zone -->
  <GlassCard className="p-6 border-red-500/20">
    <h2 class="text-lg font-semibold text-red-500 mb-4">Danger Zone</h2>
    <div
      class="flex items-center justify-between p-4 bg-red-500/5 rounded-lg border border-red-500/10"
    >
      <div>
        <h3 class="font-medium">Delete Site</h3>
        <p class="text-sm text-[var(--text-secondary)]">
          Permanently delete your site and all its content
        </p>
      </div>
      <LiquidButton variant="danger">Delete Site</LiquidButton>
    </div>
  </GlassCard>
</div>

<style>
  .select-glass {
    width: 100%;
    padding: 0.625rem 1rem;
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid transparent;
    border-radius: 0.75rem;
    font-size: 0.875rem;
    color: var(--text-primary);
    backdrop-filter: blur(8px);
    transition: all 0.3s ease;
  }

  :global(.dark) .select-glass {
    background: rgba(0, 0, 0, 0.2);
  }

  .select-glass:focus {
    outline: none;
    border-color: rgba(139, 92, 246, 0.5);
    box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
    background: white;
  }

  :global(.dark) .select-glass:focus {
    background: rgba(0, 0, 0, 0.4);
  }
</style>
