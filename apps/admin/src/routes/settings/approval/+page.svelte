<script lang="ts">
    import { onMount } from "svelte";
    import { api } from "$lib/api/client";
    import {
        ShieldCheck,
        Save,
        Users,
        Settings,
        ArrowLeft,
        Loader2,
        Info,
    } from "lucide-svelte";
    import { toastStore } from "$lib/stores/toast";

    interface ApprovalSettings {
        auto_approve_all: boolean;
        platforms_requiring_approval: string[];
        approvers: string[];
    }

    interface TeamMember {
        id: string;
        name: string;
        email: string;
        role: string;
    }

    let settings: ApprovalSettings = {
        auto_approve_all: false,
        platforms_requiring_approval: [],
        approvers: [],
    };

    let teamMembers: TeamMember[] = [];
    let isLoading = true;
    let isSaving = false;

    const platforms = [
        { id: "bluesky", name: "Bluesky", icon: "🦋" },
        { id: "twitter", name: "Twitter/X", icon: "𝕏" },
        { id: "facebook", name: "Facebook", icon: "📘" },
        { id: "instagram", name: "Instagram", icon: "📷" },
        { id: "linkedin", name: "LinkedIn", icon: "💼" },
    ];

    onMount(async () => {
        await loadData();
    });

    async function loadData() {
        isLoading = true;
        try {
            const [settingsRes, membersRes] = (await Promise.all([
                api.get("/approval/settings"),
                api.get("/members"),
            ])) as [
                { success: boolean; data?: ApprovalSettings },
                { success: boolean; data?: TeamMember[] },
            ];

            if (settingsRes.success && settingsRes.data) {
                settings = settingsRes.data;
            }
            if (membersRes.success && membersRes.data) {
                teamMembers = membersRes.data;
            }
        } catch (error) {
            console.error("Failed to load settings:", error);
            toastStore.error("Failed to load approval settings");
        } finally {
            isLoading = false;
        }
    }

    async function saveSettings() {
        isSaving = true;
        try {
            const res = (await api.put("/approval/settings", settings)) as {
                success: boolean;
            };
            if (res.success) {
                toastStore.success("Approval settings saved!");
            } else {
                toastStore.error("Failed to save settings");
            }
        } catch (error) {
            console.error("Failed to save settings:", error);
            toastStore.error("Failed to save settings");
        } finally {
            isSaving = false;
        }
    }

    function togglePlatform(platformId: string) {
        if (settings.platforms_requiring_approval.includes(platformId)) {
            settings.platforms_requiring_approval =
                settings.platforms_requiring_approval.filter(
                    (p) => p !== platformId,
                );
        } else {
            settings.platforms_requiring_approval = [
                ...settings.platforms_requiring_approval,
                platformId,
            ];
        }
    }

    function toggleApprover(userId: string) {
        if (settings.approvers.includes(userId)) {
            settings.approvers = settings.approvers.filter((a) => a !== userId);
        } else {
            settings.approvers = [...settings.approvers, userId];
        }
    }
</script>

<svelte:head>
    <title>Approval Settings | ZIRO</title>
</svelte:head>

