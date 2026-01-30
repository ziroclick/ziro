<script lang="ts">
  import {
    Plus,
    Globe,
    Settings,
    MoreHorizontal,
    Check,
    Trash2,
    ArrowUpDown,
    Sparkles,
    Flag,
  } from "lucide-svelte";

  // Configured languages
  let languages = [
    {
      code: "en",
      name: "English",
      nativeName: "English",
      flag: "🇺🇸",
      isDefault: true,
      enabled: true,
      progress: 100,
    },
    {
      code: "es",
      name: "Spanish",
      nativeName: "Español",
      flag: "🇪🇸",
      isDefault: false,
      enabled: true,
      progress: 78,
    },
    {
      code: "fr",
      name: "French",
      nativeName: "Français",
      flag: "🇫🇷",
      isDefault: false,
      enabled: true,
      progress: 45,
    },
    {
      code: "de",
      name: "German",
      nativeName: "Deutsch",
      flag: "🇩🇪",
      isDefault: false,
      enabled: false,
      progress: 12,
    },
  ];

  // Available languages to add
  const availableLanguages = [
    { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇧🇷" },
    { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹" },
    { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵" },
    { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳" },
    { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦" },
    { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺" },
  ];

  let showAddModal = false;
  let urlStrategy: "subdirectory" | "subdomain" = "subdirectory";
  let hideDefaultLocale = true;
  let browserDetection = true;

  // Stats
  const stats = {
    totalStrings: 1247,
    translatedStrings: { es: 972, fr: 561, de: 150 },
    pendingPosts: { es: 12, fr: 28, de: 43 },
  };

  function getPendingPostsCount(langCode: string): number {
    return stats.pendingPosts[langCode as keyof typeof stats.pendingPosts] ?? 0;
  }

  function setDefault(code: string) {
    languages = languages.map((l) => ({ ...l, isDefault: l.code === code }));
  }

  function toggleEnabled(code: string) {
    languages = languages.map((l) =>
      l.code === code ? { ...l, enabled: !l.enabled } : l,
    );
  }
</script>

<svelte:head>
  <title>Languages | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Languages</h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Manage your site's languages and translations
      </p>
    </div>
    <button class="btn-primary" on:click={() => (showAddModal = true)}>
      <Plus class="w-4 h-4" />
      Add Language
    </button>
  </div>

  <!-- Stats -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">{languages.length}</div>
      <div class="text-sm text-[var(--text-secondary)]">Languages</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">
        {languages.filter((l) => l.enabled).length}
      </div>
      <div class="text-sm text-[var(--text-secondary)]">Active</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">
        {stats.totalStrings.toLocaleString()}
      </div>
      <div class="text-sm text-[var(--text-secondary)]">Total Strings</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">
        {Math.round(
          languages.reduce((acc, l) => acc + l.progress, 0) / languages.length,
        )}%
      </div>
      <div class="text-sm text-[var(--text-secondary)]">Avg. Completion</div>
    </div>
  </div>

  <!-- URL Settings -->
  <div class="glass-card p-6">
    <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
      <Settings class="w-5 h-5" />
      URL Configuration
    </h2>

    <div class="grid gap-6 max-w-2xl">
      <div>
        <label for="url-strategy" class="block text-sm font-medium mb-3"
          >URL Strategy</label
        >
        <div
          id="url-strategy"
          class="grid sm:grid-cols-2 gap-3"
          role="radiogroup"
        >
          <label
            class="flex items-start gap-3 p-4 bg-[var(--bg-surface)] rounded-lg cursor-pointer border-2 transition-colors
            {urlStrategy === 'subdirectory'
              ? 'border-[var(--accent-primary)]'
              : 'border-transparent'}"
          >
            <input
              type="radio"
              name="urlStrategy"
              value="subdirectory"
              bind:group={urlStrategy}
              class="mt-1"
            />
            <div>
              <div class="font-medium">Subdirectory</div>
              <div class="text-sm text-[var(--text-secondary)]">
                example.com/es/page
              </div>
            </div>
          </label>
          <label
            class="flex items-start gap-3 p-4 bg-[var(--bg-surface)] rounded-lg cursor-pointer border-2 transition-colors
            {urlStrategy === 'subdomain'
              ? 'border-[var(--accent-primary)]'
              : 'border-transparent'}"
          >
            <input
              type="radio"
              name="urlStrategy"
              value="subdomain"
              bind:group={urlStrategy}
              class="mt-1"
            />
            <div>
              <div class="font-medium">Subdomain</div>
              <div class="text-sm text-[var(--text-secondary)]">
                es.example.com/page
              </div>
            </div>
          </label>
        </div>
      </div>

      <div class="space-y-3">
        <label class="flex items-center gap-3">
          <input
            type="checkbox"
            class="rounded"
            bind:checked={hideDefaultLocale}
          />
          <span class="text-sm">Hide default language in URL</span>
        </label>
        <label class="flex items-center gap-3">
          <input
            type="checkbox"
            class="rounded"
            bind:checked={browserDetection}
          />
          <span class="text-sm">Detect visitor's language automatically</span>
        </label>
      </div>
    </div>
  </div>

  <!-- Languages List -->
  <div class="glass-card overflow-hidden">
    <div class="p-4 border-b border-[var(--border-default)]">
      <h2 class="font-semibold">Configured Languages</h2>
    </div>

    <table class="w-full">
      <thead>
        <tr class="border-b border-[var(--border-default)] text-left">
          <th class="p-4 text-sm font-medium text-[var(--text-secondary)]"
            >Language</th
          >
          <th class="p-4 text-sm font-medium text-[var(--text-secondary)]"
            >Code</th
          >
          <th class="p-4 text-sm font-medium text-[var(--text-secondary)]"
            >Status</th
          >
          <th class="p-4 text-sm font-medium text-[var(--text-secondary)]"
            >Translation Progress</th
          >
          <th class="p-4 text-sm font-medium text-[var(--text-secondary)]"
            >Pending</th
          >
          <th class="p-4 w-10"></th>
        </tr>
      </thead>
      <tbody>
        {#each languages as lang}
          <tr
            class="border-b border-[var(--border-default)] hover:bg-[var(--bg-surface)]"
          >
            <td class="p-4">
              <div class="flex items-center gap-3">
                <span class="text-2xl">{lang.flag}</span>
                <div>
                  <div class="font-medium">{lang.name}</div>
                  <div class="text-sm text-[var(--text-secondary)]">
                    {lang.nativeName}
                  </div>
                </div>
              </div>
            </td>
            <td class="p-4">
              <code class="px-2 py-1 bg-[var(--bg-surface)] rounded text-sm"
                >{lang.code}</code
              >
            </td>
            <td class="p-4">
              <div class="flex items-center gap-2">
                {#if lang.isDefault}
                  <span class="badge-success">Default</span>
                {:else if lang.enabled}
                  <span class="badge-info">Active</span>
                {:else}
                  <span
                    class="px-2 py-0.5 rounded-full text-xs bg-[var(--bg-surface)] text-[var(--text-tertiary)]"
                    >Disabled</span
                  >
                {/if}
              </div>
            </td>
            <td class="p-4">
              <div class="flex items-center gap-3">
                <div
                  class="flex-1 h-2 bg-[var(--bg-surface)] rounded-full overflow-hidden max-w-32"
                >
                  <div
                    class="h-full rounded-full transition-all
                      {lang.progress >= 80
                      ? 'bg-[var(--success)]'
                      : lang.progress >= 50
                        ? 'bg-[var(--warning)]'
                        : 'bg-[var(--error)]'}"
                    style="width: {lang.progress}%"
                  ></div>
                </div>
                <span class="text-sm text-[var(--text-secondary)]"
                  >{lang.progress}%</span
                >
              </div>
            </td>
            <td class="p-4">
              {#if !lang.isDefault}
                <a
                  href={`/i18n/translations?lang=${lang.code}`}
                  class="text-[var(--accent-primary)] text-sm hover:underline"
                >
                  {getPendingPostsCount(lang.code)} posts
                </a>
              {:else}
                <span class="text-[var(--text-tertiary)]">—</span>
              {/if}
            </td>
            <td class="p-4">
              <div class="relative group">
                <button class="btn-icon btn-ghost p-1">
                  <MoreHorizontal class="w-4 h-4" />
                </button>
                <div
                  class="absolute right-0 top-full mt-1 w-40 glass-card py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10"
                >
                  {#if !lang.isDefault}
                    <button
                      class="flex items-center gap-2 px-3 py-2 text-sm hover:bg-[var(--bg-surface)] w-full text-left"
                      on:click={() => setDefault(lang.code)}
                    >
                      <Check class="w-4 h-4" /> Set as Default
                    </button>
                  {/if}
                  <button
                    class="flex items-center gap-2 px-3 py-2 text-sm hover:bg-[var(--bg-surface)] w-full text-left"
                    on:click={() => toggleEnabled(lang.code)}
                  >
                    <ArrowUpDown class="w-4 h-4" />
                    {lang.enabled ? "Disable" : "Enable"}
                  </button>
                  <a
                    href={`/i18n/translations?lang=${lang.code}`}
                    class="flex items-center gap-2 px-3 py-2 text-sm hover:bg-[var(--bg-surface)]"
                  >
                    <Globe class="w-4 h-4" /> Translate
                  </a>
                  {#if !lang.isDefault}
                    <hr class="my-1 border-[var(--border-default)]" />
                    <button
                      class="flex items-center gap-2 px-3 py-2 text-sm hover:bg-[var(--bg-surface)] w-full text-left text-[var(--error)]"
                    >
                      <Trash2 class="w-4 h-4" /> Remove
                    </button>
                  {/if}
                </div>
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <!-- AI Translation Promo -->
  <div
    class="glass-card p-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10"
  >
    <div class="flex items-center gap-6">
      <div
        class="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0"
      >
        <Sparkles class="w-8 h-8 text-white" />
      </div>
      <div class="flex-1">
        <h3 class="font-semibold text-lg">AI-Powered Translation</h3>
        <p class="text-[var(--text-secondary)] mt-1">
          Automatically translate your content using Cloudflare Workers AI.
          Fast, accurate, and cost-effective.
        </p>
      </div>
      <a href="/i18n/ai" class="btn-primary"> Try AI Translate </a>
    </div>
  </div>
</div>

<!-- Add Language Modal -->
{#if showAddModal}
  <div
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    role="presentation"
    on:click={() => (showAddModal = false)}
    on:keydown={(e) => e.key === "Escape" && (showAddModal = false)}
  >
    <div
      class="glass-card w-full max-w-md p-6 animate-in"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <h2 class="text-lg font-semibold mb-4">Add Language</h2>

      <div class="space-y-2 max-h-64 overflow-y-auto">
        {#each availableLanguages as lang}
          <button
            class="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--bg-surface)] transition-colors text-left"
          >
            <span class="text-2xl">{lang.flag}</span>
            <div class="flex-1">
              <div class="font-medium">{lang.name}</div>
              <div class="text-sm text-[var(--text-secondary)]">
                {lang.nativeName}
              </div>
            </div>
            <Plus class="w-5 h-5 text-[var(--text-tertiary)]" />
          </button>
        {/each}
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <button class="btn-ghost" on:click={() => (showAddModal = false)}
          >Cancel</button
        >
      </div>
    </div>
  </div>
{/if}
