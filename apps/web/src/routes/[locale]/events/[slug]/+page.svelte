<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/stores";
  import {
    Calendar,
    MapPin,
    Video,
    Globe,
    Clock,
    Users,
    ArrowLeft,
    ExternalLink,
    Share2,
    Loader2,
    Check,
    Ticket,
  } from "lucide-svelte";

  interface Event {
    id: string;
    title: string;
    slug: string;
    description: string;
    shortDescription?: string;
    startDate: string;
    endDate?: string;
    allDay: boolean;
    timezone: string;
    locationType: "virtual" | "physical" | "hybrid";
    locationName?: string;
    locationAddress?: string;
    locationUrl?: string;
    featuredImage?: string;
    capacity?: number;
    registrationCount: number;
    registrationRequired: boolean;
    registrationDeadline?: string;
    status: string;
    tags: string[];
    ticketTypes?: Array<{
      id: string;
      name: string;
      price: number;
      currency: string;
      quantity?: number;
      soldCount: number;
    }>;
  }

  export let data;

  // Initialize from server data
  let event: Event | null = data.event || null;
  let isLoading = false;
  let error = data.error || "";

  const API_BASE = import.meta.env.VITE_API_URL || "/api";

  // We can keep specific client-side logic if needed, but for now server data is primary.
  // If we wanted to re-fetch on mount we could, but let's trust the server load.
  /*
  async function loadEvent() {
    isLoading = true;
    try {
      const slug = $page.params.slug;
      const response = await fetch(`${API_BASE}/events/${slug}`);
      const data = await response.json();
      
      if (data.success && data.event) {
        event = data.event;
      } else {
        error = 'Event not found';
      }
    } catch (err) {
      error = 'Failed to load event';
    } finally {
      isLoading = false;
    }
  }
  
  onMount(() => {
    if (!event) loadEvent();
  });
  */

  function formatFullDate(dateStr: string, allDay: boolean): string {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    };

    if (allDay) {
      return date.toLocaleDateString("en-US", options);
    }

    return (
      date.toLocaleDateString("en-US", options) +
      " at " +
      date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    );
  }

  function isPastEvent(dateStr: string): boolean {
    return new Date(dateStr) < new Date();
  }

  function share() {
    if (navigator.share && event) {
      navigator.share({
        title: event.title,
        text: event.shortDescription || "",
        url: window.location.href,
      });
    }
  }

  function addToCalendar() {
    if (!event) return;

    const start = new Date(event.startDate);
    const end = event.endDate
      ? new Date(event.endDate)
      : new Date(start.getTime() + 3600000);

    const formatICS = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `DTSTART:${formatICS(start)}`,
      `DTEND:${formatICS(end)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.shortDescription || ""}`,
      `LOCATION:${event.locationName || (event.locationType === "virtual" ? "Online" : "")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.slug}.ics`;
    a.click();
  }

  $: spotsLeft = event?.capacity
    ? event.capacity - event.registrationCount
    : null;
  $: isFull = spotsLeft !== null && spotsLeft <= 0;
  $: isPast = event ? isPastEvent(event.startDate) : false;

  // onMount(loadEvent);
</script>

