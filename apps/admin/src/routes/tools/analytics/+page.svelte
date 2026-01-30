<script lang="ts">
  import { onMount } from 'svelte';
  import { 
    BarChart3, 
    Users, 
    Eye, 
    MousePointerClick,
    TrendingUp,
    TrendingDown,
    Globe,
    Smartphone,
    Monitor,
    Tablet,
    ArrowUpRight,
    RefreshCw,
    Calendar,
    Target
  } from 'lucide-svelte';

  // State
  let loading = true;
  let period = '7d';
  let overview = {
    pageviews: { total: 0, change: 0 },
    visitors: { total: 0 },
    sessions: { total: 0 },
    bounceRate: { rate: '0' },
    conversions: { total: 0, value: 0 },
  };
  let chartData: Array<{ date: string; pageviews: number; visitors: number }> = [];
  let topPages: Array<{ path: string; pageviews: number; visitors: number }> = [];
  let sources: Array<{ source: string; pageviews: number; visitors: number }> = [];
  let countries: Array<{ country: string; pageviews: number; visitors: number }> = [];
  let devices: { devices: Array<{ device_type: string; count: number }>; browsers: Array<{ browser: string; count: number }> } = { devices: [], browsers: [] };
  let realtime = { activeUsers: 0, pageviews: [], activePages: [] };

  const periods = [
    { value: '24h', label: 'Last 24 hours' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
  ];

  async function fetchAnalytics() {
    loading = true;
    const siteId = 'default'; // TODO: Get from context
    
    try {
      const [overviewRes, chartRes, pagesRes, sourcesRes, countriesRes, devicesRes] = await Promise.all([
        fetch(`/api/analytics/dashboard/overview?siteId=${siteId}&period=${period}`),
        fetch(`/api/analytics/dashboard/chart?siteId=${siteId}&period=${period}`),
        fetch(`/api/analytics/dashboard/top-pages?siteId=${siteId}&period=${period}`),
        fetch(`/api/analytics/dashboard/sources?siteId=${siteId}&period=${period}`),
        fetch(`/api/analytics/dashboard/countries?siteId=${siteId}&period=${period}`),
        fetch(`/api/analytics/dashboard/devices?siteId=${siteId}&period=${period}`),
      ]);

      if (overviewRes.ok) {
        const data = await overviewRes.json();
        overview = data.data;
      }
      if (chartRes.ok) {
        const data = await chartRes.json();
        chartData = data.data;
      }
      if (pagesRes.ok) {
        const data = await pagesRes.json();
        topPages = data.data;
      }
      if (sourcesRes.ok) {
        const data = await sourcesRes.json();
        sources = data.data;
      }
      if (countriesRes.ok) {
        const data = await countriesRes.json();
        countries = data.data;
      }
      if (devicesRes.ok) {
        const data = await devicesRes.json();
        devices = data.data;
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    }
    loading = false;
  }

  async function fetchRealtime() {
    try {
      const res = await fetch('/api/analytics/dashboard/realtime?siteId=default');
      if (res.ok) {
        const data = await res.json();
        realtime = data.data;
      }
    } catch (error) {
      console.error('Realtime fetch error:', error);
    }
  }

  onMount(() => {
    fetchAnalytics();
    fetchRealtime();
    // Refresh realtime every 30 seconds
    const interval = setInterval(fetchRealtime, 30000);
    return () => clearInterval(interval);
  });

  $: if (period) fetchAnalytics();

  function formatNumber(num: number): string {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  function getDeviceIcon(type: string) {
    switch (type) {
      case 'mobile': return Smartphone;
      case 'tablet': return Tablet;
      default: return Monitor;
    }
  }

  // Simple chart rendering
  function getChartPath(): string {
    if (!chartData.length) return '';
    const max = Math.max(...chartData.map(d => d.pageviews), 1);
    const width = 100;
    const height = 40;
    const points = chartData.map((d, i) => {
      const x = (i / (chartData.length - 1)) * width;
      const y = height - (d.pageviews / max) * height;
      return `${x},${y}`;
    });
    return `M ${points.join(' L ')}`;
  }
</script>

<svelte:head>
  <title>Analytics | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Analytics</h1>
      <p class="text-[var(--text-secondary)] mt-1">Track your site performance</p>
    </div>
    <div class="flex items-center gap-3">
      <select 
        bind:value={period}
        class="input text-sm"
      >
        {#each periods as p}
          <option value={p.value}>{p.label}</option>
        {/each}
      </select>
      <button class="btn-secondary" on:click={fetchAnalytics}>
        <RefreshCw class="w-4 h-4" />
      </button>
    </div>
  </div>

  <!-- Realtime Banner -->
  <div class="glass-card p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
    <div class="flex items-center gap-4">
      <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
      <div>
        <span class="text-2xl font-bold text-green-400">{realtime.activeUsers}</span>
        <span class="text-[var(--text-secondary)] ml-2">users online now</span>
      </div>
    </div>
  </div>

  <!-- Overview Cards -->
  <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
    <!-- Pageviews -->
    <div class="glass-card p-4">
      <div class="flex items-center justify-between mb-2">
        <Eye class="w-5 h-5 text-blue-400" />
        {#if overview.pageviews.change > 0}
          <span class="text-xs text-green-400 flex items-center gap-1">
            <TrendingUp class="w-3 h-3" />
            +{overview.pageviews.change}%
          </span>
        {:else if overview.pageviews.change < 0}
          <span class="text-xs text-red-400 flex items-center gap-1">
            <TrendingDown class="w-3 h-3" />
            {overview.pageviews.change}%
          </span>
        {/if}
      </div>
      <div class="text-2xl font-bold">{formatNumber(overview.pageviews.total)}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Page Views</div>
    </div>

    <!-- Visitors -->
    <div class="glass-card p-4">
      <div class="flex items-center justify-between mb-2">
        <Users class="w-5 h-5 text-purple-400" />
      </div>
      <div class="text-2xl font-bold">{formatNumber(overview.visitors.total)}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Unique Visitors</div>
    </div>

    <!-- Sessions -->
    <div class="glass-card p-4">
      <div class="flex items-center justify-between mb-2">
        <MousePointerClick class="w-5 h-5 text-orange-400" />
      </div>
      <div class="text-2xl font-bold">{formatNumber(overview.sessions.total)}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Sessions</div>
    </div>

    <!-- Bounce Rate -->
    <div class="glass-card p-4">
      <div class="flex items-center justify-between mb-2">
        <ArrowUpRight class="w-5 h-5 text-red-400" />
      </div>
      <div class="text-2xl font-bold">{overview.bounceRate.rate}%</div>
      <div class="text-xs text-[var(--text-tertiary)]">Bounce Rate</div>
    </div>

    <!-- Conversions -->
    <div class="glass-card p-4">
      <div class="flex items-center justify-between mb-2">
        <Target class="w-5 h-5 text-green-400" />
      </div>
      <div class="text-2xl font-bold">{formatNumber(overview.conversions.total)}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Conversions</div>
    </div>
  </div>

  <!-- Chart -->
  <div class="glass-card p-6">
    <h3 class="font-semibold mb-4">Traffic Overview</h3>
    <div class="h-48 flex items-end gap-1">
      {#if chartData.length > 0}
        {#each chartData as point, i}
          {@const max = Math.max(...chartData.map(d => d.pageviews), 1)}
          {@const height = (point.pageviews / max) * 100}
          <div 
            class="flex-1 bg-blue-500/20 hover:bg-blue-500/40 transition-colors rounded-t cursor-pointer group relative"
            style="height: {height}%"
          >
            <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[var(--bg-elevated)] px-2 py-1 rounded text-xs whitespace-nowrap">
              {point.pageviews} views
              <br />
              {point.date}
            </div>
          </div>
        {/each}
      {:else}
        <div class="flex-1 flex items-center justify-center text-[var(--text-tertiary)]">
          No data available
        </div>
      {/if}
    </div>
  </div>

  <!-- Data Tables -->
  <div class="grid md:grid-cols-2 gap-6">
    <!-- Top Pages -->
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Top Pages</h3>
      <div class="space-y-3">
        {#each topPages.slice(0, 10) as page}
          <div class="flex items-center justify-between">
            <span class="text-sm truncate flex-1 mr-4">{page.path}</span>
            <span class="text-sm font-medium">{formatNumber(page.pageviews)}</span>
          </div>
        {:else}
          <p class="text-[var(--text-tertiary)] text-sm">No data yet</p>
        {/each}
      </div>
    </div>

    <!-- Traffic Sources -->
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Traffic Sources</h3>
      <div class="space-y-3">
        {#each sources as source}
          {@const total = sources.reduce((a, b) => a + b.pageviews, 0) || 1}
          {@const percent = Math.round((source.pageviews / total) * 100)}
          <div>
            <div class="flex items-center justify-between mb-1">
              <span class="text-sm">{source.source}</span>
              <span class="text-sm font-medium">{percent}%</span>
            </div>
            <div class="h-2 bg-[var(--bg-surface)] rounded-full overflow-hidden">
              <div 
                class="h-full bg-blue-500 rounded-full transition-all"
                style="width: {percent}%"
              ></div>
            </div>
          </div>
        {:else}
          <p class="text-[var(--text-tertiary)] text-sm">No data yet</p>
        {/each}
      </div>
    </div>

    <!-- Countries -->
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4 flex items-center gap-2">
        <Globe class="w-4 h-4" />
        Top Countries
      </h3>
      <div class="space-y-3">
        {#each countries.slice(0, 8) as country}
          <div class="flex items-center justify-between">
            <span class="text-sm">{country.country || 'Unknown'}</span>
            <span class="text-sm font-medium">{formatNumber(country.visitors)} visitors</span>
          </div>
        {:else}
          <p class="text-[var(--text-tertiary)] text-sm">No data yet</p>
        {/each}
      </div>
    </div>

    <!-- Devices -->
    <div class="glass-card p-6">
      <h3 class="font-semibold mb-4">Devices</h3>
      <div class="grid grid-cols-3 gap-4">
        {#each devices.devices as device}
          {@const total = devices.devices.reduce((a, b) => a + b.count, 0) || 1}
          {@const percent = Math.round((device.count / total) * 100)}
          <div class="text-center">
            <svelte:component this={getDeviceIcon(device.device_type)} class="w-8 h-8 mx-auto mb-2 text-[var(--text-secondary)]" />
            <div class="text-lg font-bold">{percent}%</div>
            <div class="text-xs text-[var(--text-tertiary)] capitalize">{device.device_type}</div>
          </div>
        {:else}
          <div class="col-span-3 text-center text-[var(--text-tertiary)] text-sm">No data yet</div>
        {/each}
      </div>
      
      <!-- Browsers -->
      <h4 class="font-medium mt-6 mb-3">Top Browsers</h4>
      <div class="space-y-2">
        {#each devices.browsers.slice(0, 5) as browser}
          <div class="flex items-center justify-between text-sm">
            <span>{browser.browser}</span>
            <span class="font-medium">{formatNumber(browser.count)}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <!-- Tracking Script -->
  <div class="glass-card p-6">
    <h3 class="font-semibold mb-4">Install Tracking Script</h3>
    <p class="text-sm text-[var(--text-secondary)] mb-4">
      Add this script to your website to start tracking analytics:
    </p>
    <div class="bg-[var(--bg-surface)] p-4 rounded-lg overflow-x-auto">
      <code class="text-sm text-green-400">
        &lt;script src="/api/analytics/script.js?site=YOUR_SITE_ID" defer&gt;&lt;/script&gt;
      </code>
    </div>
  </div>
</div>

<style>
  .animate-in {
    animation: fadeIn 0.3s ease-out;
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
