<script lang="ts">
  import { onMount } from 'svelte';
  import { 
    Globe2, 
    Check, 
    X, 
    Loader2, 
    RefreshCw,
    Sparkles
  } from 'lucide-svelte';
  import { api } from '$lib/api/client';
  import { toastStore } from '$lib/stores/toast';
  
  interface Language {
    code: string;
    name: string;
    nativeName: string;
    flag: string;
    direction?: 'ltr' | 'rtl';
  }
  
  interface EnabledLocale {
    code: string;
    name: string;
    native_name: string;
    flag: string;
    is_default: number;
    is_enabled: number;
  }
  
  interface QueueStatus {
    target_locale: string;
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
  }
  
  let availableLanguages: Language[] = [];
  let enabledLocales: EnabledLocale[] = [];
  let queueStatus: QueueStatus[] = [];
  let isLoading = true;
  let isProcessing = false;
  let togglingCode: string | null = null;
  
  $: enabledCodes = enabledLocales.filter(l => l.is_enabled).map(l => l.code);
  $: totalPending = queueStatus.reduce((sum, q) => sum + (q.pending || 0), 0);

  onMount(async () => {
    await Promise.all([loadLanguages(), loadEnabled(), loadQueue()]);
    isLoading = false;
  });
  
  async function loadLanguages() {
    try {
      const res = await api.get<{ success: boolean; data: Language[] }>('/translate/languages');
      if (res.success) availableLanguages = res.data;
    } catch (e) {
      console.error('Failed to load languages', e);
    }
  }
  
  async function loadEnabled() {
    try {
      const res = await api.get<{ success: boolean; data: EnabledLocale[] }>('/translate/enabled');
      if (res.success) enabledLocales = res.data;
    } catch (e) {
      console.error('Failed to load enabled locales', e);
    }
  }
  
  async function loadQueue() {
    try {
      const res = await api.get<{ success: boolean; data: QueueStatus[] }>('/translate/queue');
      if (res.success) queueStatus = res.data;
    } catch (e) {
      console.error('Failed to load queue', e);
    }
  }
  
  async function toggleLanguage(lang: Language) {
    const isEnabled = enabledCodes.includes(lang.code);
    togglingCode = lang.code;
    
    try {
      if (isEnabled) {
        // Disable
        const res = await api.post<{ success: boolean }>(`/translate/disable/${lang.code}`, {});
        if (res.success) {
          enabledLocales = enabledLocales.map(l => 
            l.code === lang.code ? { ...l, is_enabled: 0 } : l
          );
          toastStore.info('Language disabled', `${lang.name} translations will be hidden`);
        }
      } else {
        // Enable and queue translations
        const res = await api.post<{ success: boolean; data: { queuedTranslations: number } }>(
          `/translate/enable/${lang.code}`, 
          { name: lang.name, nativeName: lang.nativeName, flag: lang.flag }
        );
        if (res.success) {
          const newLocale: EnabledLocale = {
            code: lang.code,
            name: lang.name,
            native_name: lang.nativeName,
            flag: lang.flag,
            is_default: 0,
            is_enabled: 1
          };
          enabledLocales = [...enabledLocales.filter(l => l.code !== lang.code), newLocale];
          toastStore.success(
            'Language enabled!', 
            `${res.data.queuedTranslations} items queued for auto-translation`
          );
          await loadQueue();
        }
      }
    } catch (e) {
      toastStore.error('Failed to toggle language', String(e));
    } finally {
      togglingCode = null;
    }
  }
  
  async function processTranslations() {
    isProcessing = true;
    try {
      const res = await api.post<{ success: boolean; data: { processed: number; failed: number } }>(
        '/translate/process', 
        { limit: 20 }
      );
      if (res.success) {
        toastStore.success(
          'Translations processed!',
          `${res.data.processed} translated, ${res.data.failed} failed`
        );
        await loadQueue();
      }
    } catch (e) {
      toastStore.error('Translation processing failed', String(e));
    } finally {
      isProcessing = false;
    }
  }
  
  function getQueueForLocale(code: string): QueueStatus | undefined {
    return queueStatus.find(q => q.target_locale === code);
  }
  
  function getProgress(code: string): number {
    const q = getQueueForLocale(code);
    if (!q || q.total === 0) return 100;
    return Math.round((q.completed / q.total) * 100);
  }
