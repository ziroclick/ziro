<script lang="ts">
    import { onMount } from "svelte";
    import { api } from "$lib/api/client";
    import {
        ShieldCheck,
        Check,
        X,
        Clock,
        ArrowLeft,
        Loader2,
        MessageSquare,
        CalendarClock,
        User,
    } from "lucide-svelte";
    import { toastStore } from "$lib/stores/toast";

    interface PendingPost {
        id: string;
        content: string;
        platforms: string[];
        author_name: string;
        author_email: string;
        created_at: string;
        scheduled_for?: string;
        media_urls: string[];
    }

    let posts: PendingPost[] = [];
    let isLoading = true;
    let processingIds: Set<string> = new Set();

    const platformIcons: Record<string, string> = {
        bluesky: "🦋",
        twitter: "𝕏",
        facebook: "📘",
        instagram: "📷",
        linkedin: "💼",
    };

    onMount(async () => {
        await loadQueue();
    });

    async function loadQueue() {
        isLoading = true;
        try {
            const res = (await api.get("/approval/queue")) as {
                success: boolean;
                data?: PendingPost[];
            };
            if (res.success && res.data) {
                posts = res.data;
            }
        } catch (error) {
            console.error("Failed to load queue:", error);
            toastStore.error("Failed to load approval queue");
        } finally {
            isLoading = false;
        }
    }

    async function approvePost(postId: string) {
        processingIds.add(postId);
        processingIds = processingIds;

        try {
            const res = (await api.post(`/approval/${postId}/approve`, {})) as {
                success: boolean;
            };
            if (res.success) {
                toastStore.success("Post approved!");
                posts = posts.filter((p) => p.id !== postId);
            } else {
                toastStore.error("Failed to approve post");
            }
        } catch (error) {
            console.error("Failed to approve:", error);
            toastStore.error("Failed to approve post");
        } finally {
            processingIds.delete(postId);
            processingIds = processingIds;
        }
    }

    async function rejectPost(postId: string) {
        processingIds.add(postId);
        processingIds = processingIds;

        try {
            const res = (await api.post(`/approval/${postId}/reject`, {})) as {
                success: boolean;
            };
            if (res.success) {
                toastStore.success("Post rejected");
                posts = posts.filter((p) => p.id !== postId);
            } else {
                toastStore.error("Failed to reject post");
            }
        } catch (error) {
            console.error("Failed to reject:", error);
            toastStore.error("Failed to reject post");
        } finally {
            processingIds.delete(postId);
            processingIds = processingIds;
        }
    }

    function formatDate(dateStr: string): string {
        const date = new Date(dateStr);
        return date.toLocaleDateString("es", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
        });
    }
</script>

<svelte:head>
    <title>Approval Queue | ZIRO</title>
</svelte:head>

