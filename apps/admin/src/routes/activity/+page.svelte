<script lang="ts">
    import { onMount } from "svelte";
    import {
        Activity,
        Clock,
        User,
        FileText,
        Loader2,
        MousePointer,
        Plus,
        Edit,
        Trash2,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";

    let logs: any[] = [];
    let isLoading = true;

    onMount(async () => {
        try {
            const response = await api.get<{ success: boolean; data: any[] }>(
                "/activity",
            );
            if (response.success) {
                logs = response.data;
            }
        } catch (error) {
            toastStore.error("Failed to load activity log");
        } finally {
            isLoading = false;
        }
    });

    function getActionIcon(action: string) {
        if (action.includes("create")) return Plus;
        if (action.includes("update")) return Edit;
        if (action.includes("delete")) return Trash2;
        return Activity;
    }
</script>

<svelte:head>
    <title>Activity Log | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-7xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-3xl font-bold tracking-tight">Activity Log</h1>
            <p class="text-[var(--text-secondary)] mt-1">
                Audit trail of administrative actions.
            </p>
        </div>
    </div>

    <div class="glass-card overflow-hidden">
        {#if isLoading}
            <div
                class="p-12 flex flex-col items-center justify-center text-[var(--text-tertiary)]"
            >
                <Loader2 class="w-8 h-8 animate-spin mb-4" />
                <p>Loading activity...</p>
            </div>
        {:else if logs.length === 0}
            <div class="p-12 text-center text-[var(--text-tertiary)]">
                <Activity class="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 class="font-medium text-lg">No activity recorded</h3>
                <p class="mt-1">
                    Actions performed in the admin panel will appear here.
                </p>
            </div>
        {:else}
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr
                            class="border-b border-[var(--border-default)] bg-[var(--bg-surface)]/50 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                        >
                            <th class="p-4 w-48">Time</th>
                            <th class="p-4 w-48">Actor</th>
                            <th class="p-4 w-32">Action</th>
                            <th class="p-4 w-32">Entity</th>
                            <th class="p-4">Details</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-[var(--border-default)]">
                        {#each logs as log}
                            <tr
                                class="hover:bg-[var(--bg-surface)] transition-colors"
                            >
                                <td
                                    class="p-4 whitespace-nowrap text-sm text-[var(--text-secondary)]"
                                >
                                    <div class="flex items-center gap-2">
                                        <Clock class="w-3.5 h-3.5" />
                                        {new Date(
                                            log.created_at,
                                        ).toLocaleString()}
                                    </div>
                                </td>
                                <td class="p-4 whitespace-nowrap">
                                    <div class="flex items-center gap-2">
                                        <div
                                            class="w-6 h-6 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[10px] font-bold"
                                        >
                                            {(log.actor_name || "S")
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>
                                        <span class="text-sm font-medium"
                                            >{log.actor_name || "System"}</span
                                        >
                                    </div>
                                </td>
                                <td class="p-4 whitespace-nowrap">
                                    <span
                                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-default)] capitalize"
                                    >
                                        {log.action.replace("_", " ")}
                                    </span>
                                </td>
                                <td
                                    class="p-4 whitespace-nowrap text-sm capitalize text-[var(--text-secondary)]"
                                >
                                    {log.entity_type}
                                </td>
                                <td
                                    class="p-4 text-sm text-[var(--text-secondary)] font-mono max-w-md truncate"
                                >
                                    {#if log.metadata}
                                        {JSON.stringify(log.metadata)}
                                    {:else}
                                        -
                                    {/if}
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>
        {/if}
    </div>
</div>
