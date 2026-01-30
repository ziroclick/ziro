<script lang="ts">
  import {
    Save,
    Search,
    Globe,
    FileText,
    Link,
    Share2,
    Code,
    Map,
    AlertCircle,
    CheckCircle2,
    ExternalLink,
  } from "lucide-svelte";

  // Tabs
  let activeTab = "general";

  const tabs = [
    { id: "general", label: "General", icon: Search },
    { id: "social", label: "Social", icon: Share2 },
    { id: "schema", label: "Schema", icon: Code },
    { id: "sitemap", label: "Sitemap", icon: Map },
    { id: "redirects", label: "Redirects", icon: Link },
  ];

  // General Settings
  let titleSeparator = "|";
  let titleTemplate = "%title% | %sitename%";
  let defaultDescription = "Welcome to our website";
  let noindexArchives = true;
  let noindexAuthor = false;
  let noindexSearch = true;

  // Social Settings
  let ogSiteName = "My Site";
  let ogDefaultImage = "";
  let twitterHandle = "";
  let twitterCardType = "summary_large_image";

  // Schema Settings
  let orgName = "";
  let orgLogo = "";
  let orgSameAs: string[] = [];

  // Sitemap Settings
  let sitemapEnabled = true;
  let sitemapPosts = true;
  let sitemapPages = true;
  let sitemapMedia = false;

  // SEO Score
  const seoScore = {
    score: 78,
    issues: [
      { type: "warning", message: "3 posts missing meta descriptions" },
      { type: "warning", message: "2 images missing alt text" },
      { type: "success", message: "XML Sitemap is properly configured" },
      { type: "success", message: "Robots.txt is properly configured" },
    ],
  };
</script>

