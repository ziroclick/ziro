<script lang="ts">
  import { onMount } from 'svelte';
  import { 
    Mail, 
    Users, 
    TrendingUp,
    Send,
    Plus,
    Search,
    MoreVertical,
    Download,
    Upload,
    Trash2,
    Tag,
    Filter,
    CheckCircle2,
    XCircle,
    Clock
  } from 'lucide-svelte';

  // State
  let activeTab = 'subscribers';
  let loading = true;
  let subscribers: Array<{
    id: string;
    email: string;
    name: string;
    status: string;
    source: string;
    created_at: string;
    tags: string[];
  }> = [];
  let stats = {
    total: 0,
    confirmed: 0,
    pending: 0,
    unsubscribed: 0,
    newThisMonth: 0,
    growthRate: 0,
  };
  let campaigns: Array<{
    id: string;
    name: string;
    subject: string;
    status: string;
    sent_at: string;
  }> = [];
  let searchQuery = '';
  let statusFilter = '';
  let showImportModal = false;
  let importData = '';

  const tabs = [
    { id: 'subscribers', label: 'Subscribers', icon: Users },
    { id: 'campaigns', label: 'Campaigns', icon: Send },
    { id: 'embed', label: 'Embed Form', icon: Mail },
  ];

  async function fetchData() {
    loading = true;
    const siteId = 'default';
    
    try {
      const [subsRes, statsRes, campsRes] = await Promise.all([
        fetch(`/api/newsletter/admin/subscribers?siteId=${siteId}&status=${statusFilter}&search=${searchQuery}`),
        fetch(`/api/newsletter/admin/stats?siteId=${siteId}`),
        fetch(`/api/newsletter/admin/campaigns?siteId=${siteId}`),
      ]);

      if (subsRes.ok) {
        const data = await subsRes.json();
        subscribers = data.data.subscribers;
      }
      if (statsRes.ok) {
        const data = await statsRes.json();
        stats = data.data;
      }
      if (campsRes.ok) {
        const data = await campsRes.json();
        campaigns = data.data;
      }
    } catch (error) {
      console.error('Failed to fetch newsletter data:', error);
    }
    loading = false;
  }

  async function deleteSubscriber(id: string) {
    if (!confirm('Are you sure you want to delete this subscriber?')) return;
    
    try {
      await fetch(`/api/newsletter/admin/subscribers/${id}`, { method: 'DELETE' });
      subscribers = subscribers.filter(s => s.id !== id);
    } catch (error) {
      console.error('Delete failed:', error);
    }
  }

  async function importSubscribers() {
    if (!importData.trim()) return;
    
    const lines = importData.split('\n').filter(l => l.trim());
    const subs = lines.map(line => {
      const [email, name] = line.split(',').map(s => s.trim());
      return { email, name };
    });

    try {
      await fetch('/api/newsletter/admin/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId: 'default', subscribers: subs }),
      });
      showImportModal = false;
      importData = '';
      fetchData();
    } catch (error) {
      console.error('Import failed:', error);
    }
  }

  onMount(fetchData);

  function getStatusColor(status: string) {
    switch (status) {
      case 'confirmed': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'unsubscribed': return 'text-red-400';
      default: return 'text-gray-400';
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'confirmed': return CheckCircle2;
      case 'pending': return Clock;
      default: return XCircle;
    }
  }
</script>