</script>

<svelte:head>
  <title>Languages | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-4xl">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold flex items-center gap-2">
        <Globe2 class="w-6 h-6" />
        Languages
      </h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Enable languages and content will be auto-translated with AI
      </p>
    </div>
    
    {#if totalPending > 0}
      <button 
        on:click={processTranslations}
        disabled={isProcessing}
        class="btn-primary"
      >
        {#if isProcessing}
          <Loader2 class="w-4 h-4 animate-spin" />
          Translating...
        {:else}
          <Sparkles class="w-4 h-4" />
          Translate {totalPending} Pending
        {/if}
      </button>
    {/if}
  </div>
  
  <!-- Info Banner -->
  <div class="glass-card p-4 border-l-4 border-[var(--accent-primary)] bg-[var(--accent-primary)]/5">
    <div class="flex items-start gap-3">
      <Sparkles class="w-5 h-5 text-[var(--accent-primary)] mt-0.5" />
      <div>
        <h3 class="font-medium">Zero-Friction Translation</h3>
        <p class="text-sm text-[var(--text-secondary)] mt-1">
          Just toggle a language and we'll automatically translate all your content using Cloudflare AI.
          No manual work required.
        </p>
      </div>
    </div>
  </div>
  
  <!-- Languages Grid -->
  {#if isLoading}
    <div class="flex items-center justify-center py-12">
      <Loader2 class="w-8 h-8 animate-spin text-[var(--accent-primary)]" />
    </div>
  {:else}
    <div class="grid gap-3">
      {#each availableLanguages as lang}
        {@const isEnabled = enabledCodes.includes(lang.code)}
        {@const isDefault = enabledLocales.find(l => l.code === lang.code)?.is_default === 1}
        {@const queue = getQueueForLocale(lang.code)}
        {@const progress = getProgress(lang.code)}
        
        <div class="glass-card p-4 flex items-center justify-between gap-4 {isEnabled ? 'ring-1 ring-[var(--accent-primary)]/30' : ''}">
          <div class="flex items-center gap-4 flex-1">
            <!-- Flag -->
            <span class="text-3xl">{lang.flag}</span>
            
            <!-- Info -->
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="font-medium">{lang.name}</span>
                <span class="text-sm text-[var(--text-tertiary)]">{lang.nativeName}</span>
                {#if isDefault}
                  <span class="badge-primary text-xs">Default</span>
                {/if}
              </div>
              
              <!-- Progress bar for enabled languages with pending translations -->
              {#if isEnabled && queue && queue.pending > 0}
                <div class="mt-2">
                  <div class="flex items-center justify-between text-xs text-[var(--text-tertiary)] mb-1">
                    <span>Translating...</span>
                    <span>{queue.completed}/{queue.total}</span>
                  </div>
                  <div class="w-full bg-[var(--bg-surface)] rounded-full h-1.5 overflow-hidden">
                    <div 
                      class="bg-[var(--accent-primary)] h-full transition-all duration-500"
                      style="width: {progress}%"
                    ></div>
                  </div>
                </div>
              {:else if isEnabled && queue && queue.completed > 0}
                <p class="text-xs text-green-500 mt-1 flex items-center gap-1">
                  <Check class="w-3 h-3" />
                  {queue.completed} items translated
                </p>
              {/if}
            </div>
          </div>
          
          <!-- Toggle -->
          <button
            on:click={() => toggleLanguage(lang)}
            disabled={isDefault || togglingCode === lang.code}
            class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 {isEnabled ? 'bg-[var(--accent-primary)]' : 'bg-gray-500/30'} {isDefault ? 'opacity-50 cursor-not-allowed' : ''}"
          >
            {#if togglingCode === lang.code}
              <span class="absolute inset-0 flex items-center justify-center">
                <Loader2 class="w-4 h-4 animate-spin text-white" />
              </span>
            {:else}
              <span 
                class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {isEnabled ? 'translate-x-5' : 'translate-x-0'}"
              ></span>
            {/if}
          </button>
        </div>
      {/each}
    </div>
  {/if}
  
  <!-- Refresh -->
  <div class="flex justify-center">
    <button on:click={() => { loadEnabled(); loadQueue(); }} class="btn-secondary text-sm">
      <RefreshCw class="w-4 h-4" />
      Refresh Status
    </button>
  </div>
</div>
