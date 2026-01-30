<script lang="ts">
    /**
     * ScheduleCard Component
     * Collapsible card for scheduling posts
     */
    import { createEventDispatcher } from "svelte";
    import { Calendar, ChevronUp, ChevronDown, Clock } from "lucide-svelte";

    export let scheduleDate = "";
    export let scheduleTime = "";

    let isExpanded = false;

    const dispatch = createEventDispatcher<{
        change: { date: string; time: string };
    }>();

    function handleChange() {
        dispatch("change", { date: scheduleDate, time: scheduleTime });
    }
</script>

<div class="card">
    <button class="header" on:click={() => (isExpanded = !isExpanded)}>
        <div class="header-left">
            <div class="icon-wrapper">
                <Calendar class="icon" />
            </div>
            <div>
                <span class="title">Schedule</span>
                <span class="subtitle"
                    >{scheduleDate ? "Scheduled" : "Publish now"}</span
                >
            </div>
        </div>
        {#if isExpanded}
            <ChevronUp class="chevron" />
        {:else}
            <ChevronDown class="chevron" />
        {/if}
    </button>

    {#if isExpanded}
        <div class="content">
            <div class="form-grid">
                <div class="form-group">
                    <label for="schedule-date" class="label">Date</label>
                    <input
                        id="schedule-date"
                        type="date"
                        bind:value={scheduleDate}
                        on:change={handleChange}
                        class="input"
                    />
                </div>
                <div class="form-group">
                    <label for="schedule-time" class="label">Time</label>
                    <input
                        id="schedule-time"
                        type="time"
                        bind:value={scheduleTime}
                        on:change={handleChange}
                        class="input"
                    />
                </div>
            </div>

            {#if scheduleDate}
                <div class="info-banner">
                    <Clock class="info-icon" />
                    <span class="info-text">
                        Will publish on {scheduleDate} at {scheduleTime ||
                            "00:00"}
                    </span>
                </div>
            {/if}
        </div>
    {/if}
</div>

<style>
    .card {
        background: var(--bg-card);
        border: 1px solid var(--border-default);
        border-radius: 1rem;
        overflow: hidden;
    }

    .header {
        width: 100%;
        padding: 1rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        text-align: left;
        background: transparent;
        border: none;
        cursor: pointer;
        transition: background 0.2s;
    }

    .header:hover {
        background: var(--bg-hover);
    }

    .header-left {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .icon-wrapper {
        width: 2rem;
        height: 2rem;
        border-radius: 0.5rem;
        background: rgba(59, 130, 246, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
    }

    :global(.icon-wrapper .icon) {
        width: 1rem;
        height: 1rem;
        color: #3b82f6;
    }

    .title {
        font-weight: 500;
        color: var(--text-primary);
    }

    .subtitle {
        font-size: 0.75rem;
        color: var(--text-tertiary);
        margin-left: 0.5rem;
    }

    :global(.chevron) {
        width: 1rem;
        height: 1rem;
        color: var(--text-tertiary);
    }

    .content {
        padding: 0 1rem 1rem;
        border-top: 1px solid var(--border-default);
    }

    .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
        margin-top: 1rem;
    }

    .form-group {
        display: flex;
        flex-direction: column;
    }

    .label {
        font-size: 0.6875rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-tertiary);
        margin-bottom: 0.5rem;
    }

    .input {
        width: 100%;
        padding: 0.5rem 0.75rem;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        border-radius: 0.5rem;
        font-size: 0.875rem;
        color: var(--text-primary);
    }

    .input:focus {
        outline: none;
        border-color: #8b5cf6;
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    .info-banner {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.75rem;
        padding: 0.75rem;
        background: rgba(59, 130, 246, 0.1);
        border-radius: 0.5rem;
    }

    :global(.info-icon) {
        width: 1rem;
        height: 1rem;
        color: #3b82f6;
    }

    .info-text {
        font-size: 0.875rem;
        color: #2563eb;
    }
</style>
