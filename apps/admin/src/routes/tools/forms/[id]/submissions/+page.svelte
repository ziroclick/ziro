<script lang="ts">
    import { onMount } from "svelte";
    import { page } from "$app/stores";
    import {
        ArrowLeft,
        Trash2,
        Download,
        Inbox,
        Loader2,
        ChevronLeft,
        ChevronRight,
        Mail,
        Clock,
        Globe,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";

    let formId = "";
    $: formId = $page.params.id ?? "";

    interface Submission {
        id: string;
        form_id: string;
        data: Record<string, any>;
        ip_address: string;
        user_agent: string;
        referrer: string;
        created_at: string;
    }

    let submissions: Submission[] = [];
    let isLoading = true;
    let currentPage = 1;
    let totalPages = 1;
    let total = 0;
    let formName = "";

    onMount(() => {
        fetchSubmissions();
    });

    async function fetchSubmissions() {
        isLoading = true;
        try {
            const res = await api.get<{
                success: boolean;
                data: Submission[];
                pagination: {
                    page: number;
                    limit: number;
                    total: number;
                    pages: number;
                };
                formName?: string;
            }>(`/forms/${formId}/submissions?page=${currentPage}`);

            if (res.success) {
                submissions = res.data || [];
                totalPages = res.pagination?.pages || 1;
                total = res.pagination?.total || 0;
                formName = res.formName || "Form";
            }
        } catch (e) {
            toastStore.error("Failed to load submissions");
        } finally {
            isLoading = false;
        }
    }

    async function handleDelete(id: string) {
        if (!confirm("Delete this submission?")) return;

        try {
            await api.delete(`/forms/${formId}/submissions/${id}`);
            submissions = submissions.filter((s) => s.id !== id);
            total--;
            toastStore.success("Submission deleted");
        } catch (e) {
            toastStore.error("Failed to delete");
        }
    }

    function exportCSV() {
        if (submissions.length === 0) return;

        // Get all unique keys from data
        const keys = new Set<string>();
        submissions.forEach((s) => {
            Object.keys(s.data).forEach((k) => keys.add(k));
        });
        const headers = ["ID", "Date", ...Array.from(keys), "IP", "Referrer"];

        const rows = submissions.map((s) => [
            s.id,
            new Date(s.created_at).toLocaleString(),
            ...Array.from(keys).map((k) => s.data[k] || ""),
            s.ip_address,
            s.referrer,
        ]);

        const csv = [
            headers.join(","),
            ...rows.map((r) =>
                r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","),
            ),
        ].join("\n");

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `submissions-${formId}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        toastStore.success("CSV exported");
    }

    function formatDate(dateStr: string): string {
        return new Date(dateStr).toLocaleString();
    }

    function prevPage() {
        if (currentPage > 1) {
            currentPage--;
            fetchSubmissions();
        }
    }

    function nextPage() {
        if (currentPage < totalPages) {
            currentPage++;
            fetchSubmissions();
        }
    }
</script>

<svelte:head>
    <title>Submissions | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
            <a href={`/tools/forms/${formId}`} class="btn-icon">
                <ArrowLeft class="w-5 h-5" />
            </a>
            <div>
                <h1 class="text-2xl font-semibold">Submissions</h1>
                <p class="text-[var(--text-secondary)] mt-1">
                    {total} entries for {formName}
                </p>
            </div>
        </div>
        <button
            on:click={exportCSV}
            disabled={submissions.length === 0}
            class="btn-secondary"
        >
            <Download class="w-4 h-4" />
            Export CSV
        </button>
    </div>

    {#if isLoading}
        <div class="flex items-center justify-center py-20">
            <Loader2
                class="w-8 h-8 animate-spin text-[var(--accent-primary)]"
            />
        </div>
    {:else if submissions.length === 0}
        <div class="glass-card p-12 text-center">
            <Inbox class="w-12 h-12 mx-auto mb-4 text-[var(--text-tertiary)]" />
            <h3 class="text-lg font-medium mb-2">No submissions yet</h3>
            <p class="text-[var(--text-secondary)]">
                Submissions will appear here when users fill out your form.
            </p>
        </div>
    {:else}
        <div class="space-y-4">
            {#each submissions as sub}
                <div class="glass-card p-5">
                    <div class="flex items-start justify-between mb-4">
                        <div
                            class="flex items-center gap-4 text-sm text-[var(--text-secondary)]"
                        >
                            <span class="flex items-center gap-1.5">
                                <Clock class="w-4 h-4" />
                                {formatDate(sub.created_at)}
                            </span>
                            <span class="flex items-center gap-1.5">
                                <Globe class="w-4 h-4" />
                                {sub.ip_address}
                            </span>
                        </div>
                        <button
                            on:click={() => handleDelete(sub.id)}
                            class="p-2 text-red-500 hover:bg-red-500/10 rounded transition"
                        >
                            <Trash2 class="w-4 h-4" />
                        </button>
                    </div>

                    <div class="grid sm:grid-cols-2 gap-4">
                        {#each Object.entries(sub.data) as [key, value]}
                            <div>
                                <div
                                    class="text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-1"
                                >
                                    {key}
                                </div>
                                <div class="text-sm">{value}</div>
                            </div>
                        {/each}
                    </div>

                    {#if sub.referrer}
                        <div
                            class="mt-4 pt-4 border-t border-[var(--border-default)] text-xs text-[var(--text-tertiary)]"
                        >
                            Referred from: {sub.referrer}
                        </div>
                    {/if}
                </div>
            {/each}
        </div>

        <!-- Pagination -->
        {#if totalPages > 1}
            <div class="flex items-center justify-center gap-4">
                <button
                    on:click={prevPage}
                    disabled={currentPage === 1}
                    class="btn-secondary"
                >
                    <ChevronLeft class="w-4 h-4" />
                    Previous
                </button>
                <span class="text-sm text-[var(--text-secondary)]">
                    Page {currentPage} of {totalPages}
                </span>
                <button
                    on:click={nextPage}
                    disabled={currentPage === totalPages}
                    class="btn-secondary"
                >
                    Next
                    <ChevronRight class="w-4 h-4" />
                </button>
            </div>
        {/if}
    {/if}
</div>

<style>
    .btn-icon {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        color: var(--text-secondary);
        transition: all 0.2s;
    }
    .btn-icon:hover {
        color: var(--text-primary);
        border-color: var(--border-hover);
    }
</style>