<svelte:head>
  <title>SEO Settings | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">SEO Settings</h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Optimize your site for search engines
      </p>
    </div>
    <button class="btn-primary">
      <Save class="w-4 h-4" />
      Save Changes
    </button>
  </div>

  <!-- SEO Score Card -->
  <div class="glass-card p-6">
    <div class="flex items-start gap-6">
      <div class="relative w-24 h-24">
        <svg class="w-24 h-24 transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="var(--border-default)"
            stroke-width="8"
            fill="none"
          />
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="var(--success)"
            stroke-width="8"
            fill="none"
            stroke-dasharray="{(251.2 * seoScore.score) / 100} 251.2"
            class="transition-all duration-500"
          />
        </svg>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-2xl font-bold">{seoScore.score}</span>
        </div>
      </div>
      <div class="flex-1">
        <h3 class="font-semibold text-lg mb-2">SEO Health Score</h3>
        <div class="space-y-2">
          {#each seoScore.issues as issue}
            <div class="flex items-center gap-2 text-sm">
              {#if issue.type === "success"}
                <CheckCircle2 class="w-4 h-4 text-[var(--success)]" />
              {:else}
                <AlertCircle class="w-4 h-4 text-[var(--warning)]" />
              {/if}
              <span class="text-[var(--text-secondary)]">{issue.message}</span>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <!-- Tabs -->
  <div
    class="flex items-center gap-1 p-1 bg-[var(--bg-surface)] rounded-lg w-fit"
  >
    {#each tabs as tab}
      <button
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors
          {activeTab === tab.id
          ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
        on:click={() => (activeTab = tab.id)}
      >
        <svelte:component this={tab.icon} class="w-4 h-4" />
        {tab.label}
      </button>
    {/each}
  </div>

  <!-- Tab Content -->
  <div class="glass-card p-6">
    {#if activeTab === "general"}
      <div class="space-y-6">
        <h2 class="text-lg font-semibold">General SEO Settings</h2>

        <div class="grid gap-6 max-w-2xl">
          <div>
            <label for="seo-title-sep" class="block text-sm font-medium mb-2"
              >Title Separator</label
            >
            <select
              id="seo-title-sep"
              class="input w-32"
              bind:value={titleSeparator}
            >
              <option value="|">|</option>
              <option value="-">-</option>
              <option value="·">·</option>
              <option value="—">—</option>
              <option value="»">»</option>
            </select>
          </div>

          <div>
            <label
              for="seo-title-template"
              class="block text-sm font-medium mb-2">Title Template</label
            >
            <input
              id="seo-title-template"
              type="text"
              class="input"
              bind:value={titleTemplate}
            />
            <p class="text-xs text-[var(--text-tertiary)] mt-1">
              Variables: %title%, %sitename%, %tagline%, %page%
            </p>
          </div>

          <div>
            <label for="seo-default-desc" class="block text-sm font-medium mb-2"
              >Default Meta Description</label
            >
            <textarea
              id="seo-default-desc"
              class="input h-24 resize-none"
              bind:value={defaultDescription}
            ></textarea>
            <div
              class="flex justify-between text-xs text-[var(--text-tertiary)] mt-1"
            >
              <span>Used when no specific description is set</span>
              <span>{defaultDescription.length}/160</span>
            </div>
          </div>

          <div class="space-y-3">
            <h3 class="text-sm font-medium">Indexing Options</h3>
            <label class="flex items-center gap-3">
              <input
                type="checkbox"
                class="rounded"
                bind:checked={noindexArchives}
              />
              <span class="text-sm">Noindex archive pages</span>
            </label>
            <label class="flex items-center gap-3">
              <input
                type="checkbox"
                class="rounded"
                bind:checked={noindexAuthor}
              />
              <span class="text-sm">Noindex author pages</span>
            </label>
            <label class="flex items-center gap-3">
              <input
                type="checkbox"
                class="rounded"
                bind:checked={noindexSearch}
              />
              <span class="text-sm">Noindex search results</span>
            </label>
          </div>
        </div>
      </div>
    {:else if activeTab === "social"}
      <div class="space-y-6">
        <h2 class="text-lg font-semibold">Social Media Settings</h2>

        <div class="grid gap-6 max-w-2xl">
          <div>
            <label for="seo-og-site-name" class="block text-sm font-medium mb-2"
              >Open Graph Site Name</label
            >
            <input
              id="seo-og-site-name"
              type="text"
              class="input"
              bind:value={ogSiteName}
            />
          </div>

          <div>
            <label for="seo-og-image" class="block text-sm font-medium mb-2"
              >Default Share Image</label
            >
            <div class="flex items-center gap-4">
              {#if ogDefaultImage}
                <img
                  src={ogDefaultImage}
                  alt="OG"
                  class="w-32 h-20 object-cover rounded"
                />
              {:else}
                <div
                  class="w-32 h-20 bg-[var(--bg-surface)] rounded flex items-center justify-center text-[var(--text-tertiary)]"
                >
                  1200x630
                </div>
              {/if}
              <button class="btn-secondary">Upload Image</button>
            </div>
            <p class="text-xs text-[var(--text-tertiary)] mt-1">
              Recommended: 1200x630 pixels
            </p>
          </div>

          <hr class="border-[var(--border-default)]" />

          <div>
            <label
              for="seo-twitter-handle"
              class="block text-sm font-medium mb-2">Twitter Handle</label
            >
            <div class="flex">
              <span
                class="px-3 py-2 bg-[var(--bg-surface)] border border-r-0 border-[var(--border-default)] rounded-l-lg text-[var(--text-secondary)]"
                >@</span
              >
              <input
                id="seo-twitter-handle"
                type="text"
                class="input rounded-l-none"
                bind:value={twitterHandle}
                placeholder="username"
              />
            </div>
          </div>

          <div>
            <label for="seo-twitter-card" class="block text-sm font-medium mb-2"
              >Twitter Card Type</label
            >
            <select
              id="seo-twitter-card"
              class="input"
              bind:value={twitterCardType}
            >
              <option value="summary">Summary</option>
              <option value="summary_large_image"
                >Summary with Large Image</option
              >
            </select>
          </div>
        </div>
      </div>
    {:else if activeTab === "sitemap"}
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">XML Sitemap</h2>
          <a href="/sitemap.xml" target="_blank" class="btn-secondary text-sm">
            <ExternalLink class="w-4 h-4" />
            View Sitemap
          </a>
        </div>

        <div class="max-w-2xl space-y-4">
          <label class="flex items-center gap-3">
            <input
              type="checkbox"
              class="rounded"
              bind:checked={sitemapEnabled}
            />
            <span>Enable XML Sitemap</span>
          </label>

          {#if sitemapEnabled}
            <div class="ml-6 space-y-3">
              <h3 class="text-sm font-medium">Include in Sitemap:</h3>
              <label class="flex items-center gap-3">
                <input
                  type="checkbox"
                  class="rounded"
                  bind:checked={sitemapPosts}
                />
                <span class="text-sm">Posts</span>
              </label>
              <label class="flex items-center gap-3">
                <input
                  type="checkbox"
                  class="rounded"
                  bind:checked={sitemapPages}
                />
                <span class="text-sm">Pages</span>
              </label>
              <label class="flex items-center gap-3">
                <input
                  type="checkbox"
                  class="rounded"
                  bind:checked={sitemapMedia}
                />
                <span class="text-sm">Media (images)</span>
              </label>
            </div>
          {/if}

          <div class="p-4 bg-[var(--bg-surface)] rounded-lg mt-4">
            <h3 class="text-sm font-medium mb-2">Sitemap URLs</h3>
            <code class="text-xs text-[var(--text-secondary)]">
              https://example.com/sitemap.xml<br />
              https://example.com/sitemap-posts.xml<br />
              https://example.com/sitemap-pages.xml
            </code>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>
