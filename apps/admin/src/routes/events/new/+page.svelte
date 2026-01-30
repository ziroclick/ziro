<script lang="ts">
  import { goto } from "$app/navigation";
  import {
    Calendar,
    ArrowLeft,
    Save,
    MapPin,
    Video,
    Globe,
    Clock,
    Users,
    Image as ImageIcon,
    Plus,
    X,
    Loader2,
    DollarSign,
  } from "lucide-svelte";
  import { api } from "$lib/api/client";
  import { toastStore } from "$lib/stores/toast";

  // Form state
  let title = "";
  let slug = "";
  let shortDescription = "";
  let description = "";
  let startDate = "";
  let startTime = "09:00";
  let endDate = "";
  let endTime = "10:00";
  let allDay = false;
  let timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let locationType: "physical" | "virtual" | "hybrid" = "physical";
  let locationName = "";
  let locationAddress = "";
  let locationUrl = "";
  let featuredImage = "";
  let capacity: number | null = null;
  let registrationRequired = true;
  let registrationDeadline = "";
  let status: "draft" | "published" = "draft";
  let tags: string[] = [];
  let ticketTypes: Array<{
    name: string;
    price: number;
    currency: string;
    quantity: number | null;
  }> = [];

  // UI State
  let isSaving = false;
  let newTag = "";
  let autoSlug = true;

  // Timezones (common ones)
  const timezones = [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Mexico_City",
    "America/Buenos_Aires",
    "Europe/London",
    "Europe/Paris",
    "Europe/Madrid",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Australia/Sydney",
    "UTC",
  ];

  // Generate slug
  function generateSlug(text: string): string {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  $: if (autoSlug && title) {
    slug = generateSlug(title);
  }

  // Add ticket type
  function addTicketType() {
    ticketTypes = [
      ...ticketTypes,
      { name: "", price: 0, currency: "USD", quantity: null },
    ];
  }

  function removeTicketType(index: number) {
    ticketTypes = ticketTypes.filter((_, i) => i !== index);
  }

  // Tags
  function addTag() {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      tags = [...tags, newTag.trim()];
      newTag = "";
    }
  }

  function removeTag(tag: string) {
    tags = tags.filter((t) => t !== tag);
  }

  // Save
  async function handleSave() {
    if (!title.trim()) {
      toastStore.error("Title is required");
      return;
    }

    if (!startDate) {
      toastStore.error("Start date is required");
      return;
    }

    isSaving = true;

    try {
      const startDateTime = allDay
        ? `${startDate}T00:00:00`
        : `${startDate}T${startTime}:00`;
      const endDateTime = endDate
        ? allDay
          ? `${endDate}T23:59:59`
          : `${endDate}T${endTime}:00`
        : null;

      const payload = {
        title: title.trim(),
        slug,
        shortDescription: shortDescription.trim() || undefined,
        description: description.trim() || undefined,
        startDate: startDateTime,
        endDate: endDateTime,
        allDay,
        timezone,
        locationType,
        locationName: locationName.trim() || undefined,
        locationAddress: locationAddress.trim() || undefined,
        locationUrl: locationUrl.trim() || undefined,
        featuredImage: featuredImage.trim() || undefined,
        capacity: capacity || undefined,
        registrationRequired,
        registrationDeadline: registrationDeadline
          ? `${registrationDeadline}T23:59:59`
          : undefined,
        status,
        tags: tags.filter(Boolean),
        ticketTypes: ticketTypes
          .filter((t) => t.name.trim())
          .map((t) => ({
            id: `tkt_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 4)}`,
            ...t,
            soldCount: 0,
          })),
      };

      const response = await api.post<{
        success: boolean;
        event: { id: string };
      }>("/events", payload);

      if (response.success) {
        toastStore.success("Event created!");
        goto("/events");
      }
    } catch (error) {
      console.error("Save error:", error);
      toastStore.error("Failed to save event");
    } finally {
      isSaving = false;
    }
  }
</script>

<svelte:head>
  <title>New Event | ZIRO Admin</title>
</svelte:head>

