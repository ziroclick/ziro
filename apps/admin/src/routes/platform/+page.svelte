<script lang="ts">
    import { onMount } from "svelte";
    import { platformStore } from "$lib/stores/platform";
    import { goto } from "$app/navigation";

    let loading = true;
    let error = "";

    $: organizations = $platformStore.organizations;
    $: stats = $platformStore.stats;

    onMount(async () => {
        try {
            await platformStore.fetchStats();
            await platformStore.fetchOrganizations();
        } catch (e: any) {
            error = e.message || "Failed to load data";
        } finally {
            loading = false;
        }
    });

    function formatDate(dateString: string) {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }
</script>

<div class="platform-dashboard">
    <header>
        <h1>Platform Admin</h1>
        <p class="subtitle">Manage all organizations</p>
    </header>

    {#if loading}
        <div class="loading">Loading...</div>
    {:else if error}
        <div class="error">{error}</div>
    {:else}
        <!-- Stats Overview -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-label">Total Organizations</div>
                <div class="stat-value">{stats.totalOrganizations || 0}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Active</div>
                <div class="stat-value success">
                    {stats.activeOrganizations || 0}
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Inactive</div>
                <div class="stat-value muted">
                    {stats.inactiveOrganizations || 0}
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Total Users</div>
                <div class="stat-value">{stats.totalUsers || 0}</div>
            </div>
        </div>

        <!-- Organizations List -->
        <div class="section">
            <div class="section-header">
                <h2>Organizations</h2>
            </div>

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Plan</th>
                            <th>Status</th>
                            <th>Created</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each organizations as org}
                            <tr>
                                <td>
                                    <a
                                        href="/platform/organizations/{org.id}"
                                        class="org-link"
                                    >
                                        {org.name}
                                    </a>
                                </td>
                                <td>
                                    <span class="badge {org.plan}"
                                        >{org.plan}</span
                                    >
                                </td>
                                <td>
                                    <span class="status {org.status}"
                                        >{org.status}</span
                                    >
                                </td>
                                <td>{formatDate(org.createdAt)}</td>
                                <td>
                                    <button
                                        class="btn-sm"
                                        on:click={() =>
                                            goto(
                                                `/platform/organizations/${org.id}`,
                                            )}
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        {:else}
                            <tr>
                                <td colspan="5" class="empty"
                                    >No organizations found</td
                                >
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        </div>
    {/if}
</div>

<style>
    .platform-dashboard {
        padding: 1.5rem;
    }

    header {
        margin-bottom: 2rem;
    }

    h1 {
        font-size: 2rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.95);
        margin: 0;
    }

    .subtitle {
        color: rgba(255, 255, 255, 0.6);
        margin: 0.5rem 0 0;
    }

    .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
    }

    .stat-card {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        padding: 1.25rem;
    }

    .stat-label {
        font-size: 0.875rem;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 0.5rem;
    }

    .stat-value {
        font-size: 2rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.95);
    }

    .stat-value.success {
        color: #10b981;
    }

    .stat-value.muted {
        color: rgba(255, 255, 255, 0.4);
    }

    .section {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        overflow: hidden;
    }

    .section-header {
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .section-header h2 {
        font-size: 1.125rem;
        font-weight: 600;
        margin: 0;
        color: rgba(255, 255, 255, 0.95);
    }

    .table-container {
        overflow-x: auto;
    }

    table {
        width: 100%;
        border-collapse: collapse;
    }

    thead {
        background: rgba(0, 0, 0, 0.2);
    }

    th {
        padding: 1rem 1.5rem;
        text-align: left;
        font-size: 0.875rem;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.7);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    td {
        padding: 1rem 1.5rem;
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        color: rgba(255, 255, 255, 0.85);
    }

    .org-link {
        color: #60a5fa;
        text-decoration: none;
        font-weight: 500;
    }

    .org-link:hover {
        text-decoration: underline;
    }

    .badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 4px;
        font-size: 0.875rem;
        font-weight: 500;
        text-transform: capitalize;
    }

    .badge.free {
        background: rgba(148, 163, 184, 0.1);
        color: #94a3b8;
    }

    .badge.starter {
        background: rgba(59, 130, 246, 0.1);
        color: #60a5fa;
    }

    .badge.pro {
        background: rgba(168, 85, 247, 0.1);
        color: #a78bfa;
    }

    .badge.business,
    .badge.agency {
        background: rgba(251, 191, 36, 0.1);
        color: #fbbf24;
    }

    .status {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 4px;
        font-size: 0.875rem;
        font-weight: 500;
    }

    .status.active {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
    }

    .status.inactive {
        background: rgba(148, 163, 184, 0.1);
        color: #94a3b8;
    }

    .btn-sm {
        padding: 0.5rem 1rem;
        background: rgba(59, 130, 246, 0.1);
        border: 1px solid rgba(59, 130, 246, 0.3);
        border-radius: 6px;
        color: #60a5fa;
        font-size: 0.875rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
    }

    .btn-sm:hover {
        background: rgba(59, 130, 246, 0.2);
        border-color: rgba(59, 130, 246, 0.5);
    }

    .loading,
    .error,
    .empty {
        padding: 3rem;
        text-align: center;
        color: rgba(255, 255, 255, 0.6);
    }

    .error {
        color: #f87171;
    }
</style>
