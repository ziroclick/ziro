<script lang="ts">
  import { onMount } from "svelte";
  import {
    Link,
    Plus,
    GripVertical,
    Trash2,
    Eye,
    ExternalLink,
    BarChart3,
    Settings,
    Edit2,
    Save,
    X,
    Image,
    Palette,
  } from "lucide-svelte";

  // State
  let loading = true;
  let links: Array<{
    id: string;
    title: string;
    url: string;
    icon: string;
    clicks: number;
    enabled: boolean;
    sort_order: number;
  }> = [];
  let analytics = {
    totalClicks: 0,
    byLink: [],
    byCountry: [],
    byDevice: [],
  };
  let activeTab = "links";
  let showAddModal = false;
  let editingLink: (typeof links)[0] | null = null;
  let newLink = {
    title: "",
    url: "",
    icon: "",
  };

  const tabs = [
    { id: "links", label: "Links", icon: Link },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Appearance", icon: Palette },
  ];

  async function fetchLinks() {
    loading = true;
    try {
      const [linksRes, analyticsRes] = await Promise.all([
        fetch("/api/bio/admin/links?siteId=default"),
        fetch("/api/bio/admin/analytics?siteId=default&period=7d"),
      ]);

      if (linksRes.ok) {
        const data = await linksRes.json();
        links = data.data;
      }
      if (analyticsRes.ok) {
        const data = await analyticsRes.json();
        analytics = data.data;
      }
    } catch (error) {
      console.error("Failed to fetch bio links:", error);
    }
    loading = false;
  }

  async function createLink() {
    if (!newLink.title || !newLink.url) return;

    try {
      await fetch("/api/bio/admin/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: "default",
          ...newLink,
        }),
      });
      showAddModal = false;
      newLink = { title: "", url: "", icon: "" };
      fetchLinks();
    } catch (error) {
      console.error("Failed to create link:", error);
    }
  }

  async function updateLink(link: (typeof links)[0]) {
    try {
      await fetch(`/api/bio/admin/links/${link.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: link.title,
          url: link.url,
          icon: link.icon,
          enabled: link.enabled,
        }),
      });
      editingLink = null;
      fetchLinks();
    } catch (error) {
      console.error("Failed to update link:", error);
    }
  }

  async function deleteLink(id: string) {
    if (!confirm("Delete this link?")) return;

    try {
      await fetch(`/api/bio/admin/links/${id}`, { method: "DELETE" });
      links = links.filter((l) => l.id !== id);
    } catch (error) {
      console.error("Failed to delete link:", error);
    }
  }

  async function toggleLink(link: (typeof links)[0]) {
    link.enabled = !link.enabled;
    await updateLink(link);
  }

  async function autoGenerateLinks() {
    try {
      await fetch("/api/bio/admin/auto-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId: "default", count: 3 }),
      });
      fetchLinks();
    } catch (error) {
      console.error("Failed to auto-generate links:", error);
    }
  }

  onMount(fetchLinks);

  function formatNumber(num: number): string {
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  }
</script>

<svelte:head>
  <title>Bio Links | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Bio Links</h1>
      <p class="text-[var(--text-secondary)] mt-1">Your link-in-bio page</p>
    </div>
    <div class="flex items-center gap-3">
      <a href="/api/bio/default/page" target="_blank" class="btn-secondary">
        <Eye class="w-4 h-4" />
        Preview
      </a>
      <button class="btn-primary" on:click={() => (showAddModal = true)}>
        <Plus class="w-4 h-4" />
        Add Link
      </button>
    </div>
  </div>

  <!-- Stats -->
  <div class="grid grid-cols-4 gap-4">
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">{links.length}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Total Links</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">
        {links.filter((l) => l.enabled).length}
      </div>
      <div class="text-xs text-[var(--text-tertiary)]">Active Links</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">
        {formatNumber(analytics.totalClicks)}
      </div>
      <div class="text-xs text-[var(--text-tertiary)]">Total Clicks</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">
        {links.length > 0
          ? Math.round(analytics.totalClicks / links.length)
          : 0}
      </div>
      <div class="text-xs text-[var(--text-tertiary)]">Avg Clicks/Link</div>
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

  <!-- Content -->
  {#if activeTab === "links"}
    <div class="glass-card">
      <!-- Auto-generate button -->
      <div
        class="p-4 border-b border-[var(--border-default)] flex items-center justify-between"
      >
        <p class="text-sm text-[var(--text-secondary)]">
          Drag to reorder • Click to edit
        </p>
        <button class="btn-secondary text-sm" on:click={autoGenerateLinks}>
          Auto-add from posts
        </button>
      </div>

      <!-- Links List -->
      <div class="divide-y divide-[var(--border-default)]">
        {#each links as link (link.id)}
          <div
            class="flex items-center gap-4 p-4 hover:bg-[var(--bg-surface)] group"
          >
            <button
              class="cursor-grab text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              <GripVertical class="w-5 h-5" />
            </button>

            {#if editingLink?.id === link.id}
              <!-- Edit Mode -->
              <div class="flex-1 flex items-center gap-3">
                <input
                  type="text"
                  class="input flex-1"
                  bind:value={editingLink.title}
                  placeholder="Title"
                />
                <input
                  type="url"
                  class="input flex-1"
                  bind:value={editingLink.url}
                  placeholder="URL"
                />
                <button
                  class="btn-primary"
                  on:click={() => editingLink && updateLink(editingLink)}
                >
                  <Save class="w-4 h-4" />
                </button>
                <button
                  class="btn-secondary"
                  on:click={() => (editingLink = null)}
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            {:else}
              <!-- Display Mode -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  {#if link.icon}
                    <span class="text-lg">{link.icon}</span>
                  {/if}
                  <span class="font-medium">{link.title}</span>
                </div>
                <a
                  href={link.url}
                  target="_blank"
                  class="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] truncate block"
                >
                  {link.url}
                </a>
              </div>

              <div class="flex items-center gap-4">
                <span class="text-sm text-[var(--text-tertiary)]">
                  {formatNumber(link.clicks)} clicks
                </span>

                <label class="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    class="sr-only peer"
                    checked={link.enabled}
                    on:change={() => toggleLink(link)}
                  />
                  <div
                    class="w-9 h-5 bg-gray-600 rounded-full peer peer-checked:bg-[var(--accent)]
                    after:content-[''] after:absolute after:top-0.5 after:left-0.5
                    after:bg-white after:rounded-full after:h-4 after:w-4
                    after:transition-all peer-checked:after:translate-x-4"
                  ></div>
                </label>

                <button
                  class="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] opacity-0 group-hover:opacity-100"
                  on:click={() => (editingLink = { ...link })}
                >
                  <Edit2 class="w-4 h-4" />
                </button>

                <button
                  class="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100"
                  on:click={() => deleteLink(link.id)}
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            {/if}
          </div>
        {:else}
          <div class="p-8 text-center text-[var(--text-tertiary)]">
            <Link class="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No links yet. Add your first link!</p>
          </div>
        {/each}
      </div>
    </div>
  {:else if activeTab === "analytics"}
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Link Performance</h3>
      <div class="space-y-4">
        {#each links.sort((a, b) => b.clicks - a.clicks) as link}
          {@const maxClicks = Math.max(...links.map((l) => l.clicks), 1)}
          <div>
            <div class="flex items-center justify-between mb-1">
              <span class="text-sm">{link.title}</span>
              <span class="text-sm font-medium"
                >{formatNumber(link.clicks)} clicks</span
              >
            </div>
            <div
              class="h-2 bg-[var(--bg-surface)] rounded-full overflow-hidden"
            >
              <div
                class="h-full bg-[var(--accent)] rounded-full transition-all"
                style="width: {(link.clicks / maxClicks) * 100}%"
              ></div>
            </div>
          </div>
        {:else}
          <p class="text-[var(--text-tertiary)] text-center">No data yet</p>
        {/each}
      </div>
    </div>
  {:else if activeTab === "settings"}
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Page Appearance</h3>
      <div class="grid gap-6 max-w-md">
        <div>
          <label for="bio-avatar" class="block text-sm font-medium mb-2"
            >Avatar</label
          >
          <div class="flex items-center gap-4">
            <div
              class="w-20 h-20 bg-[var(--bg-surface)] rounded-full flex items-center justify-center"
            >
              <Image class="w-8 h-8 text-[var(--text-tertiary)]" />
            </div>
            <button id="bio-avatar" class="btn-secondary">Upload</button>
          </div>
        </div>

        <div>
          <label for="bio-bg-color" class="block text-sm font-medium mb-2"
            >Background Color</label
          >
          <input
            id="bio-bg-color"
            type="color"
            class="w-12 h-12 rounded border-0 cursor-pointer"
            value="#0f0f0f"
          />
        </div>

        <div>
          <label for="bio-btn-style" class="block text-sm font-medium mb-2"
            >Button Style</label
          >
          <select id="bio-btn-style" class="input">
            <option value="rounded">Rounded</option>
            <option value="pill">Pill</option>
            <option value="square">Square</option>
          </select>
        </div>

        <button class="btn-primary w-fit">
          <Save class="w-4 h-4" />
          Save Changes
        </button>
      </div>
    </div>
  {/if}

  <!-- Public URL -->
  <div class="glass-card p-4 flex items-center justify-between">
    <div>
      <p class="text-sm text-[var(--text-secondary)]">Your bio link page:</p>
      <p class="font-medium">/links</p>
    </div>
    <a href="/links" target="_blank" class="btn-secondary">
      <ExternalLink class="w-4 h-4" />
      Open
    </a>
  </div>
</div>

<!-- Add Link Modal -->
{#if showAddModal}
  <div
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    role="button"
    tabindex="0"
    on:click|self={() => (showAddModal = false)}
    on:keydown={(e) => e.key === "Escape" && (showAddModal = false)}
  >
    <div class="glass-card p-6 w-full max-w-md mx-4">
      <h3 class="text-lg font-semibold mb-4">Add New Link</h3>

      <div class="space-y-4">
        <div>
          <label for="new-link-title" class="block text-sm font-medium mb-2"
            >Title</label
          >
          <input
            id="new-link-title"
            type="text"
            class="input w-full"
            placeholder="My Website"
            bind:value={newLink.title}
          />
        </div>

        <div>
          <label for="new-link-url" class="block text-sm font-medium mb-2"
            >URL</label
          >
          <input
            id="new-link-url"
            type="url"
            class="input w-full"
            placeholder="https://example.com"
            bind:value={newLink.url}
          />
        </div>

        <div>
          <label for="new-link-icon" class="block text-sm font-medium mb-2"
            >Icon (emoji)</label
          >
          <input
            id="new-link-icon"
            type="text"
            class="input w-20"
            placeholder="🔗"
            bind:value={newLink.icon}
          />
        </div>
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <button class="btn-secondary" on:click={() => (showAddModal = false)}>
          Cancel
        </button>
        <button
          class="btn-primary"
          on:click={createLink}
          disabled={!newLink.title || !newLink.url}
        >
          <Plus class="w-4 h-4" />
          Add Link
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .animate-in {
    animation: fadeIn 0.3s ease-out;
  }
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