<div class="max-w-4xl mx-auto">
  <!-- Header -->
  <header class="mb-8">
    <div class="flex items-center gap-4">
      <a
        href="/events"
        class="p-2 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft class="w-5 h-5" />
      </a>
      <div class="flex-1">
        <h1 class="text-2xl font-bold text-[var(--text-primary)]">New Event</h1>
        <p class="text-sm text-[var(--text-secondary)]">
          Create a new event for your calendar
        </p>
      </div>
      <div class="flex items-center gap-3">
        <select
          bind:value={status}
          class="px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg text-sm"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <button class="btn-primary" disabled={isSaving} on:click={handleSave}>
          {#if isSaving}
            <Loader2 class="w-4 h-4 animate-spin" />
          {:else}
            <Save class="w-4 h-4" />
          {/if}
          <span>Save Event</span>
        </button>
      </div>
    </div>
  </header>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <!-- Main Content -->
    <div class="lg:col-span-2 space-y-6">
      <!-- Basic Info -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Event Details
        </h2>
        <div class="space-y-4">
          <div>
            <label
              for="event-title"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Title *</label
            >
            <input
              id="event-title"
              type="text"
              bind:value={title}
              placeholder="Event title"
              class="input-field"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label
                for="event-slug"
                class="text-sm font-medium text-[var(--text-secondary)]"
                >URL Slug</label
              >
              <label
                class="flex items-center gap-2 text-xs text-[var(--text-tertiary)]"
              >
                <input
                  id="event-auto-slug"
                  type="checkbox"
                  bind:checked={autoSlug}
                  class="rounded"
                />
                Auto
              </label>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-[var(--text-tertiary)]">/events/</span>
              <input
                id="event-slug"
                type="text"
                bind:value={slug}
                disabled={autoSlug}
                class="input-field flex-1 {autoSlug ? 'opacity-60' : ''}"
              />
            </div>
          </div>

          <div>
            <label
              for="event-short-desc"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Short Description</label
            >
            <input
              id="event-short-desc"
              type="text"
              bind:value={shortDescription}
              placeholder="Brief description"
              maxlength="200"
              class="input-field"
            />
          </div>

          <div>
            <label
              for="event-desc"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Full Description</label
            >
            <textarea
              id="event-desc"
              bind:value={description}
              placeholder="Event details..."
              rows="4"
              class="input-field resize-none"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Date & Time -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Date & Time
        </h2>
        <div class="space-y-4">
          <label class="flex items-center gap-3">
            <input type="checkbox" bind:checked={allDay} class="rounded" />
            <span class="text-sm text-[var(--text-secondary)]"
              >All-day event</span
            >
          </label>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label
                for="event-start-date"
                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                >Start Date *</label
              >
              <input
                id="event-start-date"
                type="date"
                bind:value={startDate}
                class="input-field"
              />
            </div>
            {#if !allDay}
              <div>
                <label
                  for="event-start-time"
                  class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                  >Start Time</label
                >
                <input
                  id="event-start-time"
                  type="time"
                  bind:value={startTime}
                  class="input-field"
                />
              </div>
            {/if}
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label
                for="event-end-date"
                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                >End Date</label
              >
              <input
                id="event-end-date"
                type="date"
                bind:value={endDate}
                min={startDate}
                class="input-field"
              />
            </div>
            {#if !allDay}
              <div>
                <label
                  for="event-end-time"
                  class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                  >End Time</label
                >
                <input
                  id="event-end-time"
                  type="time"
                  bind:value={endTime}
                  class="input-field"
                />
              </div>
            {/if}
          </div>

          <div>
            <label
              for="event-timezone"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Timezone</label
            >
            <select
              id="event-timezone"
              bind:value={timezone}
              class="input-field"
            >
              {#each timezones as tz}
                <option value={tz}>{tz}</option>
              {/each}
            </select>
          </div>
        </div>
      </div>

      <!-- Location -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Location
        </h2>
        <div class="space-y-4">
          <div class="grid grid-cols-3 gap-2">
            <button
              class="location-type {locationType === 'physical'
                ? 'selected'
                : ''}"
              on:click={() => (locationType = "physical")}
            >
              <MapPin class="w-5 h-5" />
              <span>In-Person</span>
            </button>
            <button
              class="location-type {locationType === 'virtual'
                ? 'selected'
                : ''}"
              on:click={() => (locationType = "virtual")}
            >
              <Video class="w-5 h-5" />
              <span>Virtual</span>
            </button>
            <button
              class="location-type {locationType === 'hybrid'
                ? 'selected'
                : ''}"
              on:click={() => (locationType = "hybrid")}
            >
              <Globe class="w-5 h-5" />
              <span>Hybrid</span>
            </button>
          </div>

          {#if locationType === "physical" || locationType === "hybrid"}
            <div>
              <label
                for="event-venue-name"
                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                >Venue Name</label
              >
              <input
                id="event-venue-name"
                type="text"
                bind:value={locationName}
                placeholder="e.g., Conference Center"
                class="input-field"
              />
            </div>
            <div>
              <label
                for="event-address"
                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                >Address</label
              >
              <input
                id="event-address"
                type="text"
                bind:value={locationAddress}
                placeholder="Full address"
                class="input-field"
              />
            </div>
          {/if}

          {#if locationType === "virtual" || locationType === "hybrid"}
            <div>
              <label
                for="event-meeting-url"
                class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                >Meeting URL</label
              >
              <input
                id="event-meeting-url"
                type="url"
                bind:value={locationUrl}
                placeholder="https://zoom.us/..."
                class="input-field"
              />
            </div>
          {/if}
        </div>
      </div>

      <!-- Tickets -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-semibold text-[var(--text-primary)]">
            Tickets
          </h2>
          <button
            class="text-sm text-violet-500 hover:text-violet-400"
            on:click={addTicketType}
          >
            <Plus class="w-4 h-4 inline" /> Add Ticket Type
          </button>
        </div>

        {#if ticketTypes.length === 0}
          <p class="text-sm text-[var(--text-tertiary)] text-center py-4">
            No tickets - free event
          </p>
        {:else}
          <div class="space-y-3">
            {#each ticketTypes as ticket, i}
              <div
                class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
              >
                <input
                  type="text"
                  bind:value={ticketTypes[i].name}
                  placeholder="Ticket name"
                  class="input-field flex-1"
                />
                <div class="flex items-center">
                  <span
                    class="px-2 py-2 bg-[var(--bg-card)] border border-[var(--border-default)] rounded-l-lg text-sm"
                    >$</span
                  >
                  <input
                    type="number"
                    bind:value={ticketTypes[i].price}
                    min="0"
                    step="0.01"
                    class="input-field w-24 rounded-l-none"
                  />
                </div>
                <input
                  type="number"
                  bind:value={ticketTypes[i].quantity}
                  placeholder="Qty"
                  min="1"
                  class="input-field w-20"
                />
                <button
                  class="p-2 text-[var(--text-tertiary)] hover:text-red-500"
                  on:click={() => removeTicketType(i)}
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <!-- Sidebar -->
    <div class="space-y-6">
      <!-- Featured Image -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Featured Image
        </h2>
        {#if featuredImage}
          <div class="relative aspect-video rounded-lg overflow-hidden mb-3">
            <img
              src={featuredImage}
              alt="Featured"
              class="w-full h-full object-cover"
            />
            <button
              class="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white"
              on:click={() => (featuredImage = "")}
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        {:else}
          <div
            class="aspect-video rounded-lg border-2 border-dashed border-[var(--border-default)] flex items-center justify-center mb-3"
          >
            <ImageIcon class="w-8 h-8 text-[var(--text-tertiary)]" />
          </div>
        {/if}
        <input
          type="url"
          bind:value={featuredImage}
          placeholder="Image URL..."
          class="input-field text-sm"
        />
      </div>

      <!-- Registration -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Registration
        </h2>
        <div class="space-y-4">
          <label class="flex items-center gap-3">
            <input
              type="checkbox"
              bind:checked={registrationRequired}
              class="rounded"
            />
            <span class="text-sm text-[var(--text-secondary)]"
              >Require registration</span
            >
          </label>

          <div>
            <label
              for="event-capacity"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Capacity</label
            >
            <input
              id="event-capacity"
              type="number"
              bind:value={capacity}
              min="1"
              placeholder="Unlimited"
              class="input-field"
            />
          </div>

          <div>
            <label
              for="event-reg-deadline"
              class="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
              >Registration Deadline</label
            >
            <input
              id="event-reg-deadline"
              type="date"
              bind:value={registrationDeadline}
              max={startDate}
              class="input-field"
            />
          </div>
        </div>
      </div>

      <!-- Tags -->
      <div class="card p-6">
        <h2 class="text-sm font-semibold text-[var(--text-primary)] mb-4">
          Tags
        </h2>
        <div class="flex flex-wrap gap-2 mb-3">
          {#each tags as tag}
            <span
              class="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-violet-500/10 text-violet-500 text-xs"
            >
              {tag}
              <button on:click={() => removeTag(tag)}>
                <X class="w-3 h-3" />
              </button>
            </span>
          {/each}
        </div>
        <div class="flex gap-2">
          <input
            type="text"
            bind:value={newTag}
            placeholder="Add tag..."
            class="input-field flex-1 text-sm"
            on:keydown={(e) =>
              e.key === "Enter" && (e.preventDefault(), addTag())}
          />
          <button class="btn-secondary" on:click={addTag}>
            <Plus class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .input-field {
    width: 100%;
    padding: 0.625rem 0.875rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: 0.5rem;
    color: var(--text-primary);
    font-size: 0.875rem;
  }

  .input-field:focus {
    outline: none;
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, #8b5cf6, #a855f7);
    color: white;
    font-weight: 600;
    font-size: 0.875rem;
    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.25);
  }

  .btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-secondary {
    padding: 0.625rem;
    border-radius: 0.5rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
  }

  .location-type {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    border-radius: 0.75rem;
    border: 2px solid var(--border-default);
    color: var(--text-tertiary);
    transition: all 0.2s;
  }

  .location-type:hover {
    border-color: var(--text-tertiary);
  }

  .location-type.selected {
    border-color: #8b5cf6;
    background: rgba(139, 92, 246, 0.05);
    color: #8b5cf6;
  }

  .location-type span {
    font-size: 0.75rem;
    font-weight: 500;
  }
</style>
