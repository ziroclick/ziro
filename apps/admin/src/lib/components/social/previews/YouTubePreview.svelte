<script lang="ts">
    /**
     * YouTube Community Post Preview
     * Simulates YouTube community tab post style
     */
    import {
        ThumbsUp,
        ThumbsDown,
        MessageSquare,
        Share,
        MoreVertical,
    } from "lucide-svelte";

    export let content: string = "";
    export let username: string = "ZIRO CMS";
    export let avatar: string = "";
    export let image: string | null = null;
    export let subscribers: string = "1.2K subscribers";
</script>

<div class="youtube-preview">
    <!-- Header -->
    <div class="header">
        {#if avatar}
            <img src={avatar} alt="" class="avatar" />
        {:else}
            <div class="avatar-placeholder">Z</div>
        {/if}

        <div class="user-info">
            <div class="channel-name">
                <span class="name">{username}</span>
                <svg
                    class="verified-badge"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                >
                    <path
                        d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                    />
                </svg>
            </div>
            <span class="meta">{subscribers} · 2 hours ago</span>
        </div>

        <button class="more-btn">
            <MoreVertical class="more-icon" />
        </button>
    </div>

    <!-- Content -->
    <div class="content">
        <p class="text">
            {content ||
                "What do you think about this? Drop a comment below! 👇"}
        </p>

        {#if image}
            <div class="image-container">
                <img src={image} alt="" class="post-image" />
            </div>
        {/if}
    </div>

    <!-- Actions -->
    <div class="actions">
        <button class="action-btn">
            <ThumbsUp class="action-icon" />
            <span>1.2K</span>
        </button>

        <button class="action-btn">
            <ThumbsDown class="action-icon" />
        </button>

        <button class="action-btn">
            <MessageSquare class="action-icon" />
            <span>234 comments</span>
        </button>

        <button class="action-btn share">
            <Share class="action-icon" />
            <span>Share</span>
        </button>
    </div>
</div>

<style>
    .youtube-preview {
        background: #0f0f0f;
        border-radius: 1rem;
        overflow: hidden;
        max-width: 400px;
        font-family:
            "Roboto",
            "Inter",
            -apple-system,
            sans-serif;
        color: white;
    }

    .header {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        padding: 1rem 1rem 0.75rem;
    }

    .avatar,
    .avatar-placeholder {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .avatar-placeholder {
        background: linear-gradient(135deg, #ff0000, #cc0000);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 1rem;
    }

    .user-info {
        flex: 1;
        min-width: 0;
    }

    .channel-name {
        display: flex;
        align-items: center;
        gap: 0.375rem;
    }

    .name {
        font-size: 0.875rem;
        font-weight: 500;
        color: white;
    }

    .verified-badge {
        width: 0.875rem;
        height: 0.875rem;
        color: #aaa;
    }

    .meta {
        font-size: 0.75rem;
        color: #aaa;
    }

    .more-btn {
        background: none;
        border: none;
        color: #aaa;
        padding: 0.25rem;
        cursor: pointer;
        border-radius: 50%;
    }

    .more-btn:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    :global(.more-icon) {
        width: 1.25rem;
        height: 1.25rem;
    }

    .content {
        padding: 0 1rem;
    }

    .text {
        font-size: 0.9375rem;
        line-height: 1.5;
        color: white;
        margin-bottom: 0.75rem;
        white-space: pre-wrap;
    }

    .image-container {
        margin: 0 -1rem;
    }

    .post-image {
        width: 100%;
        max-height: 300px;
        object-fit: cover;
    }

    .actions {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.75rem 1rem;
    }

    .action-btn {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        background: none;
        border: none;
        color: #aaa;
        font-size: 0.8125rem;
        padding: 0.5rem 0.75rem;
        cursor: pointer;
        border-radius: 2rem;
        transition: background 0.2s;
    }

    .action-btn:hover {
        background: rgba(255, 255, 255, 0.1);
    }

    .action-btn.share {
        margin-left: auto;
    }

    :global(.action-icon) {
        width: 1.25rem;
        height: 1.25rem;
    }
</style>
