<script lang="ts">
  import { onMount } from "svelte";
  import {
    Calendar as CalendarIcon,
    Plus,
    ChevronLeft,
    ChevronRight,
    Twitter,
    Linkedin,
    Instagram,
    Globe,
    Clock,
    MoreVertical,
    Trash2,
    Edit2,
    CheckCircle2,
    XCircle,
    Loader2,
  } from "lucide-svelte";

  // State
  let currentDate = new Date();
  let view: "month" | "week" = "month";
  let loading = true;
  let scheduledPosts: Array<{
    id: string;
    content: string;
    platforms: string[];
    scheduled_at: string;
    status: string;
  }> = [];
  let showNewPostModal = false;
  let newPost = {
    content: "",
    platforms: [] as string[],
    scheduledAt: "",
    scheduledTime: "",
  };
  let stats = {
    scheduled: 0,
    published: 0,
    failed: 0,
  };

  const platforms = [
    { id: "twitter", name: "Twitter/X", icon: Twitter, color: "#000" },
    { id: "linkedin", name: "LinkedIn", icon: Linkedin, color: "#0A66C2" },
    { id: "instagram", name: "Instagram", icon: Instagram, color: "#E4405F" },
    { id: "bluesky", name: "Bluesky", icon: Globe, color: "#0085FF" },
  ];

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  async function fetchScheduledPosts() {
    loading = true;
    const siteId = "default";
    const start = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1,
    ).toISOString();
    const end = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0,
    ).toISOString();

    try {
      const [postsRes, statsRes] = await Promise.all([
        fetch(
          `/api/calendar/scheduled?siteId=${siteId}&start=${start}&end=${end}`,
        ),
        fetch(`/api/calendar/stats?siteId=${siteId}`),
      ]);

      if (postsRes.ok) {
        const data = await postsRes.json();
        scheduledPosts = data.data;
      }
      if (statsRes.ok) {
        const data = await statsRes.json();
        stats = data.data;
      }
    } catch (error) {
      console.error("Failed to fetch calendar data:", error);
    }
    loading = false;
  }

  async function createScheduledPost() {
    if (!newPost.content || !newPost.platforms.length || !newPost.scheduledAt)
      return;

    const scheduledAt = new Date(
      `${newPost.scheduledAt}T${newPost.scheduledTime || "09:00"}`,
    ).toISOString();

    try {
      await fetch("/api/calendar/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: "default",
          platforms: newPost.platforms,
          content: newPost.content,
          scheduledAt,
        }),
      });
      showNewPostModal = false;
      newPost = {
        content: "",
        platforms: [],
        scheduledAt: "",
        scheduledTime: "",
      };
      fetchScheduledPosts();
    } catch (error) {
      console.error("Failed to schedule post:", error);
    }
  }

  async function deletePost(id: string) {
    if (!confirm("Cancel this scheduled post?")) return;

    try {
      await fetch(`/api/calendar/scheduled/${id}`, { method: "DELETE" });
      scheduledPosts = scheduledPosts.filter((p) => p.id !== id);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  function getDaysInMonth() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    // Previous month padding
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: null, date: null });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        day: i,
        date: new Date(year, month, i),
        isToday:
          new Date().toDateString() === new Date(year, month, i).toDateString(),
      });
    }

    return days;
  }

  function getPostsForDay(date: Date | null) {
    if (!date) return [];
    const dateStr = date.toISOString().split("T")[0];
    return scheduledPosts.filter((p) => p.scheduled_at.startsWith(dateStr));
  }

  function prevMonth() {
    currentDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 1,
      1,
    );
    fetchScheduledPosts();
  }

  function nextMonth() {
    currentDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      1,
    );
    fetchScheduledPosts();
  }

  function togglePlatform(platformId: string) {
    if (newPost.platforms.includes(platformId)) {
      newPost.platforms = newPost.platforms.filter((p) => p !== platformId);
    } else {
      newPost.platforms = [...newPost.platforms, platformId];
    }
  }

  function getPlatformIcon(platformId: string) {
    return platforms.find((p) => p.id === platformId)?.icon || Globe;
  }

  function getStatusColor(status: string) {
    switch (status) {
      case "published":
        return "bg-green-500/20 text-green-400";
      case "failed":
        return "bg-red-500/20 text-red-400";
      case "publishing":
        return "bg-blue-500/20 text-blue-400";
      default:
        return "bg-yellow-500/20 text-yellow-400";
    }
  }

  onMount(fetchScheduledPosts);

  $: days = getDaysInMonth();
</script>

