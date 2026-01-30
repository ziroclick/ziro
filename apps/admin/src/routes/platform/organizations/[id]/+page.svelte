<script lang="ts">
    import { onMount } from "svelte";
    import { page } from "$app/stores";
    import { platformStore } from "$lib/stores/platform";
    import { goto } from "$app/navigation";
    import {
        Loader2,
        ArrowLeft,
        Save,
        Trash2,
        Building,
        Globe,
        Users,
        FileText,
    } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    // @ts-ignore
    import { addToast } from "$lib/stores/toast";

    const orgId = $page.params.id;
    let loading = true;
    let saving = false;
    let error = "";

    // Edit State
    let plan = "";
    let status = "";

    $: organization = $platformStore.selectedOrganization;

    onMount(async () => {
        if (!orgId) return;
        try {
            const org = await platformStore.fetchOrganization(orgId);
            if (org) {
                plan = org.plan;
                status = org.subscriptionStatus || "active";
            }
        } catch (e: any) {
            error = e.message || "Failed to load organization";
        } finally {
            loading = false;
        }
    });

    async function handleSave() {
        if (!organization || !orgId) return;

        saving = true;
        try {
            await platformStore.updateOrganization(orgId, {
                plan: plan as any,
                subscriptionStatus: status,
            });
            addToast({
                title: "Success",
                message: "Organization updated successfully",
                type: "success",
            });
        } catch (e: any) {
            addToast({
                title: "Error",
                message: e.message || "Failed to update",
                type: "error",
            });
        } finally {
            saving = false;
        }
    }

    function formatDate(dateString: string) {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }
</script>