<div class="page-container">
    <div class="page-header">
        <a href="/settings" class="back-link">
            <ArrowLeft class="w-4 h-4" />
            <span>Settings</span>
        </a>
        <div class="header-content">
            <div class="header-icon">
                <ShieldCheck class="w-6 h-6" />
            </div>
            <div>
                <h1>Post Approval</h1>
                <p class="text-[var(--text-secondary)]">
                    Configure approval workflow for social posts
                </p>
            </div>
        </div>
    </div>

    {#if isLoading}
        <div class="flex items-center justify-center h-64">
            <Loader2
                class="w-6 h-6 animate-spin text-[var(--accent-primary)]"
            />
        </div>
    {:else}
        <div class="settings-grid">
            <!-- Auto Approve Toggle -->
            <div class="settings-card">
                <div class="card-header">
                    <Settings class="w-5 h-5 text-[var(--accent-primary)]" />
                    <h2>General Settings</h2>
                </div>
                <div class="card-content">
                    <label class="toggle-row">
                        <div class="toggle-info">
                            <span class="toggle-label"
                                >Auto-approve all posts</span
                            >
                            <span class="toggle-desc"
                                >Skip approval for all social posts</span
                            >
                        </div>
                        <input
                            type="checkbox"
                            bind:checked={settings.auto_approve_all}
                            class="toggle-switch"
                        />
                    </label>

                    {#if settings.auto_approve_all}
                        <div class="info-box">
                            <Info class="w-4 h-4" />
                            <span
                                >All posts will be published immediately without
                                approval.</span
                            >
                        </div>
                    {/if}
                </div>
            </div>

            <!-- Platforms Requiring Approval -->
            {#if !settings.auto_approve_all}
                <div class="settings-card">
                    <div class="card-header">
                        <span class="text-xl">📱</span>
                        <h2>Platforms Requiring Approval</h2>
                    </div>
                    <div class="card-content">
                        <p class="section-desc">
                            Select platforms that require approval before
                            publishing:
                        </p>
                        <div class="platforms-grid">
                            {#each platforms as platform}
                                <button
                                    type="button"
                                    class="platform-btn"
                                    class:selected={settings.platforms_requiring_approval.includes(
                                        platform.id,
                                    )}
                                    on:click={() => togglePlatform(platform.id)}
                                >
                                    <span class="platform-icon"
                                        >{platform.icon}</span
                                    >
                                    <span class="platform-name"
                                        >{platform.name}</span
                                    >
                                </button>
                            {/each}
                        </div>
                    </div>
                </div>

                <!-- Approvers -->
                <div class="settings-card">
                    <div class="card-header">
                        <Users class="w-5 h-5 text-[var(--accent-primary)]" />
                        <h2>Approvers</h2>
                    </div>
                    <div class="card-content">
                        <p class="section-desc">
                            Select team members who can approve posts. If empty,
                            only admins can approve.
                        </p>
                        <div class="approvers-list">
                            {#each teamMembers as member}
                                <label class="approver-item">
                                    <input
                                        type="checkbox"
                                        checked={settings.approvers.includes(
                                            member.id,
                                        )}
                                        on:change={() =>
                                            toggleApprover(member.id)}
                                    />
                                    <div class="approver-info">
                                        <span class="approver-name"
                                            >{member.name}</span
                                        >
                                        <span class="approver-role"
                                            >{member.role}</span
                                        >
                                    </div>
                                </label>
                            {:else}
                                <p class="text-[var(--text-tertiary)] text-sm">
                                    No team members found
                                </p>
                            {/each}
                        </div>
                    </div>
                </div>
            {/if}
        </div>

        <!-- Save Button -->
        <div class="save-bar">
            <button
                class="btn-primary"
                on:click={saveSettings}
                disabled={isSaving}
            >
                {#if isSaving}
                    <Loader2 class="w-4 h-4 animate-spin" />
                {:else}
                    <Save class="w-4 h-4" />
                {/if}
                <span>Save Settings</span>
            </button>
        </div>
    {/if}
</div>

<style>
    .page-container {
        max-width: 800px;
        margin: 0 auto;
        padding: 2rem;
    }

    .page-header {
        margin-bottom: 2rem;
    }

    .back-link {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--text-secondary);
        font-size: 0.875rem;
        margin-bottom: 1rem;
        transition: color 0.15s;
    }

    .back-link:hover {
        color: var(--text-primary);
    }

    .header-content {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .header-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: linear-gradient(
            135deg,
            var(--accent-primary),
            var(--accent-secondary, #a855f7)
        );
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
    }

    .header-content h1 {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0;
    }

    .settings-grid {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    .settings-card {
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        border-radius: 12px;
        overflow: hidden;
    }

    .card-header {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem 1.25rem;
        border-bottom: 1px solid var(--border-default);
        background: var(--bg-elevated);
    }

    .card-header h2 {
        font-size: 1rem;
        font-weight: 600;
        margin: 0;
    }

    .card-content {
        padding: 1.25rem;
    }

    .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
    }

    .toggle-info {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

    .toggle-label {
        font-weight: 500;
    }

    .toggle-desc {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }

    .toggle-switch {
        width: 44px;
        height: 24px;
        appearance: none;
        background: var(--bg-elevated);
        border-radius: 12px;
        cursor: pointer;
        transition: background 0.2s;
        position: relative;
    }

    .toggle-switch::after {
        content: "";
        position: absolute;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: white;
        top: 3px;
        left: 3px;
        transition: transform 0.2s;
    }

    .toggle-switch:checked {
        background: var(--accent-primary);
    }

    .toggle-switch:checked::after {
        transform: translateX(20px);
    }

    .info-box {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        background: rgba(59, 130, 246, 0.1);
        border: 1px solid rgba(59, 130, 246, 0.2);
        border-radius: 8px;
        margin-top: 1rem;
        font-size: 0.875rem;
        color: var(--text-secondary);
    }

    .section-desc {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-bottom: 1rem;
    }

    .platforms-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 0.75rem;
    }

    .platform-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        background: var(--bg-elevated);
        border: 2px solid var(--border-default);
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.15s;
    }

    .platform-btn:hover {
        border-color: var(--accent-primary);
    }

    .platform-btn.selected {
        border-color: var(--accent-primary);
        background: rgba(139, 92, 246, 0.1);
    }

    .platform-icon {
        font-size: 1.25rem;
    }

    .platform-name {
        font-size: 0.875rem;
        font-weight: 500;
    }

    .approvers-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .approver-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        background: var(--bg-elevated);
        border-radius: 8px;
        cursor: pointer;
    }

    .approver-item:hover {
        background: var(--bg-surface);
    }

    .approver-info {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
    }

    .approver-name {
        font-weight: 500;
    }

    .approver-role {
        font-size: 0.75rem;
        color: var(--text-tertiary);
        text-transform: capitalize;
    }

    .save-bar {
        position: sticky;
        bottom: 1rem;
        display: flex;
        justify-content: flex-end;
        padding-top: 1.5rem;
    }

    .btn-primary {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        background: linear-gradient(
            135deg,
            var(--accent-primary),
            var(--accent-secondary, #a855f7)
        );
        color: white;
        font-weight: 500;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        transition: opacity 0.15s;
    }

    .btn-primary:hover {
        opacity: 0.9;
    }

    .btn-primary:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
</style>
