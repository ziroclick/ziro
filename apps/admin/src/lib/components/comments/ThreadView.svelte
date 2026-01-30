<script lang="ts">
    import { onMount, tick } from "svelte";
    import { X, Send, Loader2, User } from "lucide-svelte";
    import { commentsStore } from "$lib/stores/comments";
    import { toastStore } from "$lib/stores/toast";

    export let commentId: string;
    export let onClose: () => void;

    let isLoading = true;
    let isSending = false;
    let replyContent = "";
    // Use 'any' for now to avoid strict type definition duplication issues
    let thread: any = null;

    onMount(async () => {
        isLoading = true;
        thread = await commentsStore.getThread(commentId);
        isLoading = false;
    });

    async function handleReply() {
        if (!replyContent.trim()) return;

        isSending = true;
        const newComment = await commentsStore.reply(commentId, replyContent);
        isSending = false;

        if (newComment) {
            toastStore.success("Reply sent");
            replyContent = "";
            // Refresh thread
            thread = await commentsStore.getThread(commentId);
        }
    }
</script>

<div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
>
    <div
        class="bg-[var(--bg-base)] w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
    >
        <!-- Header -->
        <div
            class="p-4 border-b border-[var(--border-default)] flex items-center justify-between"
        >
            <h3 class="font-semibold">Comment Thread</h3>
            <button class="btn-icon btn-ghost p-1" on:click={onClose}>
                <X class="w-5 h-5" />
            </button>
        </div>

        <!-- Content -->
        <div class="flex-1 overflow-y-auto p-4 space-y-6">
            {#if isLoading}
                <div class="flex items-center justify-center h-40">
                    <Loader2
                        class="w-8 h-8 animate-spin text-[var(--accent-primary)]"
                    />
                </div>
            {:else if thread}
                <!-- Parent (if any) -->
                {#if thread.parent}
                    <div
                        class="pl-4 border-l-2 border-[var(--border-default)] opacity-70"
                    >
                        <div class="text-xs text-[var(--text-tertiary)] mb-1">
                            In reply to {thread.parent.authorName}:
                        </div>
                        <p
                            class="text-sm text-[var(--text-secondary)] line-clamp-2"
                        >
                            {thread.parent.content}
                        </p>
                    </div>
                {/if}

                <!-- Main Comment -->
                <div class="flex gap-3">
                    <div
                        class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-medium flex-shrink-0"
                    >
                        {(thread.comment.authorName || "A")
                            .charAt(0)
                            .toUpperCase()}
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center justify-between">
                            <span class="font-medium"
                                >{thread.comment.authorName}</span
                            >
                            <span class="text-xs text-[var(--text-tertiary)]">
                                {new Date(
                                    thread.comment.createdAt,
                                ).toLocaleDateString()}
                            </span>
                        </div>
                        <p class="mt-1 text-[var(--text-primary)]">
                            {thread.comment.content}
                        </p>
                    </div>
                </div>

                <!-- Divider -->
                {#if thread.replies.length > 0}
                    <div class="relative py-2">
                        <div
                            class="absolute inset-x-0 top-1/2 h-px bg-[var(--border-default)]"
                        ></div>
                        <span
                            class="relative z-10 bg-[var(--bg-base)] px-2 text-xs text-[var(--text-tertiary)] ml-4"
                            >Replies</span
                        >
                    </div>
                {/if}

                <!-- Replies -->
                <div class="space-y-4 pl-8">
                    {#each thread.replies as reply}
                        <div class="flex gap-3">
                            <div
                                class="w-8 h-8 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-secondary)] font-medium flex-shrink-0 border border-[var(--border-default)]"
                            >
                                {(reply.authorName || "A")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>
                            <div class="flex-1">
                                <div class="flex items-center gap-2">
                                    <span class="font-medium text-sm"
                                        >{reply.authorName}</span
                                    >
                                    {#if reply.role === "admin" || reply.role === "editor"}
                                        <span
                                            class="px-1.5 py-0.5 rounded bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-[10px] font-bold uppercase tracking-wider"
                                        >
                                            Team
                                        </span>
                                    {/if}
                                </div>
                                <p
                                    class="mt-0.5 text-sm text-[var(--text-secondary)]"
                                >
                                    {reply.content}
                                </p>
                            </div>
                        </div>
                    {/each}
                </div>
            {:else}
                <div class="text-center py-8 text-[var(--text-tertiary)]">
                    Could not load thread.
                </div>
            {/if}
        </div>

        <!-- Footer / Reply Form -->
        <div
            class="p-4 border-t border-[var(--border-default)] bg-[var(--bg-surface)]"
        >
            <div class="flex gap-2">
                <input
                    type="text"
                    placeholder="Write a reply..."
                    class="input flex-1"
                    bind:value={replyContent}
                    on:keydown={(e) => e.key === "Enter" && handleReply()}
                    disabled={isSending}
                />
                <button
                    class="btn-primary"
                    disabled={!replyContent.trim() || isSending}
                    on:click={handleReply}
                >
                    {#if isSending}
                        <Loader2 class="w-4 h-4 animate-spin" />
                    {:else}
                        <Send class="w-4 h-4" />
                    {/if}
                </button>
            </div>
        </div>
    </div>
</div>