<div class="p-6 max-w-7xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
        <div class="flex items-center gap-4">
            <button class="btn-icon" on:click={() => goto("/platform")}>
                <ArrowLeft class="w-5 h-5" />
            </button>
            <div>
                <h1 class="text-2xl font-bold flex items-center gap-3">
                    {#if loading}
                        Loading...
                    {:else if organization}
                        {organization.name}
                        <span class="badge {organization.plan}"
                            >{organization.plan}</span
                        >
                    {/if}
                </h1>
                <p class="text-[var(--text-secondary)] text-sm mt-1">
                    ID: <span class="font-mono opacity-70">{orgId}</span>
                </p>
            </div>
        </div>
    </div>

    {#if loading}
        <div class="flex items-center justify-center py-20">
            <Loader2
                class="w-8 h-8 animate-spin text-[var(--accent-primary)]"
            />
        </div>
    {:else if error}
        <div
            class="p-8 text-center text-[var(--error)] bg-[var(--error)]/10 rounded-xl border border-[var(--error)]/20"
        >
            {error}
        </div>
    {:else if organization}
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Main Info & Stats -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Stats Grid -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <GlassCard
                        className="p-4 flex flex-col items-center justify-center text-center"
                    >
                        <Users class="w-6 h-6 text-blue-400 mb-2" />
                        <div class="text-2xl font-bold">
                            {organization.member_count || 0}
                        </div>
                        <div class="text-xs text-[var(--text-secondary)]">
                            Users
                        </div>
                    </GlassCard>
                    <GlassCard
                        className="p-4 flex flex-col items-center justify-center text-center"
                    >
                        <Globe class="w-6 h-6 text-purple-400 mb-2" />
                        <div class="text-2xl font-bold">
                            {organization.site_count || 0}
                        </div>
                        <div class="text-xs text-[var(--text-secondary)]">
                            Sites
                        </div>
                    </GlassCard>
                    <GlassCard
                        className="p-4 flex flex-col items-center justify-center text-center"
                    >
                        <FileText class="w-6 h-6 text-green-400 mb-2" />
                        <div class="text-2xl font-bold">
                            {organization.post_count || 0}
                        </div>
                        <div class="text-xs text-[var(--text-secondary)]">
                            Posts
                        </div>
                    </GlassCard>
                    <GlassCard
                        className="p-4 flex flex-col items-center justify-center text-center"
                    >
                        <Building class="w-6 h-6 text-orange-400 mb-2" />
                        <div class="text-2xl font-bold">
                            {organization.plan}
                        </div>
                        <div class="text-xs text-[var(--text-secondary)]">
                            Current Plan
                        </div>
                    </GlassCard>
                </div>

                <!-- Sites List -->
                <GlassCard className="p-6">
                    <h3 class="text-lg font-semibold mb-4">Sites</h3>
                    {#if organization.sites && organization.sites.length > 0}
                        <div class="space-y-3">
                            {#each organization.sites as site}
                                <div
                                    class="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)]/50 border border-[var(--border-subtle)]"
                                >
                                    <div class="flex items-center gap-3">
                                        <Globe
                                            class="w-4 h-4 text-[var(--text-tertiary)]"
                                        />
                                        <span>{site.domain}</span>
                                    </div>
                                    <a
                                        href={`https://${site.domain}`}
                                        target="_blank"
                                        class="text-xs text-[var(--accent-primary)] hover:underline"
                                    >
                                        Visit Site
                                    </a>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <p class="text-[var(--text-tertiary)] text-center py-4">
                            No sites found
                        </p>
                    {/if}
                </GlassCard>

                <!-- Users List -->
                <GlassCard className="p-6">
                    <h3 class="text-lg font-semibold mb-4">Users</h3>
                    {#if organization.members && organization.members.length > 0}
                        <div class="space-y-3">
                            {#each organization.members as member}
                                <div
                                    class="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)]/50 border border-[var(--border-subtle)]"
                                >
                                    <div class="flex items-center gap-3">
                                        {#if member.avatar}
                                            <img
                                                src={member.avatar}
                                                alt={member.user_name}
                                                class="w-8 h-8 rounded-full"
                                            />
                                        {:else}
                                            <div
                                                class="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-xs"
                                            >
                                                {member.user_name?.charAt(0) ||
                                                    "?"}
                                            </div>
                                        {/if}
                                        <div>
                                            <div class="font-medium">
                                                {member.user_name}
                                            </div>
                                            <div
                                                class="text-xs text-[var(--text-secondary)]"
                                            >
                                                {member.email}
                                            </div>
                                        </div>
                                    </div>
                                    <span
                                        class="text-xs px-2 py-1 rounded bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
                                    >
                                        {member.role}
                                    </span>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <p class="text-[var(--text-tertiary)] text-center py-4">
                            No users found
                        </p>
                    {/if}
                </GlassCard>
            </div>

            <!-- Sidebar Actions -->
            <div class="space-y-6">
                <!-- Plan & Billing -->
                <GlassCard className="p-6">
                    <h3 class="text-lg font-semibold mb-4">Subscription</h3>

                    <div class="space-y-4">
                        <div>
                            <label
                                for="plan-select"
                                class="block text-sm font-medium mb-1 text-[var(--text-secondary)]"
                                >Plan</label
                            >
                            <select
                                id="plan-select"
                                class="w-full bg-[var(--bg-form)] border border-[var(--border-form)] rounded-lg p-2 text-sm"
                                bind:value={plan}
                            >
                                <option value="free">Free Loophole</option>
                                <option value="starter">Starter ($19)</option>
                                <option value="pro">Pro ($49)</option>
                                <option value="business">Business ($69)</option>
                                <option value="agency">Agency ($108)</option>
                            </select>
                        </div>

                        <div>
                            <label
                                for="status-select"
                                class="block text-sm font-medium mb-1 text-[var(--text-secondary)]"
                                >Status</label
                            >
                            <select
                                id="status-select"
                                class="w-full bg-[var(--bg-form)] border border-[var(--border-form)] rounded-lg p-2 text-sm"
                                bind:value={status}
                            >
                                <option value="active">Active</option>
                                <option value="past_due">Past Due</option>
                                <option value="canceled">Canceled</option>
                                <option value="trialing">Trialing</option>
                            </select>
                        </div>

                        <div
                            class="pt-4 border-t border-[var(--border-subtle)]"
                        >
                            <LiquidButton
                                className="w-full justify-center"
                                on:click={handleSave}
                                disabled={saving}
                            >
                                {#if saving}
                                    <Loader2
                                        class="w-4 h-4 animate-spin mr-2"
                                    /> Saving...
                                {:else}
                                    <Save class="w-4 h-4 mr-2" /> Update Plan
                                {/if}
                            </LiquidButton>
                        </div>
                    </div>
                </GlassCard>

                <!-- Metadata -->
                <GlassCard
                    className="p-6 text-sm space-y-3 text-[var(--text-secondary)]"
                >
                    <div class="flex justify-between">
                        <span>Created</span>
                        <span>{formatDate(organization.createdAt)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span>Updated</span>
                        <span>{formatDate(organization.updatedAt)}</span>
                    </div>
                    <div class="flex justify-between">
                        <span>Slug</span>
                        <span class="font-mono">{organization.slug}</span>
                    </div>
                </GlassCard>

                <!-- Danger Zone -->
                <div
                    class="p-4 rounded-xl border border-red-900/30 bg-red-900/5"
                >
                    <h4 class="text-red-400 font-medium mb-2">Danger Zone</h4>
                    <p class="text-xs text-red-400/70 mb-4">
                        Deleting an organization will permanently remove all
                        sites, users, and data. This cannot be undone.
                    </p>
                    <button
                        class="w-full py-2 px-3 rounded-lg border border-red-900/50 text-red-400 text-sm hover:bg-red-900/10 flex items-center justify-center gap-2 transition-colors"
                    >
                        <Trash2 class="w-4 h-4" /> Delete Organization
                    </button>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    .btn-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.05);
        color: rgba(255, 255, 255, 0.7);
        transition: all 0.2s;
    }

    .btn-icon:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }

    .badge {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 600;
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
    .badge.business {
        background: rgba(251, 191, 36, 0.1);
        color: #fbbf24;
    }
    .badge.agency {
        background: rgba(236, 72, 153, 0.1);
        color: #f472b6;
    }
</style>
