<script lang="ts">
    import { onMount } from "svelte";
    import {
        Users,
        UserPlus,
        Trash2,
        Shield,
        Mail,
        Loader2,
    } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import { toastStore } from "$lib/stores/toast";

    let loading = true;
    let members: any[] = [];
    let error = "";

    // Invite Form
    let isInviting = false;
    let inviteEmail = "";
    let inviteName = "";
    let inviteRole = "editor"; // Default
    let showInviteForm = false;

    onMount(async () => {
        await fetchMembers();
    });

    async function fetchMembers() {
        try {
            loading = true;
            const res = await fetch("/api/members");
            if (!res.ok) throw new Error("Failed to load members");
            const json = await res.json();
            members = json.data;
        } catch (e: any) {
            error = e.message;
        } finally {
            loading = false;
        }
    }

    async function handleInvite() {
        if (!inviteEmail || !inviteName) {
            toastStore.error("Email and Name are required");
            return;
        }

        try {
            isInviting = true;
            const res = await fetch("/api/members", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: inviteEmail,
                    name: inviteName,
                    role: inviteRole,
                    password: "password123", // Temporary default for MVP
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                // Handle Limit Reached specifically
                if (res.status === 403) {
                    toastStore.error(
                        "Plan Limit Reached. Please upgrade to add more users.",
                        "Limit Reached",
                    );
                } else if (res.status === 409) {
                    toastStore.error("User is already a member.", "Conflict");
                } else {
                    throw new Error(data.error || "Failed to invite member");
                }
                return;
            }

            toastStore.success("Member added successfully!");
            inviteEmail = "";
            inviteName = "";
            showInviteForm = false;
            await fetchMembers();
        } catch (e: any) {
            toastStore.error(e.message);
        } finally {
            isInviting = false;
        }
    }

    async function removeMember(userId: string) {
        if (!confirm("Are you sure you want to remove this member?")) return;

        try {
            const res = await fetch(`/api/members/${userId}`, {
                method: "DELETE",
            });

            if (!res.ok) throw new Error("Failed to remove member");

            toastStore.success("Member removed");
            await fetchMembers();
        } catch (e: any) {
            toastStore.error(e.message);
        }
    }
</script>

<svelte:head>
    <title>Team Settings | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-4xl mx-auto">
    <!-- Header -->
    <div class="relative overflow-hidden rounded-2xl p-6 mb-8">
        <div
            class="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-purple-500/10 to-indigo-600/20"
        ></div>
        <div class="absolute inset-0 backdrop-blur-3xl"></div>

        <div class="relative flex items-center justify-between">
            <div class="flex items-center gap-4">
                <div
                    class="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center"
                >
                    <Users class="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 class="text-2xl font-bold">Team Members</h1>
                    <p class="text-[var(--text-secondary)]">
                        Manage your team and permissions
                    </p>
                </div>
            </div>
            <LiquidButton
                variant="primary"
                on:click={() => (showInviteForm = !showInviteForm)}
            >
                <UserPlus class="w-4 h-4 mr-2" />
                {showInviteForm ? "Cancel" : "Add Member"}
            </LiquidButton>
        </div>
    </div>

    <!-- Invite Form -->
    {#if showInviteForm}
        <GlassCard className="p-6 border-violet-500/30">
            <h3 class="text-lg font-semibold mb-4">Add New Member</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <GlossInput
                    label="Full Name"
                    placeholder="John Doe"
                    bind:value={inviteName}
                />
                <GlossInput
                    label="Email Address"
                    placeholder="john@example.com"
                    type="email"
                    bind:value={inviteEmail}
                />
            </div>

            <div class="flex justify-end gap-3">
                <LiquidButton
                    variant="ghost"
                    on:click={() => (showInviteForm = false)}
                    >Cancel</LiquidButton
                >
                <LiquidButton
                    variant="primary"
                    on:click={handleInvite}
                    disabled={isInviting}
                >
                    {#if isInviting}
                        <Loader2 class="w-4 h-4 mr-2 animate-spin" />
                        Adding...
                    {:else}
                        Add Member
                    {/if}
                </LiquidButton>
            </div>
        </GlassCard>
    {/if}

    <!-- Members List -->
    <GlassCard className="overflow-hidden">
        {#if loading}
            <div class="p-8 flex justify-center">
                <Loader2 class="w-8 h-8 animate-spin text-violet-500" />
            </div>
        {:else if error}
            <div class="p-8 text-center text-red-400">
                {error}
            </div>
        {:else if members.length === 0}
            <div class="p-12 text-center text-[var(--text-tertiary)]">
                <Users class="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No members found. Invite someone!</p>
            </div>
        {:else}
            <div class="divide-y divide-[var(--border-subtle)]">
                {#each members as member}
                    <div
                        class="p-4 flex items-center justify-between hover:bg-[var(--bg-secondary)]/30 transition-colors"
                    >
                        <div class="flex items-center gap-4">
                            {#if member.avatar}
                                <img
                                    src={member.avatar}
                                    alt={member.name}
                                    class="w-10 h-10 rounded-full"
                                />
                            {:else}
                                <div
                                    class="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center text-sm font-bold text-white"
                                >
                                    {member.name?.charAt(0) || "?"}
                                </div>
                            {/if}
                            <div>
                                <div
                                    class="font-medium flex items-center gap-2"
                                >
                                    {member.name}
                                    <span
                                        class="text-xs px-2 py-0.5 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)] capitalize"
                                    >
                                        {member.role || "member"}
                                    </span>
                                </div>
                                <div
                                    class="text-sm text-[var(--text-secondary)]"
                                >
                                    {member.email}
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center gap-3">
                            <span class="text-xs text-[var(--text-tertiary)]">
                                Joined {new Date(
                                    member.joined_at,
                                ).toLocaleDateString()}
                            </span>
                            <button
                                class="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors"
                                title="Remove member"
                                on:click={() => removeMember(member.id)}
                            >
                                <Trash2 class="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    </GlassCard>
</div>
