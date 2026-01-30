<script lang="ts">
  import { Clock, MoreHorizontal, ArrowUpRight } from "lucide-svelte";

  type PostStatus = "published" | "draft" | "scheduled";

  const posts: Array<{
    id: string;
    title: string;
    status: PostStatus;
    author: string;
    date: string;
    views: number;
  }> = [
    {
      id: "1",
      title: "Getting Started with ZIRO CMS",
      status: "published",
      author: "Admin",
      date: "2 hours ago",
      views: 234,
    },
    {
      id: "2",
      title: "Migrating from WordPress",
      status: "draft",
      author: "Admin",
      date: "5 hours ago",
      views: 0,
    },
    {
      id: "3",
      title: "Understanding the GLASS Design System",
      status: "published",
      author: "Admin",
      date: "1 day ago",
      views: 567,
    },
    {
      id: "4",
      title: "Multi-language Content Management",
      status: "scheduled",
      author: "Admin",
      date: "Tomorrow, 9:00 AM",
      views: 0,
    },
    {
      id: "5",
      title: "Advanced SEO Techniques",
      status: "published",
      author: "Admin",
      date: "3 days ago",
      views: 1203,
    },
  ];

  const statusStyles: Record<PostStatus, string> = {
    published: "badge-success",
    draft: "badge-warning",
    scheduled: "badge-info",
  };
</script>

<div class="glass-card">
  <div
    class="flex items-center justify-between p-5 border-b border-[var(--border-default)]"
  >
    <h2 class="font-semibold">Recent Posts</h2>
    <a
      href="/posts"
      class="text-sm text-[var(--accent-primary)] hover:underline flex items-center gap-1"
    >
      View all
      <ArrowUpRight class="w-3 h-3" />
    </a>
  </div>

  <div class="divide-y divide-[var(--border-default)]">
    {#each posts as post}
      <a
        href={`/posts/${post.id}`}
        class="flex items-center justify-between p-4 hover:bg-[var(--bg-surface)] transition-colors"
      >
        <div class="flex-1 min-w-0">
          <div class="font-medium truncate">{post.title}</div>
          <div
            class="flex items-center gap-3 mt-1 text-sm text-[var(--text-secondary)]"
          >
            <span>{post.author}</span>
            <span class="flex items-center gap-1">
              <Clock class="w-3 h-3" />
              {post.date}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-4 ml-4">
          <span class={statusStyles[post.status]}>
            {post.status}
          </span>

          {#if post.views > 0}
            <span class="text-sm text-[var(--text-secondary)] w-16 text-right">
              {post.views.toLocaleString()} views
            </span>
          {/if}

          <button class="btn-icon btn-ghost p-1">
            <MoreHorizontal class="w-4 h-4" />
          </button>
        </div>
      </a>
    {/each}
  </div>
</div>