<div class="page-container">
    <div class="page-header">
        <a href="/tools/social" class="back-link">
            <ArrowLeft class="w-4 h-4" />
            <span>Social Tools</span>
        </a>
        <div class="header-content">
            <div class="header-icon">
                <ShieldCheck class="w-6 h-6" />
            </div>
            <div>
                <h1>Approval Queue</h1>
                <p class="text-[var(--text-secondary)]">
                    Review and approve pending social posts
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
    {:else if posts.length === 0}
        <div class="empty-state">
            <div class="empty-icon">
                <Check class="w-8 h-8" />
            </div>
            <h2>All caught up!</h2>
            <p>No posts pending approval</p>
        </div>
    {:else}
        <div class="queue-list">
            {#each posts as post (post.id)}
                <div class="post-card">
                    <div class="post-header">
                        <div class="author-info">
                            <div class="avatar">
                                <User class="w-4 h-4" />
                            </div>
                            <div>
                                <span class="author-name"
                                    >{post.author_name}</span
                                >
                                <span class="post-date"
                                    >{formatDate(post.created_at)}</span
                                >
                            </div>
                        </div>
                        <div class="platforms">
                            {#each post.platforms as platform}
                                <span class="platform-badge"
                                    >{platformIcons[platform] || "📱"}</span
                                >
                            {/each}
                        </div>
                    </div>

                    <div class="post-content">
                        <MessageSquare
                            class="w-4 h-4 text-[var(--text-tertiary)] flex-shrink-0 mt-1"
                        />
                        <p>{post.content}</p>
                    </div>

                    {#if post.media_urls && post.media_urls.length > 0}
                        <div class="media-preview">
                            {#each post.media_urls.slice(0, 3) as url}
                                <img src={url} alt="" class="media-thumb" />
                            {/each}
                            {#if post.media_urls.length > 3}
                                <div class="media-more">
                                    +{post.media_urls.length - 3}
                                </div>
                            {/if}
                        </div>
                    {/if}

                    {#if post.scheduled_for}
                        <div class="scheduled-info">
                            <CalendarClock class="w-4 h-4" />
                            <span
                                >Scheduled for {formatDate(
                                    post.scheduled_for,
                                )}</span
                            >
                        </div>
                    {/if}

                    <div class="post-actions">
                        <button
                            class="btn-reject"
                            on:click={() => rejectPost(post.id)}
                            disabled={processingIds.has(post.id)}
                        >
                            {#if processingIds.has(post.id)}
                                <Loader2 class="w-4 h-4 animate-spin" />
                            {:else}
                                <X class="w-4 h-4" />
                            {/if}
                            <span>Reject</span>
                        </button>
                        <button
                            class="btn-approve"
                            on:click={() => approvePost(post.id)}
                            disabled={processingIds.has(post.id)}
                        >
                            {#if processingIds.has(post.id)}
                                <Loader2 class="w-4 h-4 animate-spin" />
                            {:else}
                                <Check class="w-4 h-4" />
                            {/if}
                            <span>Approve</span>
                        </button>
                    </div>
                </div>
            {/each}
        </div>
    {/if}

    <!-- Settings Link -->
    <a href="/settings/approval" class="settings-link">
        <Clock class="w-4 h-4" />
        <span>Configure approval settings</span>
    </a>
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

    .empty-state {
        text-align: center;
        padding: 4rem 2rem;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        border-radius: 12px;
    }

    .empty-icon {
        width: 64px;
        height: 64px;
        margin: 0 auto 1rem;
        border-radius: 50%;
        background: rgba(34, 197, 94, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #22c55e;
    }

    .empty-state h2 {
        font-size: 1.25rem;
        font-weight: 600;
        margin: 0 0 0.5rem;
    }

    .empty-state p {
        color: var(--text-secondary);
    }

    .queue-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .post-card {
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        border-radius: 12px;
        padding: 1.25rem;
    }

    .post-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 1rem;
    }

    .author-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--bg-elevated);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-secondary);
    }

    .author-name {
        font-weight: 500;
        display: block;
    }

    .post-date {
        font-size: 0.75rem;
        color: var(--text-tertiary);
    }

    .platforms {
        display: flex;
        gap: 0.25rem;
    }

    .platform-badge {
        font-size: 1.25rem;
    }

    .post-content {
        display: flex;
        gap: 0.75rem;
        padding: 1rem;
        background: var(--bg-elevated);
        border-radius: 8px;
        margin-bottom: 1rem;
    }

    .post-content p {
        margin: 0;
        line-height: 1.5;
        white-space: pre-wrap;
    }

    .media-preview {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }

    .media-thumb {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: 8px;
    }

    .media-more {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        background: var(--bg-elevated);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        color: var(--text-secondary);
    }

    .scheduled-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin-bottom: 1rem;
    }

    .post-actions {
        display: flex;
        gap: 0.75rem;
        justify-content: flex-end;
    }

    .btn-approve,
    .btn-reject {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        font-weight: 500;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        transition: all 0.15s;
    }

    .btn-approve {
        background: #22c55e;
        color: white;
    }

    .btn-approve:hover {
        background: #16a34a;
    }

    .btn-reject {
        background: var(--bg-elevated);
        color: var(--text-secondary);
        border: 1px solid var(--border-default);
    }

    .btn-reject:hover {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
        border-color: rgba(239, 68, 68, 0.3);
    }

    .btn-approve:disabled,
    .btn-reject:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .settings-link {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        margin-top: 2rem;
        padding: 0.75rem;
        color: var(--text-secondary);
        font-size: 0.875rem;
        transition: color 0.15s;
    }

    .settings-link:hover {
        color: var(--accent-primary);
    }
</style>
