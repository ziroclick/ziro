<script lang="ts">
  import { page } from "$app/stores";
  import { Search, FileText, Calendar, Tag, ArrowRight } from "lucide-svelte";
  import { PUBLIC_API_URL } from "$env/static/public";

  let query = $page.url.searchParams.get("q") || "";
  let isSearching = false;

  interface SearchResult {
    type: "post" | "page";
    title: string;
    excerpt: string;
    slug: string;
    publishedAt: string;
    featuredImage?: string;
    score?: number;
  }

  let results: SearchResult[] = [];
  let searchError = "";

  // Real API search
  async function performSearch(q: string) {
    if (q.length < 2) {
      results = [];
      return;
    }

    isSearching = true;
    searchError = "";

    try {
      const apiUrl = PUBLIC_API_URL || "";
      const response = await fetch(
        `${apiUrl}/api/search?q=${encodeURIComponent(q)}&limit=20`,
      );
      const data = await response.json();

      if (data.success) {
        results = data.data.map((item: any) => ({
          type: item.type || "post",
          title: item.title,
          excerpt: item.excerpt || "",
          slug: item.slug,
          publishedAt: item.publishedAt || "",
          featuredImage: item.featuredImage,
          score: item.score,
        }));
      } else {
        searchError = data.error?.message || "Search failed";
        results = [];
      }
    } catch (err) {
      searchError = "Failed to connect to search service";
      results = [];
    } finally {
      isSearching = false;
    }
  }

  // Debounced search
  let searchTimeout: ReturnType<typeof setTimeout>;
  $: {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => performSearch(query), 300);
  }

  function handleSearch(e: Event) {
    e.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.set("q", query);
    window.history.pushState({}, "", url);
    performSearch(query);
  }
</script>

<svelte:head>
  <title>{query ? `Search: ${query}` : "Search"} | ZIRO</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 py-12">
  <!-- Search Header -->
  <div class="text-center mb-12">
    <h1 class="text-4xl font-bold mb-4">Search</h1>
    <p class="text-gray-600 dark:text-gray-400">Find posts, pages, and more</p>
  </div>

  <!-- Search Form -->
  <form on:submit={handleSearch} class="mb-12">
    <div class="relative">
      <Search
        class="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400"
      />
      <input
        type="search"
        placeholder="Type to search..."
        class="w-full pl-16 pr-6 py-5 text-lg rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow shadow-sm hover:shadow-md"
        bind:value={query}
      />
      {#if isSearching}
        <div class="absolute right-6 top-1/2 -translate-y-1/2">
          <div
            class="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"
          ></div>
        </div>
      {/if}
    </div>
  </form>

  <!-- Results -->
  {#if query.length >= 2}
    <div class="space-y-6">
      <!-- Results Count -->
      <div class="flex items-center justify-between">
        <p class="text-gray-600 dark:text-gray-400">
          {#if results.length > 0}
            Found <strong>{results.length}</strong> results for "<strong
              >{query}</strong
            >"
          {:else if !isSearching}
            No results found for "<strong>{query}</strong>"
          {/if}
        </p>
      </div>

      <!-- Results List -->
      {#each results as result}
        <a
          href={result.type === "post"
            ? `/blog/${result.slug}`
            : `/${result.slug}`}
          class="block p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all group"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="flex-1 min-w-0">
              <!-- Type Badge -->
              <div class="flex items-center gap-2 mb-2">
                <span
                  class="px-2 py-1 text-xs font-medium rounded-full
                  {result.type === 'post'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'}"
                >
                  <FileText class="w-3 h-3 inline mr-1" />
                  {result.type === "post" ? "Post" : "Page"}
                </span>
                <span class="text-sm text-gray-500 flex items-center gap-1">
                  <Calendar class="w-3 h-3" />
                  {result.publishedAt
                    ? new Date(result.publishedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Recently"}
                </span>
              </div>

              <!-- Title -->
              <h2
                class="text-xl font-semibold mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
              >
                {result.title}
              </h2>

              <!-- Excerpt -->
              <p class="text-gray-600 dark:text-gray-400 line-clamp-2">
                {result.excerpt}
              </p>

              <!-- Score indicator if available -->
              {#if result.score}
                <div class="mt-3">
                  <span class="text-xs text-gray-400"
                    >Relevance: {Math.round(result.score * 100)}%</span
                  >
                </div>
              {/if}
            </div>

            <ArrowRight
              class="w-5 h-5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all flex-shrink-0"
            />
          </div>
        </a>
      {/each}

      <!-- No Results -->
      {#if results.length === 0 && !isSearching}
        <div class="text-center py-12">
          <Search
            class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4"
          />
          <h2 class="text-xl font-semibold mb-2">No results found</h2>
          <p class="text-gray-600 dark:text-gray-400 mb-6">
            Try different keywords or check your spelling
          </p>
          <div class="flex flex-wrap justify-center gap-2">
            <span class="text-sm text-gray-500">Popular searches:</span>
            {#each ["Tutorial", "Getting Started", "Performance"] as suggestion}
              <button
                class="text-sm text-blue-600 hover:underline"
                on:click={() => (query = suggestion)}
              >
                {suggestion}
              </button>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {:else}
    <!-- Search Suggestions -->
    <div class="text-center py-12">
      <p class="text-gray-500 mb-6">Start typing to search...</p>
      <div class="flex flex-wrap justify-center gap-3">
        {#each ["ZIRO", "Tutorial", "WordPress", "Performance", "Getting Started"] as suggestion}
          <button
            class="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            on:click={() => (query = suggestion)}
          >
            {suggestion}
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>