<svelte:head>
  <title>Content Calendar | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-semibold">Content Calendar</h1>
      <p class="text-[var(--text-secondary)] mt-1">
        Schedule and manage your social posts
      </p>
    </div>
    <button class="btn-primary" on:click={() => (showNewPostModal = true)}>
      <Plus class="w-4 h-4" />
      Schedule Post
    </button>
  </div>

  <!-- Stats -->
  <div class="grid grid-cols-3 gap-4">
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <Clock class="w-5 h-5 text-yellow-400" />
      </div>
      <div class="text-2xl font-bold">{stats.scheduled}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Scheduled</div>
    </div>
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <CheckCircle2 class="w-5 h-5 text-green-400" />
      </div>
      <div class="text-2xl font-bold">{stats.published}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Published</div>
    </div>
    <div class="glass-card p-4">
      <div class="flex items-center gap-2 mb-2">
        <XCircle class="w-5 h-5 text-red-400" />
      </div>
      <div class="text-2xl font-bold">{stats.failed}</div>
      <div class="text-xs text-[var(--text-tertiary)]">Failed</div>
    </div>
  </div>

  <!-- Calendar -->
  <div class="glass-card">
    <!-- Calendar Header -->
    <div
      class="p-4 border-b border-[var(--border-default)] flex items-center justify-between"
    >
      <div class="flex items-center gap-4">
        <button
          class="p-2 hover:bg-[var(--bg-surface)] rounded"
          on:click={prevMonth}
        >
          <ChevronLeft class="w-5 h-5" />
        </button>
        <h2 class="text-lg font-semibold">
          {monthNames[currentDate.getMonth()]}
          {currentDate.getFullYear()}
        </h2>
        <button
          class="p-2 hover:bg-[var(--bg-surface)] rounded"
          on:click={nextMonth}
        >
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>
      <button
        class="text-sm text-[var(--accent)]"
        on:click={() => {
          currentDate = new Date();
          fetchScheduledPosts();
        }}
      >
        Today
      </button>
    </div>

    <!-- Days Header -->
    <div class="grid grid-cols-7 border-b border-[var(--border-default)]">
      {#each daysOfWeek as day}
        <div
          class="p-2 text-center text-sm font-medium text-[var(--text-secondary)]"
        >
          {day}
        </div>
      {/each}
    </div>

    <!-- Calendar Grid -->
    <div class="grid grid-cols-7">
      {#each days as { day, date, isToday }}
        <div
          class="min-h-[120px] p-2 border-r border-b border-[var(--border-default)] last:border-r-0
            {day ? 'bg-[var(--bg-elevated)]' : 'bg-[var(--bg-surface)]'}
            {isToday ? 'ring-2 ring-[var(--accent)] ring-inset' : ''}"
        >
          {#if day}
            <div
              class="text-sm font-medium mb-2 {isToday
                ? 'text-[var(--accent)]'
                : ''}"
            >
              {day}
            </div>
            <div class="space-y-1">
              {#each getPostsForDay(date).slice(0, 3) as post}
                <div
                  class="p-1 rounded text-xs truncate cursor-pointer hover:opacity-80 {getStatusColor(
                    post.status,
                  )}"
                  title={post.content}
                >
                  <div class="flex items-center gap-1">
                    {#each post.platforms.slice(0, 2) as platform}
                      <svelte:component
                        this={getPlatformIcon(platform)}
                        class="w-3 h-3"
                      />
                    {/each}
                    <span class="truncate"
                      >{post.content.substring(0, 20)}...</span
                    >
                  </div>
                </div>
              {/each}
              {#if getPostsForDay(date).length > 3}
                <div class="text-xs text-[var(--text-tertiary)]">
                  +{getPostsForDay(date).length - 3} more
                </div>
              {/if}
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>

  <!-- Upcoming Posts List -->
  <div class="glass-card p-6">
    <h3 class="font-semibold mb-4">Upcoming Posts</h3>
    <div class="space-y-3">
      {#each scheduledPosts
        .filter((p) => p.status === "scheduled")
        .slice(0, 5) as post}
        <div
          class="flex items-start gap-4 p-4 bg-[var(--bg-surface)] rounded-lg"
        >
          <div class="flex gap-1">
            {#each post.platforms as platform}
              <svelte:component
                this={getPlatformIcon(platform)}
                class="w-5 h-5 text-[var(--text-secondary)]"
              />
            {/each}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm truncate">{post.content}</p>
            <p class="text-xs text-[var(--text-tertiary)] mt-1">
              {new Date(post.scheduled_at).toLocaleString()}
            </p>
          </div>
          <button
            class="text-red-400 hover:text-red-300"
            on:click={() => deletePost(post.id)}
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      {:else}
        <p class="text-[var(--text-tertiary)] text-center py-4">
          No upcoming posts scheduled
        </p>
      {/each}
    </div>
  </div>
</div>

<!-- New Post Modal -->
{#if showNewPostModal}
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="glass-card p-6 w-full max-w-lg mx-4">
      <h3 class="text-lg font-semibold mb-4">Schedule New Post</h3>

      <!-- Platforms -->
      <div class="mb-4">
        <label for="cal-platforms" class="block text-sm font-medium mb-2"
          >Platforms</label
        >
        <div class="flex flex-wrap gap-2">
          {#each platforms as platform}
            <button
              class="flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors
                {newPost.platforms.includes(platform.id)
                ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                : 'border-[var(--border-default)] hover:border-[var(--accent)]'}"
              on:click={() => togglePlatform(platform.id)}
            >
              <svelte:component this={platform.icon} class="w-4 h-4" />
              {platform.name}
            </button>
          {/each}
        </div>
      </div>

      <div class="mb-4">
        <label for="cal-content" class="block text-sm font-medium mb-2"
          >Content</label
        >
        <textarea
          id="cal-content"
          class="input w-full h-32 resize-none"
          placeholder="What do you want to share?"
          bind:value={newPost.content}
        ></textarea>
        <p class="text-xs text-[var(--text-tertiary)] mt-1">
          {newPost.content.length} characters
        </p>
      </div>

      <!-- Date/Time -->
      <div class="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label for="cal-date" class="block text-sm font-medium mb-2"
            >Date</label
          >
          <input
            id="cal-date"
            type="date"
            class="input w-full"
            bind:value={newPost.scheduledAt}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div>
          <label for="cal-time" class="block text-sm font-medium mb-2"
            >Time</label
          >
          <input
            id="cal-time"
            type="time"
            class="input w-full"
            bind:value={newPost.scheduledTime}
          />
        </div>
      </div>

      <div class="flex justify-end gap-3">
        <button
          class="btn-secondary"
          on:click={() => (showNewPostModal = false)}
        >
          Cancel
        </button>
        <button
          class="btn-primary"
          on:click={createScheduledPost}
          disabled={!newPost.content ||
            !newPost.platforms.length ||
            !newPost.scheduledAt}
        >
          <CalendarIcon class="w-4 h-4" />
          Schedule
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
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