<svelte:head>
  {#if event}
    <title>{event.title} | Events</title>
    <meta
      name="description"
      content={event.shortDescription || event.description?.substring(0, 160)}
    />
  {:else}
    <title>Loading... | Events</title>
  {/if}
</svelte:head>

<div class="event-page">
  {#if isLoading}
    <div class="loading">
      <Loader2 class="w-8 h-8 animate-spin" />
      <p>Loading event...</p>
    </div>
  {:else if error}
    <div class="error-state">
      <Calendar class="w-16 h-16" />
      <h2>{error}</h2>
      <a href="/events" class="back-link">
        <ArrowLeft class="w-4 h-4" />
        Back to Events
      </a>
    </div>
  {:else if event}
    <!-- Hero with Image -->
    <header
      class="event-hero"
      style="background-image: url('{event.featuredImage || ''}')"
    >
      <div class="hero-overlay">
        <div class="container">
          <a href="/events" class="back-btn">
            <ArrowLeft class="w-4 h-4" />
            All Events
          </a>

          <div class="event-status">
            {#if isPast}
              <span class="status past">Past Event</span>
            {:else if isFull}
              <span class="status full">Sold Out</span>
            {:else}
              <span class="status upcoming">Upcoming</span>
            {/if}

            <span class="event-type {event.locationType}">
              {#if event.locationType === "virtual"}
                <Video class="w-4 h-4" /> Virtual
              {:else if event.locationType === "hybrid"}
                <Globe class="w-4 h-4" /> Hybrid
              {:else}
                <MapPin class="w-4 h-4" /> In-Person
              {/if}
            </span>
          </div>

          <h1>{event.title}</h1>

          <div class="event-quick-info">
            <div class="info-item">
              <Calendar class="w-5 h-5" />
              <span>{formatFullDate(event.startDate, event.allDay)}</span>
            </div>

            {#if event.locationName}
              <div class="info-item">
                <MapPin class="w-5 h-5" />
                <span>{event.locationName}</span>
              </div>
            {/if}

            {#if spotsLeft !== null && !isPast}
              <div class="info-item">
                <Users class="w-5 h-5" />
                <span>{spotsLeft} spots left</span>
              </div>
            {/if}
          </div>
        </div>
      </div>
    </header>

    <!-- Content -->
    <main class="container">
      <div class="content-layout">
        <!-- Main Content -->
        <div class="main-content">
          {#if event.shortDescription}
            <p class="lead">{event.shortDescription}</p>
          {/if}

          {#if event.description}
            <div class="description">
              <h2>About This Event</h2>
              <div class="prose">
                {@html event.description}
              </div>
            </div>
          {/if}

          <!-- Tags -->
          {#if event.tags?.length > 0}
            <div class="tags-section">
              {#each event.tags as tag}
                <span class="tag">{tag}</span>
              {/each}
            </div>
          {/if}
        </div>

        <!-- Sidebar -->
        <aside class="sidebar">
          <!-- Registration Card -->
          <div class="reg-card">
            {#if isPast}
              <div class="past-notice">
                <Check class="w-6 h-6" />
                <p>This event has ended</p>
                {#if event.registrationCount > 0}
                  <span>{event.registrationCount} people attended</span>
                {/if}
              </div>
            {:else}
              <!-- Tickets -->
              {#if event.ticketTypes && event.ticketTypes.length > 0}
                <h3><Ticket class="w-5 h-5" /> Tickets</h3>
                <div class="tickets">
                  {#each event.ticketTypes as ticket}
                    <div class="ticket-row">
                      <div class="ticket-info">
                        <span class="ticket-name">{ticket.name}</span>
                        {#if ticket.quantity}
                          <span class="ticket-avail"
                            >{ticket.quantity - ticket.soldCount} left</span
                          >
                        {/if}
                      </div>
                      <span class="ticket-price">
                        {ticket.price === 0 ? "Free" : `$${ticket.price}`}
                      </span>
                    </div>
                  {/each}
                </div>
              {:else}
                <p class="free-notice">Free Event</p>
              {/if}

              {#if event.registrationRequired}
                <button class="btn-register" disabled={isFull}>
                  {isFull ? "Sold Out" : "Register Now"}
                </button>

                {#if event.registrationDeadline}
                  <p class="deadline">
                    Registration closes {new Date(
                      event.registrationDeadline,
                    ).toLocaleDateString()}
                  </p>
                {/if}
              {/if}
            {/if}
          </div>

          <!-- Details Card -->
          <div class="details-card">
            <h3>Event Details</h3>

            <div class="detail-row">
              <Calendar class="w-5 h-5" />
              <div>
                <p class="detail-label">Date & Time</p>
                <p class="detail-value">
                  {formatFullDate(event.startDate, event.allDay)}
                </p>
                {#if event.endDate}
                  <p class="detail-sub">
                    to {formatFullDate(event.endDate, event.allDay)}
                  </p>
                {/if}
              </div>
            </div>

            {#if event.locationName || event.locationAddress}
              <div class="detail-row">
                <MapPin class="w-5 h-5" />
                <div>
                  <p class="detail-label">Location</p>
                  <p class="detail-value">{event.locationName}</p>
                  {#if event.locationAddress}
                    <p class="detail-sub">{event.locationAddress}</p>
                  {/if}
                </div>
              </div>
            {/if}

            {#if event.locationUrl}
              <div class="detail-row">
                <Video class="w-5 h-5" />
                <div>
                  <p class="detail-label">Online</p>
                  <a
                    href={event.locationUrl}
                    target="_blank"
                    class="detail-link"
                  >
                    Join Online <ExternalLink class="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            {/if}
          </div>

          <!-- Actions -->
          <div class="actions">
            <button on:click={addToCalendar} class="action-btn">
              <Calendar class="w-4 h-4" />
              Add to Calendar
            </button>
            <button on:click={share} class="action-btn">
              <Share2 class="w-4 h-4" />
              Share
            </button>
          </div>
        </aside>
      </div>
    </main>
  {/if}
</div>

<style>
  .event-page {
    min-height: 100vh;
    background: #f8fafc;
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1.5rem;
  }

  .loading,
  .error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    color: #6b7280;
  }

  .error-state h2 {
    margin: 1rem 0;
    color: #374151;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.25rem;
    background: #8b5cf6;
    color: white;
    border-radius: 0.5rem;
    text-decoration: none;
    margin-top: 1rem;
  }

  /* Hero */
  .event-hero {
    background-size: cover;
    background-position: center;
    min-height: 400px;
    position: relative;
  }

  .hero-overlay {
    background: linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0.3),
      rgba(0, 0, 0, 0.8)
    );
    min-height: 400px;
    padding: 2rem 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    color: white;
  }

  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    border-radius: 0.5rem;
    color: white;
    text-decoration: none;
    margin-bottom: 1.5rem;
    font-size: 0.875rem;
  }

  .event-status {
    display: flex;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .status,
  .event-type {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.375rem 0.875rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .status.upcoming {
    background: #22c55e;
  }
  .status.past {
    background: #6b7280;
  }
  .status.full {
    background: #ef4444;
  }

  .event-type {
    background: rgba(255, 255, 255, 0.2);
  }
  .event-type.virtual {
    background: rgba(37, 99, 235, 0.8);
  }
  .event-type.hybrid {
    background: rgba(124, 58, 237, 0.8);
  }

  .event-hero h1 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    line-height: 1.2;
  }

  .event-quick-info {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .info-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1rem;
    opacity: 0.9;
  }

  /* Content Layout */
  .content-layout {
    display: grid;
    grid-template-columns: 1fr 380px;
    gap: 2rem;
    padding: 2rem 0 4rem;
  }

  .main-content {
    min-width: 0;
  }

  .lead {
    font-size: 1.25rem;
    color: #374151;
    line-height: 1.6;
    margin-bottom: 2rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .description h2 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #111827;
    margin-bottom: 1rem;
  }

  .prose {
    font-size: 1rem;
    line-height: 1.75;
    color: #374151;
  }

  .tags-section {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid #e5e7eb;
  }

  .tag {
    padding: 0.375rem 0.875rem;
    background: #f3f4f6;
    border-radius: 9999px;
    font-size: 0.875rem;
    color: #6b7280;
  }

  /* Sidebar */
  .sidebar {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .reg-card,
  .details-card {
    background: white;
    border-radius: 1rem;
    padding: 1.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .reg-card h3,
  .details-card h3 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1rem;
    font-weight: 600;
    color: #111827;
    margin-bottom: 1rem;
  }

  .past-notice {
    text-align: center;
    color: #6b7280;
    padding: 1rem;
  }

  .past-notice :global(svg) {
    margin: 0 auto 0.5rem;
    color: #22c55e;
  }

  .free-notice {
    font-size: 1.5rem;
    font-weight: 700;
    color: #22c55e;
    text-align: center;
    margin-bottom: 1rem;
  }

  .tickets {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .ticket-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem;
    background: #f9fafb;
    border-radius: 0.5rem;
  }

  .ticket-name {
    font-weight: 500;
    color: #111827;
  }

  .ticket-avail {
    font-size: 0.75rem;
    color: #6b7280;
    display: block;
  }

  .ticket-price {
    font-weight: 700;
    color: #8b5cf6;
  }

  .btn-register {
    width: 100%;
    padding: 1rem;
    background: linear-gradient(135deg, #8b5cf6, #a855f7);
    color: white;
    border-radius: 0.75rem;
    font-size: 1rem;
    font-weight: 600;
    transition: all 0.2s;
  }

  .btn-register:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(139, 92, 246, 0.4);
  }

  .btn-register:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .deadline {
    text-align: center;
    font-size: 0.75rem;
    color: #9ca3af;
    margin-top: 0.75rem;
  }

  .detail-row {
    display: flex;
    gap: 1rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid #f3f4f6;
  }

  .detail-row:last-child {
    border-bottom: none;
  }

  .detail-row :global(svg) {
    color: #8b5cf6;
    flex-shrink: 0;
  }

  .detail-label {
    font-size: 0.75rem;
    color: #9ca3af;
    text-transform: uppercase;
    font-weight: 500;
  }

  .detail-value {
    font-weight: 600;
    color: #111827;
  }

  .detail-sub {
    font-size: 0.875rem;
    color: #6b7280;
  }

  .detail-link {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: #8b5cf6;
    font-weight: 500;
    text-decoration: none;
  }

  .actions {
    display: flex;
    gap: 0.75rem;
  }

  .action-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 0.75rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
    transition: all 0.2s;
  }

  .action-btn:hover {
    background: #f9fafb;
    border-color: #d1d5db;
  }

  /* Responsive */
  @media (max-width: 900px) {
    .content-layout {
      grid-template-columns: 1fr;
    }

    .event-hero h1 {
      font-size: 1.75rem;
    }
  }
</style>
