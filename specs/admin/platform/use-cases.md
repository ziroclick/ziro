# Platform Admin Dashboard Use Cases

## Use Case 1: View Platform Statistics and Organizations
**As a** Platform Administrator
**I want** to view real-time statistics and a list of all organizations
**So that** I can monitor platform health, user growth, and organization activity

### Acceptance Criteria
- [ ] Given the platform is initialized, when the dashboard loads, then statistics and organization lists are displayed
- [ ] Error: If data fetch fails, display a user-friendly error message with the specific error
- [ ] Edge: If no organizations exist, display "No organizations found" message with appropriate styling

## Error States
- Network error: Display "Failed to load data" with error message and retry button
- Validation error: Display "Invalid data format" with specific error details
- Auth error: Redirect to login or display "Unauthorized" message with appropriate permissions handling
- Empty state: Show "No organizations found" when organizations array is empty

CODE:
```svelte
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

    // Add this function to handle organization actions
    function handleOrganizationAction(orgId: string, action: string) {
        switch (action) {
            case 'view':
                goto(`/platform/organizations/${orgId}`);
                break;
            // Add other actions as needed
        }
    }
</script>

<div class="platform-dashboard">
    <header>
        <h1>Platform Admin</h1>
        <p class="subtitle">Manage all organizations</p>
    </header>

    {#if loading}
        <div class="loading">
            <div class="spinner"></div>
            <p>Loading platform data...</p>
        </div>
    {:else if error}
        <div class="error">
            <p>⚠️ Error: {error}</p>
            <button on:click={() => window.location.reload()}>
                Retry
            </button>
        </div>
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
                <button class="btn btn-primary" on:click={() => goto('/platform/organizations/new')}>
                    Add New Organization
                </button>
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
                                    <div class="actions">
                                        <button
                                            class="btn-sm btn-primary"
                                            on:click={() =>
                                                goto(`/platform/organizations/${org.id}`)
                                            }
                                        >
                                            View
                                        </button>
                                        <button
                                            class="btn-sm btn-secondary"
                                            on:click={() =>
                                                goto(`/platform/organizations/${org.id}/edit`)
                                            }
                                        >
                                            Edit
                                        </button>
                                        <button
                                            class="btn-sm btn-danger"
                                            on:click={() =>
                                                goto(`/platform/organizations/${org.id}/delete`)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        {:else}
                            <tr>
                                <td colspan="5" class="empty">
                                    <p>No organizations found. <a href="/platform/organizations/new">Create your first organization</a></p>
                                </td>
                            </tr>
                    </tbody>
                </table>
            </div>
        </div>
</div>
```