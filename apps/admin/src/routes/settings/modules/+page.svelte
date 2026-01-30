<script lang="ts">
  import { onMount } from "svelte";
  import {
    Package,
    Calendar,
    FileText,
    Home,
    Check,
    ArrowLeft,
    Puzzle,
    Settings,
    Layout,
  } from "lucide-svelte";
  import { settingsStore, settings } from "$lib/stores";
  import { toastStore } from "$lib/stores/toast";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

  // Define module metadata
  const modules = [
    {
      id: "moduleBlog",
      name: "Blog",
      description: "Create and manage blog posts, categories, and tags.",
      icon: FileText,
      color: "text-blue-500",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      id: "moduleCatalog",
      name: "Catalog",
      description:
        "Manage products, services, and collections for your catalog.",
      icon: Package,
      color: "text-orange-500",
      bg: "bg-orange-100 dark:bg-orange-900/30",
    },
    {
      id: "moduleProperties",
      name: "Properties",
      description: "Real estate listings management with amenities and specs.",
      icon: Home,
      color: "text-purple-500",
      bg: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      id: "moduleEvents",
      name: "Events",
      description: "Schedule and manage events, dates, and locations.",
      icon: Calendar,
      color: "text-pink-500",
      bg: "bg-pink-100 dark:bg-pink-900/30",
    },
  ];

  let savingModule: string | null = null;

  async function toggleModule(moduleId: string, currentValue: boolean) {
    savingModule = moduleId;
    try {
      // Create updates object dynamically
      const updates: any = {};
      updates[moduleId] = !currentValue;

      const success = await settingsStore.save(updates);

      if (success) {
        toastStore.success(`Module ${!currentValue ? "enabled" : "disabled"}`);
      } else {
        throw new Error("Failed to save");
      }
    } catch (error) {
      toastStore.error("Failed to update module");
    } finally {
      savingModule = null;
    }
  }

  function isModuleActive(settings: any, moduleId: string): boolean {
    if (!settings) return false;
    return !!settings[moduleId];
  }

  onMount(() => {
    // Ensure settings are loaded
    if (!$settings) {
      settingsStore.fetch();
    }
  });
</script>

<svelte:head>
  <title>Modules | Settings</title>
</svelte:head>

<div class="max-w-4xl mx-auto animate-in">
  <!-- Header -->
  <header class="mb-8">
    <div class="flex items-center gap-4">
      <a
        href="/settings"
        class="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-tertiary)] transition-colors"
      >
        <ArrowLeft class="w-5 h-5" />
      </a>
      <div
        class="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/20"
      >
        <Puzzle class="w-6 h-6 text-white" />
      </div>
      <div>
        <h1 class="text-2xl font-bold text-[var(--text-primary)]">Modules</h1>
        <p class="text-sm text-[var(--text-secondary)]">
          Enable or disable features to customize your workspace
        </p>
      </div>
    </div>
  </header>

  <div class="space-y-6">
    <!-- Active Modules Grid -->
    <div class="grid gap-4">
      {#each modules as module}
        {@const isEnabled = isModuleActive($settings, module.id)}
        <div
          class="card p-4 flex items-center gap-4 transition-all duration-300 hover:shadow-md hover:border-violet-500/30"
        >
          <!-- Icon -->
          <div
            class="w-12 h-12 rounded-xl {module.bg} flex items-center justify-center shrink-0 transition-opacity duration-300 {isEnabled
              ? 'opacity-100'
              : 'opacity-50 grayscale'}"
          >
            <svelte:component
              this={module.icon}
              class="w-6 h-6 {module.color}"
            />
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <h3 class="font-semibold text-[var(--text-primary)]">
                {module.name}
              </h3>
              {#if isEnabled}
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  Active
                </span>
              {/if}
            </div>
            <p class="text-sm text-[var(--text-secondary)]">
              {module.description}
            </p>
          </div>

          <!-- Toggle -->
          <div class="shrink-0">
            <button
              class="toggle {isEnabled ? 'enabled' : ''} {savingModule ===
              module.id
                ? 'opacity-70 cursor-wait'
                : ''}"
              on:click={() => toggleModule(module.id, isEnabled)}
              disabled={savingModule === module.id}
            >
              <span class="toggle-dot"></span>
            </button>
          </div>
        </div>
      {/each}
    </div>

    <!-- Info Box -->
    <div
      class="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex gap-4"
    >
      <div
        class="p-2 bg-blue-100 dark:bg-blue-900/20 text-blue-600 rounded-lg h-fit"
      >
        <Layout class="w-5 h-5" />
      </div>
      <div>
        <h3 class="font-semibold text-sm mb-1">Streamlined Sidebar</h3>
        <p class="text-sm text-[var(--text-secondary)]">
          Disabling a module removes it from your sidebar to keep your interface
          clean. Your data is preserved and will reappear when you re-enable the
          module.
        </p>
      </div>
    </div>
  </div>
</div>

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .toggle {
    width: 3.25rem;
    height: 1.75rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: 9999px;
    position: relative;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .toggle:hover {
    border-color: var(--text-tertiary);
  }

  .toggle.enabled {
    background: #8b5cf6;
    border-color: #7c3aed;
  }

  .toggle-dot {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 1.35rem;
    height: 1.35rem;
    background: white;
    border-radius: 9999px;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  /* Dark mode dot style adjustment */
  :global(.dark) .toggle-dot {
    background: #f3f4f6;
  }

  .toggle.enabled .toggle-dot {
    transform: translateX(1.5rem);
  }

  /* Loading pulse */
  @keyframes pulse-opacity {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }
  .cursor-wait {
    animation: pulse-opacity 1s infinite;
  }
</style>
