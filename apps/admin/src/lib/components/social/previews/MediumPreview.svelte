<script lang="ts">
    /**
     * Medium Article Preview
     * Simulates Medium article card style
     */
    import { Bookmark, MoreHorizontal } from "lucide-svelte";

    export let content: string = "";
    export let title: string = "Your Article Title";
    export let username: string = "ZIRO CMS";
    export let avatar: string = "";
    export let image: string | null = null;
    export let publication: string = "";
    export let readTime: string = "5 min read";
</script>

<div class="medium-preview">
    <div class="main-content">
        <!-- Text Content -->
        <div class="text-section">
            <!-- Author -->
            <div class="author-row">
                {#if avatar}
                    <img src={avatar} alt="" class="avatar" />
                {:else}
                    <div class="avatar-placeholder">
                        {username.charAt(0).toUpperCase()}
                    </div>
                {/if}

                <div class="author-info">
                    <span class="author-name">{username}</span>
                    {#if publication}
                        <span class="in-pub">in</span>
                        <span class="publication">{publication}</span>
                    {/if}
                </div>
            </div>

            <!-- Title & Subtitle -->
            <h2 class="title">{title}</h2>

            {#if content}
                <p class="subtitle">
                    {content.slice(0, 120)}{content.length > 120 ? "..." : ""}
                </p>
            {/if}

            <!-- Meta -->
            <div class="meta-row">
                <span class="date">Dec 14</span>
                <span class="separator">·</span>
                <span class="read-time">{readTime}</span>
                <span class="separator">·</span>
                <span class="member-only">
                    <svg
                        viewBox="0 0 24 24"
                        class="star-icon"
                        fill="currentColor"
                    >
                        <path
                            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        />
                    </svg>
                    Member-only
                </span>

                <div class="actions">
                    <button class="action-btn">
                        <Bookmark class="action-icon" />
                    </button>
                    <button class="action-btn">
                        <MoreHorizontal class="action-icon" />
                    </button>
                </div>
            </div>
        </div>

        <!-- Thumbnail -->
        {#if image}
            <div class="thumbnail">
                <img src={image} alt="" />
            </div>
        {/if}
    </div>
</div>

<style>
    .medium-preview {
        background: #ffffff;
        border-radius: 0;
        max-width: 400px;
        font-family: "sohne", "Helvetica Neue", Helvetica, Arial, sans-serif;
        padding: 1.5rem 0;
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
    }

    .main-content {
        display: flex;
        gap: 1.5rem;
    }

    .text-section {
        flex: 1;
        min-width: 0;
    }

    .author-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }

    .avatar,
    .avatar-placeholder {
        width: 1.25rem;
        height: 1.25rem;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .avatar-placeholder {
        background: #1a8917;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 500;
        font-size: 0.625rem;
    }

    .author-info {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.8125rem;
    }

    .author-name {
        color: #242424;
        font-weight: 500;
    }

    .in-pub {
        color: #6b6b6b;
    }

    .publication {
        color: #242424;
        font-weight: 500;
    }

    .title {
        font-size: 1.125rem;
        font-weight: 700;
        color: #242424;
        line-height: 1.25;
        margin-bottom: 0.25rem;
        letter-spacing: -0.02em;
    }

    .subtitle {
        font-size: 0.875rem;
        color: #6b6b6b;
        line-height: 1.4;
        margin-bottom: 0.5rem;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .meta-row {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        font-size: 0.8125rem;
        color: #6b6b6b;
    }

    .separator {
        color: #6b6b6b;
    }

    .member-only {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        color: #ffc017;
    }

    .star-icon {
        width: 0.75rem;
        height: 0.75rem;
    }

    .actions {
        display: flex;
        gap: 0.25rem;
        margin-left: auto;
    }

    .action-btn {
        background: none;
        border: none;
        color: #6b6b6b;
        padding: 0.25rem;
        cursor: pointer;
        border-radius: 50%;
    }

    .action-btn:hover {
        color: #242424;
    }

    :global(.action-icon) {
        width: 1.25rem;
        height: 1.25rem;
    }

    .thumbnail {
        width: 112px;
        height: 112px;
        flex-shrink: 0;
    }

    .thumbnail img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
</style>
