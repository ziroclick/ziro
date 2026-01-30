<script lang="ts">
  import { onMount } from "svelte";
  import {
    Calendar,
    Plus,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Video,
    Users,
    Clock,
    Edit,
    Trash2,
    Loader2,
    List,
    Grid3X3,
    Search,
  } from "lucide-svelte";
  import { api } from "$lib/api/client";
  import { toastStore } from "$lib/stores/toast";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
  import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

  // Types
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
    status: "draft" | "published" | "cancelled" | "completed";
  }

  interface Stats {
    total: number;
    upcoming: number;
    past: number;
    registrations: number;
  }

  // State
  let isLoading = true;
  let events: Event[] = [];
  let calendarEvents: Record<string, Event[]> = {};
  let stats: Stats = { total: 0, upcoming: 0, past: 0, registrations: 0 };

  // Calendar state
  let currentDate = new Date();
  let currentYear = currentDate.getFullYear();
  let currentMonth = currentDate.getMonth();

  // View mode
  let viewMode: "calendar" | "list" = "calendar";
  let filterStatus = "";
  let searchQuery = "";

  // Calendar helpers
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
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function getDaysInMonth(year: number, month: number): number {
    return new Date(year, month + 1, 0).getDate();
  }

  function getFirstDayOfMonth(year: number, month: number): number {
    return new Date(year, month, 1).getDay();
  }

  function generateCalendarDays(year: number, month: number) {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days: Array<{
      date: number;
      currentMonth: boolean;
      dateStr: string;
    }> = [];

    // Previous month days
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
    for (let i = firstDay - 1; i >= 0; i--) {
      const date = daysInPrevMonth - i;
      days.push({
        date,
        currentMonth: false,
        dateStr: `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: i,
        currentMonth: true,
        dateStr: `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`,
      });
    }

    // Next month days
    const remaining = 42 - days.length;
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: i,
        currentMonth: false,
        dateStr: `${nextYear}-${String(nextMonth + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`,
      });
    }

    return days;
  }

  $: calendarDays = generateCalendarDays(currentYear, currentMonth);
  $: isToday = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr === today;
  };

  function prevMonth() {
    if (currentMonth === 0) {
      currentMonth = 11;
      currentYear--;
    } else {
      currentMonth--;
    }
    loadCalendarEvents();
  }

  function nextMonth() {
    if (currentMonth === 11) {
      currentMonth = 0;
      currentYear++;
    } else {
      currentMonth++;
    }
    loadCalendarEvents();
  }

  function goToToday() {
    const now = new Date();
    currentYear = now.getFullYear();
    currentMonth = now.getMonth();
    loadCalendarEvents();
  }

  // Format date
  function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatTime(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Load data
  async function loadData() {
    isLoading = true;
    try {
      const [statsRes, eventsRes] = await Promise.all([
        api.get<{ stats: Stats }>("/events/stats"),
        api.get<{ events: Event[] }>("/events?limit=100"),
      ]);

      stats = statsRes.stats;
      events = eventsRes.events;

      await loadCalendarEvents();
    } catch (error) {
      console.error("Load error:", error);
      toastStore.error("Failed to load events");
    } finally {
      isLoading = false;
    }
  }

  async function loadCalendarEvents() {
    try {
      const response = await api.get<{ events: Record<string, Event[]> }>(
        `/events/calendar?year=${currentYear}&month=${currentMonth + 1}`,
      );
      calendarEvents = response.events || {};
    } catch (error) {
      console.error("Load calendar error:", error);
    }
  }

  async function deleteEvent(id: string) {
    if (!confirm("Cancel this event?")) return;

    try {
      await api.delete(`/events/${id}`);
      toastStore.success("Event cancelled");
      loadData();
    } catch (error) {
      toastStore.error("Failed to cancel event");
    }
  }

  // Filter events for list view
  $: filteredEvents = events.filter((e) => {
    if (filterStatus && e.status !== filterStatus) return false;
    if (
      searchQuery &&
      !e.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  // Group events by upcoming/past
  $: upcomingEvents = filteredEvents.filter(
    (e) => new Date(e.startDate) >= new Date() && e.status === "published",
  );
  $: pastEvents = filteredEvents.filter(
    (e) => new Date(e.startDate) < new Date(),
  );

  onMount(loadData);
</script>

<svelte:head>
  <title>Events | ZIRO Admin</title>
</svelte:head>

<div class="max-w-7xl mx-auto">
  <!-- Premium Header with Mesh Gradient -->
  <header class="events-header">
    <div class="mesh-gradient" />
    <div class="mesh-accent" />

    <div class="header-content">
      <div class="header-left">
        <div class="header-icon">
          <Calendar class="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 class="header-title">Events</h1>
          <p class="header-subtitle">Manage your events and calendar</p>
        </div>
      </div>

      <LiquidButton variant="primary" href="/events/new">
        <Plus class="w-4 h-4" />
        New Event
      </LiquidButton>
    </div>
  </header>

  <!-- Stats Cards -->
  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
    <GlassCard className="stat-card">
      <div class="stat-icon bg-violet-500/10">
        <Calendar class="w-5 h-5 text-violet-500" />
      </div>
      <div class="stat-content">
        <p class="stat-value">{stats.total}</p>
        <p class="stat-label">Total Events</p>
      </div>
    </GlassCard>

    <GlassCard className="stat-card">
      <div class="stat-icon bg-emerald-500/10">
        <Clock class="w-5 h-5 text-emerald-500" />
      </div>
      <div class="stat-content">
        <p class="stat-value">{stats.upcoming}</p>
        <p class="stat-label">Upcoming</p>
      </div>
    </GlassCard>

    <GlassCard className="stat-card">
      <div class="stat-icon bg-gray-500/10">
        <Calendar class="w-5 h-5 text-gray-500" />
      </div>
      <div class="stat-content">
        <p class="stat-value">{stats.past}</p>
        <p class="stat-label">Past</p>
      </div>
    </GlassCard>

    <GlassCard className="stat-card">
      <div class="stat-icon bg-blue-500/10">
        <Users class="w-5 h-5 text-blue-500" />
      </div>
      <div class="stat-content">
        <p class="stat-value">{stats.registrations}</p>
        <p class="stat-label">Registrations</p>
      </div>
    </GlassCard>
  </div>

  <!-- View Toggle & Filters -->
  <GlassCard className="filters-bar">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <!-- View Toggle -->
        <div class="view-toggle">
          <button
            class="view-btn"
            class:active={viewMode === "calendar"}
            on:click={() => (viewMode = "calendar")}
          >
            <Grid3X3 class="w-4 h-4" />
            Calendar
          </button>
          <button
            class="view-btn"
            class:active={viewMode === "list"}
            on:click={() => (viewMode = "list")}
          >
            <List class="w-4 h-4" />
            List
          </button>
        </div>

        {#if viewMode === "list"}
          <!-- Search -->
          <GlossInput
            placeholder="Search events..."
            className="w-[200px]"
            bind:value={searchQuery}
          >
            <Search slot="icon" class="w-4 h-4 text-[var(--text-tertiary)]" />
          </GlossInput>
        {/if}
      </div>

      {#if viewMode === "calendar"}
        <!-- Calendar Navigation -->
        <div class="calendar-nav">
          <button class="nav-btn" on:click={prevMonth}>
            <ChevronLeft class="w-5 h-5" />
          </button>
          <h2 class="month-title">
            {monthNames[currentMonth]}
            {currentYear}
          </h2>
          <button class="nav-btn" on:click={nextMonth}>
            <ChevronRight class="w-5 h-5" />
          </button>
          <button class="today-btn" on:click={goToToday}>Today</button>
        </div>
      {/if}
    </div>
  </GlassCard>

  <!-- Content -->
  {#if isLoading}
    <div class="loading-state">
      <Loader2 class="w-8 h-8 animate-spin text-violet-500" />
    </div>
  {:else if viewMode === "calendar"}
    <!-- Calendar View -->
    <GlassCard className="calendar-wrapper">
      <!-- Day Headers -->
      <div class="calendar-header">
        {#each dayNames as day}
          <div class="day-header">{day}</div>
        {/each}
      </div>

      <!-- Calendar Grid -->
      <div class="calendar-grid">
        {#each calendarDays as day}
          {@const dayEvents = calendarEvents[day.dateStr] || []}
          <div
            class="calendar-day"
            class:other-month={!day.currentMonth}
            class:today={isToday(day.dateStr)}
            class:has-events={dayEvents.length > 0}
          >
            <div class="day-number">{day.date}</div>
            <div class="day-events">
              {#each dayEvents.slice(0, 2) as event}
                <a
                  href="/events/{event.id}"
                  class="event-pill"
                  class:draft={event.status === "draft"}
                  class:cancelled={event.status === "cancelled"}
                  title={event.title}
                >
                  {#if event.locationType === "virtual"}
                    <Video class="w-3 h-3 shrink-0" />
                  {:else}
                    <MapPin class="w-3 h-3 shrink-0" />
                  {/if}
                  <span class="truncate">{event.title}</span>
                </a>
              {/each}
              {#if dayEvents.length > 2}
                <span class="more-events">+{dayEvents.length - 2} more</span>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    </GlassCard>
  {:else}
    <!-- List View -->
    {#if events.length === 0}
      <GlassCard className="empty-state">
        <div class="empty-icon">
          <Calendar class="w-8 h-8 text-violet-500" />
        </div>
        <h3 class="empty-title">No events yet</h3>
        <p class="empty-subtitle">Create your first event</p>
        <LiquidButton variant="primary" href="/events/new">
          <Plus class="w-4 h-4" />
          New Event
        </LiquidButton>
      </GlassCard>
    {:else}
      <div class="space-y-6">
        <!-- Upcoming Events -->
        {#if upcomingEvents.length > 0}
          <div>
            <h3 class="section-title">
              <Clock class="w-4 h-4" />
              Upcoming Events ({upcomingEvents.length})
            </h3>
            <div class="space-y-3">
              {#each upcomingEvents as event}
                <GlassCard className="event-card">
                  <div class="event-card-content">
                    <!-- Date Badge -->
                    <div class="date-badge">
                      <span class="date-month">
                        {new Date(event.startDate).toLocaleDateString("en-US", {
                          month: "short",
                        })}
                      </span>
                      <span class="date-day">
                        {new Date(event.startDate).getDate()}
                      </span>
                    </div>

                    <!-- Event Info -->
                    <div class="event-info">
                      <div class="event-header">
                        <h4 class="event-title">{event.title}</h4>
                        <span class="status-badge {event.status}"
                          >{event.status}</span
                        >
                      </div>
                      <div class="event-meta">
                        <span class="meta-item">
                          <Clock class="w-3.5 h-3.5" />
                          {formatTime(event.startDate)}
                        </span>
                        <span class="meta-item">
                          {#if event.locationType === "virtual"}
                            <Video class="w-3.5 h-3.5" />
                            Virtual
                          {:else}
                            <MapPin class="w-3.5 h-3.5" />
                            {event.locationName || "In-person"}
                          {/if}
                        </span>
                        {#if event.capacity}
                          <span class="meta-item">
                            <Users class="w-3.5 h-3.5" />
                            {event.registrationCount}/{event.capacity}
                          </span>
                        {/if}
                      </div>
                    </div>

                    <!-- Actions -->
                    <div class="event-actions">
                      <a href="/events/{event.id}" class="action-btn">
                        <Edit class="w-4 h-4" />
                      </a>
                      <button
                        class="action-btn danger"
                        on:click={() => deleteEvent(event.id)}
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              {/each}
            </div>
          </div>
        {/if}

        <!-- Past Events -->
        {#if pastEvents.length > 0}
          <div>
            <h3 class="section-title muted">
              Past Events ({pastEvents.length})
            </h3>
            <div class="space-y-2">
              {#each pastEvents.slice(0, 5) as event}
                <GlassCard className="past-event-card">
                  <div class="past-event-badge">
                    {new Date(event.startDate).getDate()}
                  </div>
                  <div class="past-event-info">
                    <p class="past-event-title">{event.title}</p>
                    <p class="past-event-date">{formatDate(event.startDate)}</p>
                  </div>
                  <a href="/events/{event.id}" class="past-event-link">View</a>
                </GlassCard>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    {/if}
  {/if}
</div>

<style>
  /* Header Styles */
  .events-header {
    position: relative;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
    border-radius: 1.25rem;
    overflow: hidden;
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.03) 0%,
      rgba(255, 255, 255, 0.01) 100%
    );
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .mesh-gradient {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(
        ellipse at 0% 0%,
        rgba(139, 92, 246, 0.12) 0%,
        transparent 50%
      ),
      radial-gradient(
        ellipse at 100% 0%,
        rgba(168, 85, 247, 0.08) 0%,
        transparent 50%
      ),
      radial-gradient(
        ellipse at 50% 100%,
        rgba(6, 182, 212, 0.06) 0%,
        transparent 50%
      );
    pointer-events: none;
  }

  .mesh-accent {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(139, 92, 246, 0.5),
      rgba(168, 85, 247, 0.5),
      transparent
    );
  }

  .header-content {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .header-icon {
    width: 3rem;
    height: 3rem;
    border-radius: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #8b5cf6, #a855f7);
    box-shadow: 0 8px 24px rgba(139, 92, 246, 0.25);
  }

  .header-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .header-subtitle {
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  /* Stats */
  :global(.stat-card) {
    padding: 1rem !important;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .stat-icon {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .stat-value {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  .stat-label {
    font-size: 0.75rem;
    color: var(--text-tertiary);
  }

  /* Filters */
  :global(.filters-bar) {
    padding: 1rem !important;
    margin-bottom: 1.5rem;
  }

  .view-toggle {
    display: flex;
    gap: 0.25rem;
    padding: 0.25rem;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 0.5rem;
  }

  .view-btn {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.375rem 0.75rem;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text-tertiary);
    transition: all 0.2s;
  }

  .view-btn:hover {
    color: var(--text-secondary);
  }

  .view-btn.active {
    background: rgba(255, 255, 255, 0.1);
    color: var(--text-primary);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .calendar-nav {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .nav-btn {
    padding: 0.5rem;
    border-radius: 0.5rem;
    color: var(--text-secondary);
    transition: all 0.2s;
  }

  .nav-btn:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-primary);
  }

  .month-title {
    min-width: 180px;
    text-align: center;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .today-btn {
    font-size: 0.875rem;
    color: #8b5cf6;
    transition: color 0.2s;
  }

  .today-btn:hover {
    color: #a855f7;
  }

  /* Calendar */
  :global(.calendar-wrapper) {
    padding: 0 !important;
    overflow: hidden;
  }

  .calendar-header {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    border-bottom: 1px solid var(--border-default);
  }

  .day-header {
    padding: 0.75rem;
    text-align: center;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text-tertiary);
  }

  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
  }

  .calendar-day {
    min-height: 100px;
    padding: 0.5rem;
    border-right: 1px solid var(--border-default);
    border-bottom: 1px solid var(--border-default);
    transition: background 0.2s;
  }

  .calendar-day:nth-child(7n) {
    border-right: none;
  }

  .calendar-day.other-month {
    background: rgba(0, 0, 0, 0.1);
  }

  .calendar-day.other-month .day-number {
    color: var(--text-tertiary);
  }

  .calendar-day.today {
    background: rgba(139, 92, 246, 0.05);
  }

  .calendar-day.today .day-number {
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 9999px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #8b5cf6;
    color: white;
  }

  .day-number {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
  }

  .day-events {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .event-pill {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.125rem 0.375rem;
    border-radius: 0.25rem;
    font-size: 0.625rem;
    font-weight: 500;
    background: rgba(139, 92, 246, 0.15);
    color: #8b5cf6;
    transition: all 0.2s;
  }

  .event-pill:hover {
    background: rgba(139, 92, 246, 0.25);
  }

  .event-pill.draft {
    background: rgba(234, 179, 8, 0.15);
    color: #eab308;
  }

  .event-pill.cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
    text-decoration: line-through;
  }

  .more-events {
    font-size: 0.625rem;
    color: var(--text-tertiary);
    margin-top: 0.25rem;
  }

  /* Loading & Empty States */
  .loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 5rem 0;
  }

  :global(.empty-state) {
    padding: 3rem !important;
    text-align: center;
  }

  .empty-icon {
    width: 4rem;
    height: 4rem;
    border-radius: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(139, 92, 246, 0.1);
    margin: 0 auto 1rem;
  }

  .empty-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.5rem;
  }

  .empty-subtitle {
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }

  /* Event Cards */
  .section-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-secondary);
    margin-bottom: 0.75rem;
  }

  .section-title.muted {
    color: var(--text-tertiary);
  }

  :global(.event-card) {
    padding: 1rem !important;
    transition: all 0.3s ease;
  }

  :global(.event-card:hover) {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }

  .event-card-content {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .date-badge {
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 0.75rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(139, 92, 246, 0.1);
    flex-shrink: 0;
  }

  .date-month {
    font-size: 0.625rem;
    font-weight: 500;
    color: #8b5cf6;
  }

  .date-day {
    font-size: 1.25rem;
    font-weight: 700;
    color: #8b5cf6;
  }

  .event-info {
    flex: 1;
    min-width: 0;
  }

  .event-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
  }

  .event-title {
    font-weight: 600;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .status-badge {
    padding: 0.125rem 0.5rem;
    border-radius: 9999px;
    font-size: 0.625rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .status-badge.published {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
  }
  .status-badge.draft {
    background: rgba(234, 179, 8, 0.15);
    color: #eab308;
  }
  .status-badge.cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }
  .status-badge.completed {
    background: rgba(107, 114, 128, 0.15);
    color: #6b7280;
  }

  .event-meta {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  .meta-item {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .event-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .action-btn {
    padding: 0.5rem;
    border-radius: 0.5rem;
    color: var(--text-tertiary);
    transition: all 0.2s;
  }

  .action-btn:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-primary);
  }

  .action-btn.danger:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }

  /* Past Events */
  :global(.past-event-card) {
    padding: 0.75rem !important;
    opacity: 0.75;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .past-event-badge {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-surface);
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text-tertiary);
    flex-shrink: 0;
  }

  .past-event-info {
    flex: 1;
    min-width: 0;
  }

  .past-event-title {
    font-weight: 500;
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .past-event-date {
    font-size: 0.75rem;
    color: var(--text-tertiary);
  }

  .past-event-link {
    font-size: 0.875rem;
    color: #8b5cf6;
    transition: color 0.2s;
  }

  .past-event-link:hover {
    color: #a855f7;
    text-decoration: underline;
  }
</style>
