<script lang="ts">
    import { onMount } from "svelte";
    import {
        Plus,
        Loader2,
        Globe,
        ExternalLink,
        Trash2,
        Search,
        Layout,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

    interface Microsite {
        id: string;
        organization_id: string;
        domain: string;
        primary_language: string;
        created_at: string;
    }

    let sites: Microsite[] = [];
    let loading = true;
    let creating = false;
    let deletingId: string | null = null;

    // New Site Form
    let showCreateModal = false;
    let newName = "";
    let newSubdomain = "";

    // Manage Site Form
    let showManageModal = false;
    let selectedSite: Microsite | null = null;
    let homepageSlug = "home";
    let saving = false;

    onMount(async () => {
        await fetchSites();
    });

    async function openManage(site: Microsite) {
        selectedSite = site;
        homepageSlug = "loading...";
        showManageModal = true;
        try {
            const res = await api.get<{
                success: boolean;
                data: { homepageSlug: string };
            }>(`/sites/${site.id}/settings`);
            if (res.success) {
                homepageSlug = res.data.homepageSlug;
            }
        } catch (e) {
            homepageSlug = "home";
        }
    }

    async function saveSettings() {
        if (!selectedSite) return;
        saving = true;
        try {
            await api.put(`/sites/${selectedSite.id}`, { homepageSlug });
            toastStore.success("Settings saved");
            showManageModal = false;
        } catch (e) {
            toastStore.error("Failed to save settings");
        } finally {
            saving = false;
        }
    }

    async function fetchSites() {
        loading = true;
        try {
            const response = await api.get<{
                success: boolean;
                data: Microsite[];
            }>("/sites/list");
            if (response.success) {
                sites = response.data;
            }
        } catch (error) {
            toastStore.error("Failed to load sites");
        } finally {
            loading = false;
        }
    }

    async function createSite() {
        if (!newName || !newSubdomain) return;
        creating = true;
        try {
            const response = await api.post<{ success: boolean; data: any }>(
                "/sites/create",
                {
                    name: newName,
                    subdomain: newSubdomain,
                },
            );

            if (response.success) {
                toastStore.success("Microsite created successfully");
                showCreateModal = false;
                newName = "";
                newSubdomain = "";
                await fetchSites();
            } else {
                toastStore.error("Failed to create site");
            }
        } catch (error) {
            toastStore.error("Failed to create site");
        } finally {
            creating = false;
        }
    }

    async function deleteSite(id: string) {
        if (!confirm("Are you sure you want to delete this microsite?")) return;
        deletingId = id;
        try {
            await api.delete(`/sites/${id}`);
            toastStore.success("Microsite deleted");
            await fetchSites();
        } catch (error) {
            toastStore.error("Failed to delete site");
        } finally {
            deletingId = null;
        }
    }
</script>

<svelte:head>
    <title>Microsites | ZIRO Admin</title>
</svelte:head>

<div class="max-w-6xl mx-auto space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold flex items-center gap-3">
                <Layout class="w-8 h-8 text-violet-500" />
                Microsites
            </h1>
            <p class="text-[var(--text-secondary)] mt-1">
                Manage sub-sites and landing pages for your organization
            </p>
        </div>
        <LiquidButton
            variant="primary"
            on:click={() => (showCreateModal = true)}
        >
            <Plus class="w-4 h-4 mr-2" />
            Create New Site
        </LiquidButton>
    </div>

    {#if loading}
        <div class="flex justify-center py-20">
            <Loader2 class="w-8 h-8 animate-spin text-violet-500" />
        </div>
    {:else if sites.length === 0}
        <div class="text-center py-20 opacity-60">
            <Layout
                class="w-16 h-16 mx-auto mb-4 text-[var(--text-tertiary)]"
            />
            <h2 class="text-xl font-semibold mb-2">No microsites yet</h2>
            <p>Create your first sub-site to expand your presence.</p>
        </div>
    {:else}
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each sites as site}
                <GlassCard hoverEffect className="relative group">
                    <div class="p-6">
                        <div class="flex items-start justify-between mb-4">
                            <div
                                class="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center"
                            >
                                <Globe class="w-5 h-5 text-violet-500" />
                            </div>
                            <div class="flex gap-2">
                                <button
                                    class="px-2 py-1 text-xs bg-white/5 hover:bg-white/10 rounded transition-colors text-violet-300"
                                    on:click|stopPropagation={() =>
                                        openManage(site)}
                                >
                                    Manage
                                </button>
                                <button
                                    class="p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/10 rounded-lg"
                                    on:click|stopPropagation={() =>
                                        deleteSite(site.id)}
                                    disabled={deletingId === site.id}
                                >
                                    {#if deletingId === site.id}
                                        <Loader2 class="w-4 h-4 animate-spin" />
                                    {:else}
                                        <Trash2 class="w-4 h-4" />
                                    {/if}
                                </button>
                            </div>
                        </div>

                        <h3 class="font-semibold text-lg mb-1 truncate">
                            {site.domain}
                        </h3>
                        <p class="text-xs text-[var(--text-tertiary)] mb-4">
                            Created {new Date(
                                site.created_at,
                            ).toLocaleDateString()}
                        </p>

                        <a
                            href={`https://${site.domain}`}
                            target="_blank"
                            class="inline-flex items-center text-sm text-violet-400 hover:text-violet-300"
                        >
                            Visit Site <ExternalLink class="w-3 h-3 ml-1" />
                        </a>
                    </div>
                </GlassCard>
            {/each}
        </div>
    {/if}
</div>

<!-- Create Modal -->
{#if showCreateModal}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
            class="absolute inset-0 bg-black/60 backdrop-blur-sm"
            on:click={() => (showCreateModal = false)}
        ></div>
        <div
            class="relative w-full max-w-md animate-in zoom-in-95 duration-200"
        >
            <GlassCard className="p-6">
                <h2 class="text-xl font-bold mb-6">Create New Microsite</h2>

                <div class="space-y-4">
                    <GlossInput
                        id="site-name"
                        label="Site Name"
                        placeholder="e.g. Failure Analysis Event"
                        bind:value={newName}
                    />
                    <GlossInput
                        id="subdomain"
                        label="Subdomain"
                        placeholder="e.g. failure-analysis"
                        bind:value={newSubdomain}
                    />
                    <p class="text-xs text-[var(--text-tertiary)] ml-1">
                        Will be created as: <strong
                            >{newSubdomain}-[your-org].ziro.click (<span
                                class="text-green-400">SSL Ready</span
                            >)</strong
                        >
                    </p>
                </div>

                <div class="flex justify-end gap-3 mt-8">
                    <button
                        class="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
                        on:click={() => (showCreateModal = false)}
                    >
                        Cancel
                    </button>
                    <LiquidButton
                        variant="primary"
                        on:click={createSite}
                        disabled={creating || !newName || !newSubdomain}
                    >
                        {#if creating}<Loader2
                                class="w-4 h-4 animate-spin mr-2"
                            />{/if}
                        Create Site
                    </LiquidButton>
                </div>
            </GlassCard>
        </div>
    </div>
{/if}

<!-- Manage Modal -->
{#if showManageModal && selectedSite}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
            class="absolute inset-0 bg-black/60 backdrop-blur-sm"
            on:click={() => (showManageModal = false)}
        ></div>
        <div
            class="relative w-full max-w-md animate-in zoom-in-95 duration-200"
        >
            <GlassCard className="p-6">
                <h2 class="text-xl font-bold mb-6">
                    Manage {selectedSite.domain}
                </h2>

                <div class="space-y-4 mb-6">
                    <GlossInput
                        id="homepage"
                        label="Homepage Slug"
                        placeholder="e.g. jornadas-2026"
                        bind:value={homepageSlug}
                    />
                    <p class="text-xs text-[var(--text-secondary)]">
                        The page that will load when visiting the root domain.
                        Default is 'home'.
                    </p>
                </div>

                <div class="flex justify-end gap-3">
                    <button
                        class="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
                        on:click={() => (showManageModal = false)}
                    >
                        Cancel
                    </button>
                    <LiquidButton
                        variant="primary"
                        on:click={saveSettings}
                        disabled={saving}
                    >
                        {#if saving}<Loader2
                                class="w-4 h-4 animate-spin mr-2"
                            />{/if}
                        Save Changes
                    </LiquidButton>
                </div>
            </GlassCard>
        </div>
    </div>
{/if}
