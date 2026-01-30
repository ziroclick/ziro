<script lang="ts">
    import { onMount } from "svelte";

    let loading = true;
    let error = "";
    let healthData: any = null;

    onMount(async () => {
        await fetchHealth();
    });

    async function fetchHealth() {
        loading = true;
        error = "";

        try {
            const response = await fetch("/api/health/overview", {
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Failed to fetch health data");
            }

            const result = await response.json();
            healthData = result.data;
        } catch (e: any) {
            error = e.message || "Failed to load health data";
        } finally {
            loading = false;
        }
    }

    function getStatusColor(status: string) {
        switch (status) {
            case "healthy":
            case "good":
            case "fast":
                return "#10b981";
            case "warning":
            case "moderate":
                return "#f59e0b";
            case "critical":
            case "degraded":
            case "slow":
                return "#ef4444";
            default:
                return "#94a3b8";
        }
    }

    function getScoreColor(score: number) {
        if (score >= 80) return "#10b981";
        if (score >= 50) return "#f59e0b";
        return "#ef4444";
    }
</script>

<div class="health-dashboard">
    <header>
        <h1>Site Health</h1>
        <button class="btn-refresh" on:click={fetchHealth} disabled={loading}>
            {loading ? "Checking..." : "Refresh"}
        </button>
    </header>

    {#if loading && !healthData}
        <div class="loading">Checking site health...</div>
    {:else if error}
        <div class="error">{error}</div>
    {:else if healthData}
        <!-- Overall Score -->
        <div class="score-card">
            <div
                class="score-circle"
                style="--score-color: {getScoreColor(healthData.overallScore)}"
            >
                <div class="score-value">{healthData.overallScore}</div>
                <div class="score-label">Overall Health</div>
            </div>
            <div
                class="score-status"
                style="color: {getStatusColor(healthData.status)}"
            >
                {healthData.status.toUpperCase()}
            </div>
        </div>

        <!-- Health Categories -->
        <div class="categories-grid">
            <!-- System Health -->
            <div class="category-card">
                <div class="category-header">
                    <h2>System</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.system.status,
                        )}20; color: {getStatusColor(healthData.system.status)}"
                    >
                        {healthData.system.score}%
                    </span>
                </div>
                <div class="checks-list">
                    <div
                        class="check-item {healthData.system.checks.database
                            ? 'pass'
                            : 'fail'}"
                    >
                        <span class="check-icon"
                            >{healthData.system.checks.database
                                ? "✓"
                                : "✗"}</span
                        >
                        <span>Database</span>
                    </div>
                    <div
                        class="check-item {healthData.system.checks.storage
                            ? 'pass'
                            : 'fail'}"
                    >
                        <span class="check-icon"
                            >{healthData.system.checks.storage
                                ? "✓"
                                : "✗"}</span
                        >
                        <span>Storage</span>
                    </div>
                    <div
                        class="check-item {healthData.system.checks.api
                            ? 'pass'
                            : 'fail'}"
                    >
                        <span class="check-icon"
                            >{healthData.system.checks.api ? "✓" : "✗"}</span
                        >
                        <span>API</span>
                    </div>
                </div>
            </div>

            <!-- SEO Health -->
            <div class="category-card">
                <div class="category-header">
                    <h2>SEO</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.seo.status,
                        )}20; color: {getStatusColor(healthData.seo.status)}"
                    >
                        {healthData.seo.score}%
                    </span>
                </div>
                {#if healthData.seo.issues.length > 0}
                    <div class="issues-list">
                        {#each healthData.seo.issues.slice(0, 3) as issue}
                            <div class="issue-item">
                                <span class="issue-icon">⚠</span>
                                <span>{issue}</span>
                            </div>
                        {/each}
                    </div>
                {:else}
                    <div class="success-message">All SEO checks passed</div>
                {/if}
            </div>

            <!-- Performance -->
            <div class="category-card">
                <div class="category-header">
                    <h2>Performance</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.performance.status,
                        )}20; color: {getStatusColor(
                            healthData.performance.status,
                        )}"
                    >
                        {healthData.performance.status}
                    </span>
                </div>
                <div class="metrics-list">
                    <div class="metric-item">
                        <span class="metric-label">DB Response</span>
                        <span class="metric-value"
                            >{healthData.performance.dbResponseTime}ms</span
                        >
                    </div>
                    <div class="metric-item">
                        <span class="metric-label">24h Requests</span>
                        <span class="metric-value"
                            >{healthData.performance.metrics
                                .totalRequests}</span
                        >
                    </div>
                </div>
            </div>

            <!-- Security -->
            <div class="category-card">
                <div class="category-header">
                    <h2>Security</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.security.status,
                        )}20; color: {getStatusColor(
                            healthData.security.status,
                        )}"
                    >
                        {healthData.security.score}%
                    </span>
                </div>
                {#if healthData.security.issues.length > 0}
                    <div class="issues-list">
                        {#each healthData.security.issues.slice(0, 3) as issue}
                            <div class="issue-item">
                                <span class="issue-icon">🔒</span>
                                <span>{issue}</span>
                            </div>
                        {/each}
                    </div>
                {:else}
                    <div class="success-message">No security issues found</div>
                {/if}
            </div>
        </div>

        <!-- Recommendations -->
        {#if healthData.seo.recommendations.length > 0 || healthData.security.recommendations.length > 0}
            <div class="recommendations-section">
                <h2>Recommendations</h2>
                <div class="recommendations-list">
                    {#each [...healthData.seo.recommendations, ...healthData.security.recommendations].slice(0, 5) as recommendation}
                        <div class="recommendation-item">
                            <span class="rec-icon">💡</span>
                            <span>{recommendation}</span>
                        </div>
                    {/each}
                </div>
            </div>
        {/if}

        <div class="last-checked">
            Last checked: {new Date(healthData.lastChecked).toLocaleString()}
        </div>
    {/if}
</div>

<style>
    .health-dashboard {
        padding: 1.5rem;
        max-width: 1400px;
        margin: 0 auto;
    }

    header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }

    h1 {
        font-size: 2rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.95);
        margin: 0;
    }

    .btn-refresh {
        padding: 0.625rem 1.25rem;
        background: rgba(59, 130, 246, 0.1);
        border: 1px solid rgba(59, 130, 246, 0.3);
        border-radius: 8px;
        color: #60a5fa;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
    }

    .btn-refresh:hover:not(:disabled) {
        background: rgba(59, 130, 246, 0.2);
        border-color: rgba(59, 130, 246, 0.5);
    }

    .btn-refresh:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .score-card {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 2rem;
        text-align: center;
        margin-bottom: 2rem;
    }

    .score-circle {
        display: inline-block;
        margin-bottom: 1rem;
    }

    .score-value {
        font-size: 4rem;
        font-weight: 700;
        color: var(--score-color);
        line-height: 1;
    }

    .score-label {
        font-size: 0.875rem;
        color: rgba(255, 255, 255, 0.6);
        margin-top: 0.5rem;
    }

    .score-status {
        font-size: 1.25rem;
        font-weight: 600;
        letter-spacing: 0.05em;
    }

    .categories-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }

    .category-card {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 1.5rem;
    }

    .category-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.25rem;
    }

    .category-header h2 {
        font-size: 1.125rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.95);
        margin: 0;
    }

    .badge {
        padding: 0.375rem 0.875rem;
        border-radius: 6px;
        font-size: 0.875rem;
        font-weight: 600;
    }

    .checks-list,
    .issues-list,
    .metrics-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .check-item,
    .issue-item,
    .metric-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.625rem;
        background: rgba(0, 0, 0, 0.2);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.85);
        font-size: 0.875rem;
    }

    .check-item.pass .check-icon {
        color: #10b981;
    }

    .check-item.fail .check-icon {
        color: #ef4444;
    }

    .check-icon,
    .issue-icon {
        font-weight: 700;
        font-size: 1.125rem;
    }

    .issue-icon {
        color: #f59e0b;
    }

    .metric-item {
        justify-content: space-between;
    }

    .metric-label {
        color: rgba(255, 255, 255, 0.6);
    }

    .metric-value {
        font-weight: 600;
        color: rgba(255, 255, 255, 0.95);
    }

    .success-message {
        padding: 1rem;
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid rgba(16, 185, 129, 0.2);
        border-radius: 6px;
        color: #10b981;
        text-align: center;
        font-size: 0.875rem;
    }

    .recommendations-section {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 2rem;
    }

    .recommendations-section h2 {
        font-size: 1.125rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.95);
        margin: 0 0 1.25rem;
    }

    .recommendations-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .recommendation-item {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        padding: 0.875rem;
        background: rgba(245, 158, 11, 0.05);
        border: 1px solid rgba(245, 158, 11, 0.1);
        border-radius: 6px;
        color: rgba(255, 255, 255, 0.85);
        font-size: 0.875rem;
        line-height: 1.5;
    }

    .rec-icon {
        font-size: 1.125rem;
        flex-shrink: 0;
    }

    .last-checked {
        text-align: center;
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.875rem;
        padding: 1rem 0;
    }

    .loading,
    .error {
        padding: 3rem;
        text-align: center;
        color: rgba(255, 255, 255, 0.6);
    }

    .error {
        color: #f87171;
    }
</style>
