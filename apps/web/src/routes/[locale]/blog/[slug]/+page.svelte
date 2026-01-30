<script lang="ts">
  import { page } from "$app/stores";
  import {
    ArrowLeft,
    Calendar,
    User,
    Share2,
    Twitter,
    Facebook,
    Linkedin,
    Link2,
  } from "lucide-svelte";

  // Get data from server
  export let data: {
    post: {
      id: string;
      title: string;
      slug: string;
      content: string;
      excerpt: string;
      featuredImage?: string;
      createdAt: string;
      readTime?: string;
      author: {
        name: string;
        avatar?: string;
        bio?: string;
      };
      categories: Array<{ name: string; slug: string }>;
      tags: string[];
    };
    meta: {
      title: string;
      description: string;
      image?: string;
    };
  };

  $: post = data.post;
  $: locale = $page.params.locale || "en";

  function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function shareOnTwitter() {
    if (!post) return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(post.title);
    window.open(
      `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      "_blank",
    );
  }

  function shareOnFacebook() {
    const url = encodeURIComponent(window.location.href);
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      "_blank",
    );
  }

  function shareOnLinkedIn() {
    const url = encodeURIComponent(window.location.href);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      "_blank",
    );
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
  }
</script>

<svelte:head>
  {#if post}
    <title>{post.title} | ZIRO Blog</title>
    <meta name="description" content={post.excerpt} />
    <meta property="og:title" content={post.title} />
    <meta property="og:description" content={post.excerpt} />
    {#if post.featuredImage}
      <meta property="og:image" content={post.featuredImage} />
      <meta name="twitter:image" content={post.featuredImage} />
    {/if}
    <meta property="og:type" content="article" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={post.title} />
    <meta name="twitter:description" content={post.excerpt} />
  {:else}
    <title>Blog | ZIRO</title>
  {/if}
</svelte:head>

<div class="min-h-screen mb-20">
  {#if post}
    <article class="pb-24">
      <!-- Hero Section -->
      <div class="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
        {#if post.featuredImage}
          <img
            src={post.featuredImage}
            alt={post.title}
            class="absolute inset-0 w-full h-full object-cover"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-[var(--liquid-bg)] via-black/50 to-transparent"
          ></div>
        {:else}
          <div
            class="absolute inset-0 bg-gradient-to-br from-blue-900 to-indigo-900"
          ></div>
          <div
            class="absolute inset-0 bg-gradient-to-t from-[var(--liquid-bg)] via-transparent to-transparent"
          ></div>
        {/if}

        <div class="absolute inset-0 flex items-end pb-12 sm:pb-20">
          <div class="container mx-auto px-6 max-w-4xl">
            <!-- Breadcrumb -->
            <nav
              class="flex items-center gap-2 text-sm text-white/60 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700"
            >
              <a
                href="/blog"
                class="hover:text-white transition-colors flex items-center gap-1"
              >
                <ArrowLeft class="w-4 h-4" />
                Back to Blog
              </a>
            </nav>

            <!-- Categories -->
            {#if post.categories && post.categories.length > 0}
              <div
                class="flex items-center gap-2 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100"
              >
                {#each post.categories as category}
                  <a
                    href="/blog?category={category.slug}"
                    class="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-sm font-medium text-white border border-white/10 hover:bg-white/20 transition-colors"
                  >
                    {category.name}
                  </a>
                {/each}
              </div>
            {/if}

            <h1
              class="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-8 text-balance animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200"
            >
              {post.title}
            </h1>

            <div
              class="flex flex-wrap items-center gap-6 text-white/80 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300"
            >
              {#if post.author}
                <div class="flex items-center gap-3">
                  {#if post.author.avatar}
                    <img
                      src={post.author.avatar}
                      alt={post.author.name}
                      class="w-10 h-10 rounded-full border border-white/20"
                    />
                  {:else}
                    <div
                      class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg border border-white/20"
                    >
                      {post.author.name.charAt(0)}
                    </div>
                  {/if}
                  <div>
                    <div class="font-medium text-white">{post.author.name}</div>
                    <div class="text-xs text-white/60">Author</div>
                  </div>
                </div>
              {/if}

              <div class="h-8 w-px bg-white/20 hidden sm:block"></div>

              <div class="flex flex-col">
                <span class="text-xs text-white/60">Published</span>
                <span class="font-medium">{formatDate(post.createdAt)}</span>
              </div>

              {#if post.readTime}
                <div class="h-8 w-px bg-white/20 hidden sm:block"></div>

                <div class="flex flex-col">
                  <span class="text-xs text-white/60">Read Time</span>
                  <span class="font-medium">{post.readTime}</span>
                </div>
              {/if}
            </div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="container mx-auto px-6 max-w-4xl relative z-10">
        <div class="grid lg:grid-cols-[1fr_auto] gap-12">
          <!-- Main Content -->
          <div
            class="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-headings:text-[var(--liquid-text)] prose-p:text-[var(--liquid-text-secondary)] prose-a:text-blue-400 prose-img:rounded-2xl"
          >
            {@html post.content}
          </div>

          <!-- Sidebar / Share -->
          <div
            class="lg:w-16 flex lg:flex-col items-center gap-4 lg:sticky lg:top-32 h-fit"
          >
            <span
              class="text-xs font-medium uppercase tracking-wider text-[var(--liquid-text-secondary)] hidden lg:block rotate-90 whitespace-nowrap mb-4"
              >Share</span
            >

            <button
              class="p-3 rounded-full bg-[var(--liquid-surface)] border border-[var(--liquid-border)] text-[var(--liquid-text-secondary)] hover:text-[#1DA1F2] hover:border-[#1DA1F2] transition-colors shadow-sm"
              on:click={shareOnTwitter}
              title="Share on Twitter"
            >
              <Twitter class="w-5 h-5" />
            </button>
            <button
              class="p-3 rounded-full bg-[var(--liquid-surface)] border border-[var(--liquid-border)] text-[var(--liquid-text-secondary)] hover:text-[#4267B2] hover:border-[#4267B2] transition-colors shadow-sm"
              on:click={shareOnFacebook}
              title="Share on Facebook"
            >
              <Facebook class="w-5 h-5" />
            </button>
            <button
              class="p-3 rounded-full bg-[var(--liquid-surface)] border border-[var(--liquid-border)] text-[var(--liquid-text-secondary)] hover:text-[#0077b5] hover:border-[#0077b5] transition-colors shadow-sm"
              on:click={shareOnLinkedIn}
              title="Share on LinkedIn"
            >
              <Linkedin class="w-5 h-5" />
            </button>
            <div
              class="w-8 h-px bg-[var(--liquid-border)] hidden lg:block my-2"
            ></div>
            <button
              class="p-3 rounded-full bg-[var(--liquid-surface)] border border-[var(--liquid-border)] text-[var(--liquid-text-secondary)] hover:text-[var(--liquid-text)] hover:border-[var(--liquid-text)] transition-colors shadow-sm"
              on:click={copyLink}
              title="Copy Link"
            >
              <Link2 class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Tags -->
        {#if post.tags && post.tags.length > 0}
          <div class="mt-16 pt-8 border-t border-[var(--liquid-border)]">
            <div class="flex flex-wrap items-center gap-3">
              <span
                class="text-sm font-medium text-[var(--liquid-text-secondary)]"
                >Tags:</span
              >
              {#each post.tags as tag}
                <a
                  href="/blog?tag={tag}"
                  class="px-3 py-1.5 rounded-lg bg-[var(--liquid-surface)] border border-[var(--liquid-border)] text-sm text-[var(--liquid-text-secondary)] hover:text-[var(--liquid-text)] hover:border-[var(--liquid-text)] transition-colors shadow-sm"
                >
                  #{tag}
                </a>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </article>
  {/if}
</div>
