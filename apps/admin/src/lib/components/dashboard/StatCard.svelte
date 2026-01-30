<script lang="ts">
  import { TrendingUp, TrendingDown } from 'lucide-svelte';
  import type { ComponentType } from 'svelte';
  
  export let label: string;
  export let value: string;
  export let icon: ComponentType;
  export let trend: string;
  export let trendUp: boolean | null;
  export let color: 'blue' | 'green' | 'purple' | 'orange' = 'blue';
  
  const colorClasses = {
    blue: 'from-blue-500/20 to-blue-600/10 text-blue-500',
    green: 'from-green-500/20 to-green-600/10 text-green-500',
    purple: 'from-purple-500/20 to-purple-600/10 text-purple-500',
    orange: 'from-orange-500/20 to-orange-600/10 text-orange-500',
  };
</script>

<div class="glass-card p-5 hover:shadow-lg transition-shadow">
  <div class="flex items-start justify-between">
    <div class="p-2 rounded-xl bg-gradient-to-br {colorClasses[color]}">
      <svelte:component this={icon} class="w-5 h-5" />
    </div>
    
    {#if trendUp !== null}
      <div class="flex items-center gap-1 text-sm {trendUp ? 'text-[var(--success)]' : 'text-[var(--error)]'}">
        {#if trendUp}
          <TrendingUp class="w-4 h-4" />
        {:else}
          <TrendingDown class="w-4 h-4" />
        {/if}
        {trend}
      </div>
    {:else}
      <div class="text-sm text-[var(--text-secondary)]">
        {trend} of 10GB
      </div>
    {/if}
  </div>
  
  <div class="mt-4">
    <div class="text-3xl font-semibold">{value}</div>
    <div class="text-sm text-[var(--text-secondary)] mt-1">{label}</div>
  </div>
</div>
