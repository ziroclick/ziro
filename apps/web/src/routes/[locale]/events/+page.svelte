<script lang="ts">
  import { onMount } from "svelte";
  import {
    Calendar,
    MapPin,
    Video,
    Globe,
    Clock,
    Users,
    ArrowRight,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Filter,
    CalendarDays,
  } from "lucide-svelte";

  interface Event {
    id: string;
    title: string;
    slug: string;
    shortDescription?: string;
    startDate: string;
    endDate?: string;
    allDay: boolean;
    locationType: "virtual" | "physical" | "hybrid";
    locationName?: string;
    featuredImage?: string;
    capacity?: number;
    registrationCount: number;
    status: "published" | "cancelled";
    tags: string[];
  }

  let isLoading = true;
  let upcomingEvents: Event[] = [];
  let pastEvents: Event[] = [];
  let viewMode: "upcoming" | "past" | "all" = "upcoming";
  let showPastCount = 6;

  const API_BASE = import.meta.env.VITE_API_URL || "/api";

  async function loadEvents() {
    isLoading = true;
    try {
      const [upcomingRes, pastRes] = await Promise.all([
        fetch(
          `${API_BASE}/events?status=published&upcoming=true&limit=20`,
        ).then((r) => r.json()),
        fetch(`${API_BASE}/events?status=published&past=true&limit=50`).then(
          (r) => r.json(),
        ),
      ]);

      upcomingEvents = upcomingRes.data || [];
      pastEvents = pastRes.data || [];
    } catch (error) {
      console.error("Load error:", error);
    } finally {
      isLoading = false;
    }
  }

  function formatEventDate(event: Event): string {
    const start = new Date(event.startDate);
    const options: Intl.DateTimeFormatOptions = {
      weekday: "short",
      month: "short",
      day: "numeric",
      year:
        start.getFullYear() !== new Date().getFullYear()
          ? "numeric"
          : undefined,
    };

    if (event.allDay) {
      return start.toLocaleDateString("en-US", options);
    }

    return (
      start.toLocaleDateString("en-US", options) +
      " • " +
      start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    );
  }

  function formatDateRange(event: Event): string {
    const start = new Date(event.startDate);
    const end = event.endDate ? new Date(event.endDate) : null;

    if (!end || start.toDateString() === end.toDateString()) {
      return formatEventDate(event);
    }

    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
  }

  function getMonthName(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }

  function getDayNumber(dateStr: string): number {
    return new Date(dateStr).getDate();
  }

  function getDayName(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
  }

  function isEventSoon(dateStr: string): boolean {
    const eventDate = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.ceil(
      (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    return diffDays <= 7 && diffDays >= 0;
  }

  // Group past events by month
  $: groupedPastEvents = pastEvents.slice(0, showPastCount).reduce(
    (acc, event) => {
      const month = getMonthName(event.startDate);
      if (!acc[month]) acc[month] = [];
      acc[month].push(event);
      return acc;
    },
    {} as Record<string, Event[]>,
  );

  onMount(loadEvents);
</script>

<svelte:head>
  <title>Events | Upcoming & Past Events</title>
  <meta
    name="description"
    content="Discover our upcoming events, workshops, and past highlights"
  />
</svelte:head>

<div class="events-page">
  <!-- Hero -->
  <header class="hero">
    <div class="hero-content">
      <div class="hero-icon">
        <Calendar class="w-10 h-10" />
      </div>
      <h1>Events</h1>
      <p>Join us at our upcoming events or explore what we've done</p>
    </div>
  </header>

  <!-- View Toggle -->
  <div class="view-bar">
    <div class="container">
      <div class="view-tabs">
        <button
          class:active={viewMode === "upcoming"}
          on:click={() => (viewMode = "upcoming")}
        >
          <CalendarDays class="w-4 h-4" />
          Upcoming ({upcomingEvents.length})
        </button>
        <button
          class:active={viewMode === "past"}
          on:click={() => (viewMode = "past")}
        >
          <Clock class="w-4 h-4" />
          Past ({pastEvents.length})
        </button>
      </div>
    </div>
  </div>

  <!-- Content -->
  <main class="container">
    {#if isLoading}
      <div class="loading">
        <Loader2 class="w-8 h-8 animate-spin" />
        <p>Loading events...</p>
      </div>
    {:else if viewMode === "upcoming"}
      <!-- Upcoming Events -->
      {#if upcomingEvents.length === 0}
        <div class="empty-state">
          <Calendar class="w-16 h-16" />
          <h2>No upcoming events</h2>
          <p>Check back soon or explore our past events</p>
          <button class="btn-secondary" on:click={() => (viewMode = "past")}>
            View Past Events
          </button>
        </div>
      {:else}
        <div class="upcoming-grid">
          {#each upcomingEvents as event, i}
            <article class="event-card {i === 0 ? 'featured' : ''}">
              <!-- Image -->
              <div class="event-image">
                {#if event.featuredImage}
                  <img
                    src={event.featuredImage}
                    alt={event.title}
                    loading="lazy"
                  />
                {:else}
                  <div class="image-placeholder">
                    <Calendar class="w-12 h-12" />
                  </div>
                {/if}

                <!-- Date Badge -->
                <div
                  class="date-badge"
                  class:soon={isEventSoon(event.startDate)}
                >
                  <span class="day">{getDayNumber(event.startDate)}</span>
                  <span class="weekday">{getDayName(event.startDate)}</span>
                </div>

                {#if isEventSoon(event.startDate)}
                  <div class="soon-badge">Soon!</div>
                {/if}
              </div>

              <!-- Content -->
              <div class="event-content">
                <div class="event-meta">
                  <span class="location-type {event.locationType}">
                    {#if event.locationType === "virtual"}
                      <Video class="w-3.5 h-3.5" /> Virtual
                    {:else if event.locationType === "hybrid"}
                      <Globe class="w-3.5 h-3.5" /> Hybrid
                    {:else}
                      <MapPin class="w-3.5 h-3.5" /> In-Person
                    {/if}
                  </span>
                  <span class="event-time">
                    <Clock class="w-3.5 h-3.5" />
                    {formatEventDate(event)}
                  </span>
                </div>

                <h3>{event.title}</h3>

                {#if event.shortDescription}
                  <p class="event-desc">{event.shortDescription}</p>
                {/if}

                {#if event.locationName && event.locationType !== "virtual"}
                  <p class="event-location">
                    <MapPin class="w-4 h-4" />
                    {event.locationName}
                  </p>
                {/if}

                <div class="event-footer">
                  {#if event.capacity}
                    <span class="spots">
                      <Users class="w-4 h-4" />
                      {event.capacity - event.registrationCount} spots left
                    </span>
                  {/if}

                  <a href="/events/{event.slug}" class="btn-primary">
                    View Details
                    <ArrowRight class="w-4 h-4" />
                  </a>
                </div>

                {#if event.tags?.length > 0}
                  <div class="event-tags">
                    {#each event.tags.slice(0, 3) as tag}
                      <span class="tag">{tag}</span>
                    {/each}
                  </div>
                {/if}
              </div>
            </article>
          {/each}
        </div>
      {/if}
    {:else}
      <!-- Past Events -->
      {#if pastEvents.length === 0}
        <div class="empty-state">
          <Clock class="w-16 h-16" />
          <h2>No past events yet</h2>
          <p>Check back after our first event</p>
        </div>
      {:else}
        <div class="past-events">
          {#each Object.entries(groupedPastEvents) as [month, events]}
            <div class="month-group">
              <h3 class="month-header">{month}</h3>
              <div class="month-events">
                {#each events as event}
                  <a href="/events/{event.slug}" class="past-event-row">
                    <div class="past-date">
                      <span class="past-day"
                        >{getDayNumber(event.startDate)}</span
                      >
                      <span class="past-weekday"
                        >{getDayName(event.startDate)}</span
                      >
                    </div>

                    <div class="past-image">
                      {#if event.featuredImage}
                        <img
                          src={event.featuredImage}
                          alt={event.title}
                          loading="lazy"
                        />
                      {:else}
                        <Calendar class="w-5 h-5" />
                      {/if}
                    </div>

                    <div class="past-info">
                      <h4>{event.title}</h4>
                      <div class="past-meta">
                        <span>
                          {#if event.locationType === "virtual"}
                            <Video class="w-3.5 h-3.5" />
                          {:else}
                            <MapPin class="w-3.5 h-3.5" />
                          {/if}
                          {event.locationName ||
                            (event.locationType === "virtual"
                              ? "Virtual"
                              : "In-Person")}
                        </span>
                        {#if event.registrationCount > 0}
                          <span>
                            <Users class="w-3.5 h-3.5" />
                            {event.registrationCount} attended
                          </span>
                        {/if}
                      </div>
                    </div>

                    <ArrowRight class="w-5 h-5 text-gray-400" />
                  </a>
                {/each}
              </div>
            </div>
          {/each}

          {#if pastEvents.length > showPastCount}
            <button class="load-more" on:click={() => (showPastCount += 10)}>
              Load More ({pastEvents.length - showPastCount} remaining)
            </button>
          {/if}
        </div>
      {/if}
    {/if}
  </main>
</div>

<style>
  .events-page {
    min-height: 100vh;
    background: transparent;
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
  }

  /* Hero */
  .hero {
    background: linear-gradient(135deg, #8b5cf6, #a855f7);
    color: white;
    padding: 3rem 1.5rem;
    text-align: center;
  }

  .hero-content {
    max-width: 600px;
    margin: 0 auto;
  }

  .hero-icon {
    width: 4rem;
    height: 4rem;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1rem;
  }

  .hero h1 {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }

  .hero p {
    font-size: 1rem;
    opacity: 0.9;
  }

  /* View Bar */
  .view-bar {
    background: var(--liquid-surface);
    border-bottom: 1px solid var(--liquid-border);
    padding: 0.75rem 0;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .view-tabs {
    display: flex;
    gap: 0.5rem;
  }

  .view-tabs button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 500;
    color: #6b7280;
    transition: all 0.2s;
  }

  .view-tabs button.active {
    background: #8b5cf6;
    color: white;
  }

  .view-tabs button:not(.active):hover {
    background: var(--liquid-border);
  }

  /* Main */
  main {
    padding: 2rem 1.5rem;
  }

  .loading,
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 2rem;
    text-align: center;
    color: #6b7280;
  }

  .empty-state h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: #374151;
    margin: 1rem 0 0.5rem;
  }

  .btn-secondary {
    margin-top: 1rem;
    padding: 0.75rem 1.5rem;
    background: var(--liquid-surface);
    border: 1px solid var(--liquid-border);
    border-radius: 0.75rem;
    font-weight: 500;
  }

  /* Upcoming Grid */
  .upcoming-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 1.5rem;
  }

  .event-card {
    background: var(--liquid-surface);
    border: 1px solid var(--liquid-border);
    border-radius: 1rem;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: all 0.3s;
  }

  .event-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
  }

  .event-card.featured {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .event-card.featured .event-image {
    aspect-ratio: auto;
  }

  .event-image {
    position: relative;
    aspect-ratio: 16/9;
    background: linear-gradient(135deg, #e0e7ff, #c7d2fe);
    overflow: hidden;
  }

  .event-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .image-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #a5b4fc;
  }

  .date-badge {
    position: absolute;
    top: 1rem;
    left: 1rem;
    background: var(--liquid-surface);
    padding: 0.5rem 0.75rem;
    border-radius: 0.75rem;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .date-badge.soon {
    background: #8b5cf6;
    color: white;
  }

  .date-badge .day {
    display: block;
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1;
  }

  .date-badge .weekday {
    display: block;
    font-size: 0.625rem;
    text-transform: uppercase;
    font-weight: 600;
    opacity: 0.7;
  }

  .soon-badge {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: #fbbf24;
    color: #78350f;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
  }

  .event-content {
    padding: 1.25rem;
  }

  .event-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .location-type,
  .event-time {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.75rem;
    color: #6b7280;
  }

  .location-type.virtual {
    color: #2563eb;
  }
  .location-type.hybrid {
    color: #7c3aed;
  }
  .location-type.physical {
    color: #059669;
  }

  .event-content h3 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #111827;
    margin-bottom: 0.5rem;
    line-height: 1.3;
  }

  .event-desc {
    font-size: 0.875rem;
    color: #6b7280;
    line-height: 1.5;
    margin-bottom: 0.75rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .event-location {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.875rem;
    color: #374151;
    margin-bottom: 0.75rem;
  }

  .event-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 0.75rem;
    border-top: 1px solid var(--liquid-border);
  }

  .spots {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.875rem;
    color: #059669;
    font-weight: 500;
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    background: linear-gradient(135deg, #8b5cf6, #a855f7);
    color: white;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s;
  }

  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.35);
  }

  .event-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    margin-top: 0.75rem;
  }

  .tag {
    padding: 0.25rem 0.625rem;
    background: var(--liquid-bg);
    border-radius: 9999px;
    font-size: 0.75rem;
    color: var(--liquid-text-secondary);
  }

  /* Past Events */
  .past-events {
    max-width: 800px;
    margin: 0 auto;
  }

  .month-group {
    margin-bottom: 2rem;
  }

  .month-header {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--liquid-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.75rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--liquid-border);
  }

  .month-events {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .past-event-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: var(--liquid-surface);
    border: 1px solid var(--liquid-border);
    border-radius: 0.75rem;
    text-decoration: none;
    transition: all 0.2s;
  }

  .past-event-row:hover {
    background: var(--liquid-bg);
    transform: translateX(4px);
  }

  .past-date {
    width: 3rem;
    text-align: center;
    flex-shrink: 0;
  }

  .past-day {
    display: block;
    font-size: 1.25rem;
    font-weight: 700;
    color: #111827;
  }

  .past-weekday {
    display: block;
    font-size: 0.625rem;
    text-transform: uppercase;
    color: #9ca3af;
    font-weight: 500;
  }

  .past-image {
    width: 4rem;
    height: 4rem;
    border-radius: 0.5rem;
    background: #f3f4f6;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #d1d5db;
  }

  .past-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .past-info {
    flex: 1;
    min-width: 0;
  }

  .past-info h4 {
    font-size: 1rem;
    font-weight: 600;
    color: #111827;
    margin-bottom: 0.25rem;
  }

  .past-meta {
    display: flex;
    gap: 1rem;
    font-size: 0.75rem;
    color: #6b7280;
  }

  .past-meta span {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .load-more {
    width: 100%;
    padding: 1rem;
    margin-top: 1rem;
    background: var(--liquid-surface);
    border: 1px solid var(--liquid-border);
    border-radius: 0.75rem;
    font-weight: 500;
    color: #374151;
  }

  .load-more:hover {
    background: #e5e7eb;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .upcoming-grid {
      grid-template-columns: 1fr;
    }

    .event-card.featured {
      grid-template-columns: 1fr;
    }

    .event-card.featured .event-image {
      aspect-ratio: 16/9;
    }
  }
</style>
