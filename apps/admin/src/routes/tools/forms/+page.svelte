<script lang="ts">
  import { onMount } from 'svelte';
  import { 
    Plus, 
    Search,
    Edit,
    Trash2,
    FileInput,
    Inbox,
    Loader2
  } from 'lucide-svelte';
  import { formsStore } from '$lib/stores';
  import type { Form } from '$lib/stores';
  
  let searchQuery = '';
  
  // Reactive: get forms from store
  $: forms = $formsStore.items;
  $: isLoading = $formsStore.isLoading;
  $: totalSubmissions = forms.reduce((acc, f) => acc + (f.submissions_count || 0), 0);
  $: activeCount = forms.filter(f => f.status === 'active').length;
  
  // Filter forms by search
  $: filteredForms = searchQuery 
    ? forms.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : forms;
  
  onMount(() => {
    formsStore.fetchForms();
  });
  
  async function handleDelete(form: Form) {
    if (confirm(`Delete form "${form.name}"?`)) {
      await formsStore.deleteForm(form.id);
    }
  }
  
  function formatDate(dateStr: string): string {
    if (!dateStr) return 'Never';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
</script>

<svelte:head>
  <title>Forms | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Forms</h1>
      <p class="text-[var(--text-secondary)] mt-1">Create and manage contact forms</p>
    </div>
    <a href="/tools/forms/new" class="btn-primary">
      <Plus class="w-4 h-4" />
      New Form
    </a>
  </div>
  
  <!-- Stats -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">{forms.length}</div>
      <div class="text-sm text-[var(--text-secondary)]">Total Forms</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">{activeCount}</div>
      <div class="text-sm text-[var(--text-secondary)]">Active</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">{totalSubmissions.toLocaleString()}</div>
      <div class="text-sm text-[var(--text-secondary)]">Total Submissions</div>
    </div>
    <div class="glass-card p-4">
      <div class="text-2xl font-bold">{forms.length > 0 ? '98%' : '-'}</div>
      <div class="text-sm text-[var(--text-secondary)]">Delivery Rate</div>
    </div>
  </div>
  
  <!-- Search -->
  <div class="glass-card p-4">
    <div class="relative max-w-md">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
      <input
        type="text"
        placeholder="Search forms..."
        class="input pl-9 w-full"
        bind:value={searchQuery}
      />
    </div>
  </div>
  
  <!-- Forms Grid -->
  {#if isLoading}
    <div class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-[var(--accent-primary)]" />
    </div>
  {:else if filteredForms.length === 0}
    <div class="glass-card p-12 text-center">
      <FileInput class="w-12 h-12 mx-auto mb-4 text-[var(--text-tertiary)]" />
      <h3 class="text-lg font-medium mb-2">No forms yet</h3>
      <p class="text-[var(--text-secondary)] mb-4">Create your first form to start collecting submissions.</p>
      <a href="/tools/forms/new" class="btn-primary inline-flex">
        <Plus class="w-4 h-4" />
        Create Form
      </a>
    </div>
  {:else}
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {#each filteredForms as form}
        <div class="glass-card p-5 hover:shadow-lg transition-shadow">
          <div class="flex items-start justify-between mb-4">
            <div class="w-10 h-10 rounded-lg bg-[var(--accent-primary)]/10 flex items-center justify-center">
              <FileInput class="w-5 h-5 text-[var(--accent-primary)]" />
            </div>
            <span class={form.status === 'active' ? 'badge-success' : 'badge-warning'}>
              {form.status}
            </span>
          </div>
          
          <h3 class="font-semibold text-lg mb-1">{form.name}</h3>
          <p class="text-sm text-[var(--text-secondary)]">{form.fields?.length || 0} fields</p>
          
          <div class="mt-4 pt-4 border-t border-[var(--border-default)] grid grid-cols-2 gap-4">
            <div>
              <div class="text-lg font-semibold">{(form.submissions_count || 0).toLocaleString()}</div>
              <div class="text-xs text-[var(--text-tertiary)]">Submissions</div>
            </div>
            <div>
              <div class="text-sm text-[var(--text-secondary)]">{formatDate(form.updated_at)}</div>
              <div class="text-xs text-[var(--text-tertiary)]">Last updated</div>
            </div>
          </div>
          
          <div class="mt-4 flex gap-2">
            <a href={`/tools/forms/${form.id}`} class="btn-secondary flex-1 text-sm py-1.5">
              <Edit class="w-4 h-4" />
              Edit
            </a>
            <a href={`/tools/forms/${form.id}/submissions`} class="btn-secondary flex-1 text-sm py-1.5">
              <Inbox class="w-4 h-4" />
              Entries
            </a>
            <button on:click={() => handleDelete(form)} class="btn-secondary text-sm py-1.5 px-2 text-red-500 hover:bg-red-500/10">
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      {/each}
      
      <!-- Add New Card -->
      <a href="/tools/forms/new" class="glass-card p-5 border-2 border-dashed border-[var(--border-default)] hover:border-[var(--accent-primary)] transition-colors flex flex-col items-center justify-center min-h-[200px] text-[var(--text-secondary)] hover:text-[var(--accent-primary)]">
        <Plus class="w-8 h-8 mb-2" />
        <span class="font-medium">Create New Form</span>
      </a>
    </div>
  {/if}
</div>

