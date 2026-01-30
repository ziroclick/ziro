```svelte
            <!-- Backend Modules Health -->
            <div class="category-card">
                <div class="category-header">
                    <h2>Backend Modules</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.modules.backend.score,
                        )}20; color: {getStatusColor(healthData.modules.backend.score)}"
                    >
                        {healthData.modules.backend.score}%
                    </span>
                </div>
                <div class="checks-list">
                    {#each healthData.modules.backend.items as item}
                        <div
                            class="check-item {item.status === 'healthy' ? 'pass' : 'fail'}"
                        >
                            <span class="check-icon">{item.status === 'healthy' ? "✓" : "✗"}</span>
                            <span>{item.name}</span>
                            <span class="score" style="color: {getStatusColor(item.status)}">
                                {item.score}%
                            </span>
                        </div>
                    {/each}
                </div>
            </div>

            <!-- Frontend Alignment -->
            <div class="category-card">
                <div class="category-header">
                    <h2>Frontend-Backend Alignment</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.alignment.score,
                        )}20; color: {getStatusColor(healthData.alignment.score)}"
                    >
                        {healthData.alignment.score}%
                    </span>
                </div>
                <div class="checks-list">
                    <div
                        class="check-item {healthData.alignment.status === 'aligned' ? 'pass' : 'fail'}"
                    >
                        <span class="check-icon">{healthData.alignment.status === 'aligned' ? "✓" : "✗"}</span>
                        <span>Feature Matrix Alignment</span>
                        <span class="score" style="color: {getStatusColor(healthData.alignment.status)}">
                            {healthData.alignment.score}%
                        </span>
                    </div>
                    <div
                        class="check-item {healthData.alignment.status === 'aligned' ? 'pass' : 'fail'}"
                    >
                        <span class="check-icon">{healthData.alignment.status === 'aligned' ? "✓" : "✗"}</span>
                        <span>Admin UI vs Backend</span>
                        <span class="score" style="color: {getStatusColor(healthData.alignment.status)}">
                            {healthData.alignment.adminUI.score}%
                        </span>
                    </div>
                    <div
                        class="check-item {healthData.alignment.status === 'aligned' ? 'pass' : 'fail'}"
                    >
                        <span class="check-icon">{healthData.alignment.status === 'aligned' ? "✓" : "✗"}</span>
                        <span>Public Site vs Backend</span>
                        <span class="score" style="color: {getStatusColor(healthData.alignment.status)}">
                            {healthData.alignment.publicSite.score}%
                        </span>
                    </div>
                </div>
            </div>

            <!-- Critical Issues -->
            <div class="category-card">
                <div class="category-header">
                    <h2>Critical Issues</h2>
                    <span
                        class="badge"
                        style="background: {getStatusColor(
                            healthData.issues.critical.score,
                        )}20; color: {getStatusColor(healthData.issues.critical.score)}"
                    >
                        {healthData.issues.critical.score}%
                    </span>
                </div>
                <div class="checks-list">
                    {#each healthData.issues.critical.items as issue}
                        <div class="check-item fail">
                            <span class="check-icon">✗</span>
                            <span>{issue.title}</span>
                            <span class="score" style="color: #ef4444">
                                {issue.score}%
                            </span>
                        </div>
                    {/each}
                </div>
            </div>

            <!-- Upcoming Tasks -->
            <div class="category-card">
                <div class="category-header">
                    <h2>Next Steps</h2>
                    <span
                        class="badge"
                        style="background: #f3f4f6; color: #6b7280"
                    >
                        Pending
                    </span>
                </div>
                <div class="checks-list">
                    {#each healthData.nextSteps as step}
                        <div class="check-item pending">
                            <span class="check-icon">⏳</span>
                            <span>{step.title}</span>
                            <span class="score" style="color: #6b7280">
                                {step.status}
                            </span>
                        </div>
                    {/each}
                </div>
            </div>
        </div>
    {:else}
        <div class="error">No health data available. Please try again.</div>
    {/if}
</div>

<style>
    .health-dashboard {
        max-width: 1200px;
        margin: 0 auto;
        padding: 20px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', sans-serif;
    }

    header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 30px;
        padding-bottom: 15px;
        border-bottom: 1px solid #e5e7eb;
    }

    h1 {
        color: #1f2937;
        font-size: 2.5rem;
        font-weight: 700;
    }

    .btn-refresh {
        padding: 8px 16px;
        background-color: #3b82f6;
        color: white;
        border: none;
        border-radius: 6px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s;
    }

    .btn-refresh:disabled {
        background-color: #6b7280;
        cursor: not-allowed;
    }

    .loading, .error {
        text-align: center;
        padding: 40px;
        font-size: 1.2rem;
        color: #6b7280;
    }

    .error {
        color: #ef4444;
    }

    .score-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 20px;
        margin-bottom: 30px;
        background: #f9fafb;
        border-radius: 12px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }

    .score-circle {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 15px;
        position: relative;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }

    .score-circle::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        z-index: 0;
    }

    .score-value {
        font-size: 2.5rem;
        font-weight: 700;
        color: #1f2937;
    }

    .score-label {
        font-size: 0.875rem;
        color: #6b7280;
    }

    .score-status {
        font-size: 1.25rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.025em;
    }

    .categories-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 20px;
        margin-top: 20px;
    }

    .category-card {
        background: #f9fafb;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        transition: transform 0.2s;
    }

    .category-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05);
    }

    .category-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
    }

    .category-header h2 {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
    }

    .badge {
        padding: 6px 12px;
        border-radius: 6px;
        font-weight: 600;
        font-size: 0.875rem;
        display: inline-block;
    }

    .checks-list {
        list-style: none;
        padding: 0;
        margin: 0;
    }

    .check-item {
        display: flex;
        align-items: center;