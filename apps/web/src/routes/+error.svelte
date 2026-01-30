<script lang="ts">
  import { page } from '$app/stores';
  import { Home, ArrowLeft, Search } from 'lucide-svelte';
</script>

<svelte:head>
  <title>{$page.status} | ZIRO</title>
</svelte:head>

<div class="min-h-[60vh] flex items-center justify-center px-4">
  <div class="text-center max-w-lg">
    <!-- Error Code -->
    <div class="text-8xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent mb-4">
      {$page.status}
    </div>

    <!-- Error Message -->
    <h1 class="text-2xl font-semibold mb-2">
      {#if $page.status === 404}
        Page not found
      {:else if $page.status === 500}
        Server error
      {:else}
        Something went wrong
      {/if}
    </h1>

    <p class="text-gray-600 dark:text-gray-400 mb-8">
      {#if $page.status === 404}
        The page you're looking for doesn't exist or has been moved.
      {:else}
        {$page.error?.message || 'An unexpected error occurred. Please try again.'}
      {/if}
    </p>

    <!-- Actions -->
    <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
      <a 
        href="/" 
        class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
      >
        <Home class="w-4 h-4" />
        Go Home
      </a>
      <button 
        on:click={() => history.back()}
        class="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <ArrowLeft class="w-4 h-4" />
        Go Back
      </button>
    </div>

    <!-- Search suggestion for 404 -->
    {#if $page.status === 404}
      <div class="mt-12 p-6 bg-gray-100 dark:bg-gray-800 rounded-2xl">
        <h2 class="font-medium mb-3">Looking for something?</h2>
        <div class="relative">
          <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="search"
            placeholder="Search our site..."
            class="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    {/if}

    <!-- Decorative elements -->
    <div class="mt-16 flex justify-center gap-2 opacity-30">
      {#each Array(5) as _, i}
        <div 
          class="w-2 h-2 rounded-full bg-current"
          style="animation: bounce 1s infinite; animation-delay: {i * 0.1}s"
        ></div>
      {/each}
    </div>
  </div>
</div>

<style>
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
</style>