<svelte:head>
  <title>Newsletter | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Newsletter</h1>
      <p class="text-[var(--text-secondary)] mt-1">Manage subscribers and campaigns</p>
    </div>
    <div class="flex items-center gap-3">
      <button class="btn-secondary" on:click={() => showImportModal = true}>
        <Upload class="w-4 h-4" />
        Import
      </button>
      <button class="btn-primary">
        <Plus class="w-4 h-4" />
        New Campaign
      </button>
    </div>
  </div>

  <!-- Stats Cards -->
  <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <Users class="w-5 h-5 text-blue-400" />
      </div>
      <div class="text-2xl font-bold">{stats.total}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Total Subscribers</div>
    </div>
    
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <CheckCircle2 class="w-5 h-5 text-green-400" />
      </div>
      <div class="text-2xl font-bold">{stats.confirmed}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Confirmed</div>
    </div>
    
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <Clock class="w-5 h-5 text-yellow-400" />
      </div>
      <div class="text-2xl font-bold">{stats.pending}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Pending</div>
    </div>
    
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <Plus class="w-5 h-5 text-purple-400" />
      </div>
      <div class="text-2xl font-bold">{stats.newThisMonth}</div>
      <div class="text-xs text-[var(--text-tertiary)]">New This Month</div>
    </div>
    
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <TrendingUp class="w-5 h-5 text-emerald-400" />
      </div>
      <div class="text-2xl font-bold">{stats.growthRate}%</div>
      <div class="text-xs text-[var(--text-tertiary)]">Growth Rate</div>
    </div>
  </div>

  <!-- Tabs -->
  <div class="flex items-center gap-1 p-1 bg-[var(--bg-surface)] rounded-lg w-fit">
    {#each tabs as tab}
      <button
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors
          {activeTab === tab.id 
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm' 
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
        on:click={() => activeTab = tab.id}
      >
        <svelte:component this={tab.icon} class="w-4 h-4" />
        {tab.label}
      </button>
    {/each}
  </div>

  <!-- Tab Content -->
  {#if activeTab === 'subscribers'}
    <div class="glass-card">
      <!-- Filters -->
      <div class="p-4 border-b border-[var(--border-default)] flex items-center gap-4">
        <div class="relative flex-1 max-w-sm">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
          <input 
            type="text" 
            class="input pl-10 w-full" 
            placeholder="Search subscribers..."
            bind:value={searchQuery}
            on:input={() => fetchData()}
          />
        </div>
        <select class="input" bind:value={statusFilter} on:change={() => fetchData()}>
          <option value="">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <button class="btn-secondary">
          <Download class="w-4 h-4" />
          Export
        </button>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-[var(--border-default)]">
              <th class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]">Email</th>
              <th class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]">Name</th>
              <th class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]">Status</th>
              <th class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]">Source</th>
              <th class="text-left p-4 text-sm font-medium text-[var(--text-secondary)]">Subscribed</th>
              <th class="text-right p-4 text-sm font-medium text-[var(--text-secondary)]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {#each subscribers as sub}
              <tr class="border-b border-[var(--border-default)] hover:bg-[var(--bg-surface)]">
                <td class="p-4 text-sm">{sub.email}</td>
                <td class="p-4 text-sm text-[var(--text-secondary)]">{sub.name || '-'}</td>
                <td class="p-4">
                  <span class="flex items-center gap-1 text-sm {getStatusColor(sub.status)}">
                    <svelte:component this={getStatusIcon(sub.status)} class="w-4 h-4" />
                    {sub.status}
                  </span>
                </td>
                <td class="p-4 text-sm text-[var(--text-secondary)]">{sub.source || '-'}</td>
                <td class="p-4 text-sm text-[var(--text-secondary)]">
                  {new Date(sub.created_at).toLocaleDateString()}
                </td>
                <td class="p-4 text-right">
                  <button 
                    class="text-red-400 hover:text-red-300"
                    on:click={() => deleteSubscriber(sub.id)}
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            {:else}
              <tr>
                <td colspan="6" class="p-8 text-center text-[var(--text-tertiary)]">
                  No subscribers yet
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {:else if activeTab === 'campaigns'}
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Email Campaigns</h3>
      {#if campaigns.length > 0}
        <div class="space-y-4">
          {#each campaigns as campaign}
            <div class="p-4 border border-[var(--border-default)] rounded-lg">
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="font-medium">{campaign.name}</h4>
                  <p class="text-sm text-[var(--text-secondary)]">{campaign.subject}</p>
                </div>
                <span class="px-2 py-1 text-xs rounded-full 
                  {campaign.status === 'sent' ? 'bg-green-500/20 text-green-400' : 
                   campaign.status === 'draft' ? 'bg-gray-500/20 text-gray-400' : 
                   'bg-yellow-500/20 text-yellow-400'}">
                  {campaign.status}
                </span>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <p class="text-[var(--text-tertiary)] text-center py-8">
          No campaigns yet. Create your first email campaign!
        </p>
      {/if}
    </div>
  {:else if activeTab === 'embed'}
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Embed Subscription Form</h3>
      <p class="text-sm text-[var(--text-secondary)] mb-4">
        Add this code to your website to show a newsletter subscription form:
      </p>
      
      <div class="space-y-4">
        <div>
          <h4 class="text-sm font-medium mb-2">1. Add the script</h4>
          <div class="bg-[var(--bg-surface)] p-4 rounded-lg overflow-x-auto">
            <code class="text-sm text-green-400">
              &lt;script src="/api/newsletter/embed.js?site=YOUR_SITE_ID" defer&gt;&lt;/script&gt;
            </code>
          </div>
        </div>
        
        <div>
          <h4 class="text-sm font-medium mb-2">2. Add the form</h4>
          <div class="bg-[var(--bg-surface)] p-4 rounded-lg overflow-x-auto">
            <code class="text-sm text-green-400 whitespace-pre">
{`<form data-ziro-newsletter>
  <input type="email" placeholder="Enter your email" required />
  <button type="submit">Subscribe</button>
</form>`}
            </code>
          </div>
        </div>
        
        <div>
          <h4 class="text-sm font-medium mb-2">Preview</h4>
          <div class="p-6 bg-[var(--bg-surface)] rounded-lg">
            <form class="flex gap-2 max-w-md">
              <input type="email" placeholder="Enter your email" class="input flex-1" />
              <button type="button" class="btn-primary">Subscribe</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  {/if}
</div>

<!-- Import Modal -->
{#if showImportModal}
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="glass-card p-6 w-full max-w-lg mx-4">
      <h3 class="text-lg font-semibold mb-4">Import Subscribers</h3>
      <p class="text-sm text-[var(--text-secondary)] mb-4">
        Paste emails in CSV format (email,name per line):
      </p>
      <textarea 
        class="input w-full h-40 resize-none font-mono text-sm"
        placeholder="john@example.com,John Doe
jane@example.com,Jane Smith"
        bind:value={importData}
      ></textarea>
      <div class="flex justify-end gap-3 mt-4">
        <button class="btn-secondary" on:click={() => showImportModal = false}>
          Cancel
        </button>
        <button class="btn-primary" on:click={importSubscribers}>
          <Upload class="w-4 h-4" />
          Import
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
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
