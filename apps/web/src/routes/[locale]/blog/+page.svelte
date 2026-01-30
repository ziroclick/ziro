<script lang="ts">
  import { page } from "$app/stores";
  import { Search, ChevronLeft, ChevronRight, ArrowRight } from "lucide-svelte";

  $: locale = $page.params.locale || "en";

  // Get data from server
  export let data: {
    posts: Array<{
      id: string;
      title: string;
      excerpt: string;
      slug: string;
      createdAt: string;
      featuredImage?: string;
      author: { name: string; avatar?: string };
      categories: Array<{ name: string; slug: string }>;
      readTime: string;
    }>;
    meta: { total: number; page: number; perPage: number };
    error?: string;
  };

  $: posts = data.posts || [];
  $: error = data.error || "";

  let searchQuery = "";
  let selectedCategory = "all";

  const categories = [
    { name: "All", slug: "all" },
    { name: "Tutorial", slug: "tutorial" },
    { name: "Technology", slug: "technology" },
    { name: "SEO", slug: "seo" },
    { name: "i18n", slug: "i18n" },
    { name: "Migration", slug: "migration" },
  ];

  function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  $: filteredPosts = posts.filter((post) => {
    if (
      selectedCategory !== "all" &&
      !post.categories.some((c) => c.slug === selectedCategory)
    ) {
      return false;
    }
    if (
      searchQuery &&
      !post.title.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });
</script>

<svelte:head>
  <title>Blog | ZIRO</title>
  <meta
    name="description"
    content="Read the latest articles about web development, CMS, and modern web technologies."
  />
</svelte:head>

<div class="relative pt-32 pb-20 overflow-hidden">
  <!-- Background Elements -->
  <div
    class="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-blue-500/10 to-transparent -z-10"
  ></div>

  <div class="container mx-auto px-6">
    <!-- Header -->
    <div class="max-w-3xl mx-auto text-center mb-16">
      <h1 class="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
        Our Blog
      </h1>
      <p class="text-xl text-white/60">
        Insights, tutorials, and updates from the ZIRO team.
      </p>
    </div>

    <!-- Filters -->
    <div
      class="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 max-w-5xl mx-auto"
    >
      <!-- Category Filter -->
      <div
        class="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar"
      >
        {#each categories as category}
          <button
            class="px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all border
              {selectedCategory === category.slug
              ? 'bg-white text-black border-white'
              : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:border-white/20'}"
            on:click={() => (selectedCategory = category.slug)}
          >
            {category.name}
          </button>
        {/each}
      </div>

      <!-- Search -->
      <div class="relative w-full md:w-72">
        <Search
          class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40"
        />
        <input
          type="text"
          placeholder="Search articles..."
          class="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
          bind:value={searchQuery}
        />
      </div>
    </div>

    <!-- Posts Grid -->
    {#if error}
      <div
        class="flex flex-col items-center justify-center min-h-[400px] text-[var(--text-secondary)]"
      >
        <h2 class="text-xl font-bold text-[var(--text-primary)] mb-2">
          Something went wrong
        </h2>
        <p>{error}</p>
        <a
          href="/{locale}/blog"
          class="mt-4 px-6 py-2 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
        >
          Refresh
        </a>
      </div>
    {:else if filteredPosts.length > 0}
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {#each filteredPosts as post}
          <a
            href="/{locale}/blog/{post.slug}"
            class="group flex flex-col h-full bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/5"
          >
            {#if post.featuredImage}
              <div class="aspect-[16/10] overflow-hidden relative">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div
                  class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"
                ></div>

                <div class="absolute top-4 left-4 flex gap-2">
                  {#each post.categories as category}
                    <span
                      class="px-2.5 py-1 rounded-md bg-black/50 backdrop-blur-md text-xs font-medium text-white border border-white/10"
                    >
                      {category.name}
                    </span>
                  {/each}
                </div>
              </div>
            {/if}

            <div class="p-6 flex-1 flex flex-col">
              <div class="flex items-center gap-3 text-xs text-white/50 mb-3">
                <time datetime={post.createdAt}
                  >{formatDate(post.createdAt)}</time
                >
                <span class="w-1 h-1 rounded-full bg-white/30"></span>
                <span>{post.readTime}</span>
              </div>

              <h2
                class="text-xl font-bold mb-3 group-hover:text-blue-400 transition-colors line-clamp-2"
              >
                {post.title}
              </h2>

              <p
                class="text-white/60 text-sm line-clamp-3 mb-6 flex-1 leading-relaxed"
              >
                {post.excerpt}
              </p>

              <div
                class="flex items-center text-sm font-medium text-blue-400 group-hover:translate-x-1 transition-transform duration-300"
              >
                Read Article <ArrowRight class="w-4 h-4 ml-1" />
              </div>
            </div>
          </a>
        {/each}
      </div>

      <!-- Pagination -->
      <div class="mt-16 flex items-center justify-center gap-4">
        <button
          class="p-2 rounded-full border border-white/10 text-white/40 hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled
        >
          <ChevronLeft class="w-5 h-5" />
        </button>
        <span class="text-sm font-medium text-white/60">Page 1 of 1</span>
        <button
          class="p-2 rounded-full border border-white/10 text-white/40 hover:bg-white/5 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled
        >
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>
    {:else}
      <!-- Empty State -->
      <div class="text-center py-24 max-w-md mx-auto">
        <div
          class="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Search class="w-8 h-8 text-white/20" />
        </div>
        <h3 class="text-xl font-medium mb-2">No posts found</h3>
        <p class="text-white/50 mb-8">
          We couldn't find any articles matching your search. Try adjusting your
          filters.
        </p>
        <button
          class="px-6 py-2.5 rounded-full bg-white text-black font-medium hover:bg-white/90 transition-colors"
          on:click={() => {
            searchQuery = "";
            selectedCategory = "all";
          }}
        >
          Clear all filters
        </button>
      </div>
    {/if}
  </div>
</div>
