<script lang="ts">
    /**
     * Hashnode Article Preview
     * Simulates Hashnode blog post card style
     */
    import { Heart, MessageCircle, Bookmark } from "lucide-svelte";

    export let content: string = "";
    export let title: string = "Your Article Title";
    export let username: string = "ZIRO CMS";
    export let avatar: string = "";
    export let image: string | null = null;
    export let tags: string[] = ["javascript", "webdev"];
    export let readTime: string = "5 min read";
    export let blogName: string = "ZIRO Blog";
</script>

<div class="hashnode-preview">
    <!-- Cover Image -->
    {#if image}
        <div class="cover">
            <img src={image} alt="" />
        </div>
    {/if}

    <div class="content">
        <!-- Author -->
        <div class="author-section">
            {#if avatar}
                <img src={avatar} alt="" class="avatar" />
            {:else}
                <div class="avatar-placeholder">
                    {username.charAt(0).toUpperCase()}
                </div>
            {/if}

            <div class="author-info">
                <span class="author-name">{username}</span>
                <span class="blog-name">{blogName}</span>
            </div>
        </div>

        <!-- Title -->
        <h2 class="title">{title}</h2>

        <!-- Excerpt -->
        {#if content}
            <p class="excerpt">
                {content.slice(0, 140)}{content.length > 140 ? "..." : ""}
            </p>
        {/if}

        <!-- Tags -->
        <div class="tags">
            {#each tags.slice(0, 3) as tag}
                <span class="tag">{tag}</span>
            {/each}
        </div>

        <!-- Footer -->
        <div class="footer">
            <div class="reactions">
                <button class="reaction-btn">
                    <Heart class="reaction-icon" />
                    <span>24</span>
                </button>
                <button class="reaction-btn">
                    <MessageCircle class="reaction-icon" />
                    <span>8</span>
                </button>
            </div>

            <div class="meta">
                <span class="read-time">{readTime}</span>
                <button class="bookmark-btn">
                    <Bookmark class="bookmark-icon" />
                </button>
            </div>
        </div>
    </div>
</div>

<style>
    .hashnode-preview {
        background: #1c1f26;
        border-radius: 1rem;
        overflow: hidden;
        max-width: 400px;
        font-family:
            "Inter",
            -apple-system,
            sans-serif;
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .cover {
        aspect-ratio: 16/9;
        overflow: hidden;
    }

    .cover img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s;
    }

    .hashnode-preview:hover .cover img {
        transform: scale(1.02);
    }

    .content {
        padding: 1.25rem;
    }

    .author-section {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 1rem;
    }

    .avatar,
    .avatar-placeholder {
        width: 2.25rem;
        height: 2.25rem;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .avatar-placeholder {
        background: linear-gradient(135deg, #2962ff, #2979ff);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
        font-size: 0.875rem;
    }

    .author-info {
        display: flex;
        flex-direction: column;
    }

    .author-name {
        font-size: 0.875rem;
        font-weight: 600;
        color: white;
    }

    .blog-name {
        font-size: 0.75rem;
        color: #9ca3af;
    }

    .title {
        font-size: 1.25rem;
        font-weight: 700;
        color: white;
        line-height: 1.35;
        margin-bottom: 0.5rem;
        transition: color 0.2s;
    }

    .hashnode-preview:hover .title {
        color: #2962ff;
    }

    .excerpt {
        font-size: 0.9375rem;
        color: #9ca3af;
        line-height: 1.5;
        margin-bottom: 1rem;
    }

    .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }

    .tag {
        font-size: 0.75rem;
        color: #2962ff;
        background: rgba(41, 98, 255, 0.15);
        padding: 0.25rem 0.625rem;
        border-radius: 9999px;
        font-weight: 500;
    }

    .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 1rem;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .reactions {
        display: flex;
        gap: 1rem;
    }

    .reaction-btn {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        background: none;
        border: none;
        color: #9ca3af;
        font-size: 0.8125rem;
        cursor: pointer;
        transition: color 0.2s;
    }

    .reaction-btn:hover {
        color: #ef4444;
    }

    :global(.reaction-icon) {
        width: 1rem;
        height: 1rem;
    }

    .meta {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .read-time {
        font-size: 0.75rem;
        color: #6b7280;
    }

    .bookmark-btn {
        background: none;
        border: none;
        color: #9ca3af;
        padding: 0.25rem;
        cursor: pointer;
        transition: color 0.2s;
    }

    .bookmark-btn:hover {
        color: #2962ff;
    }

    :global(.bookmark-icon) {
        width: 1.125rem;
        height: 1.125rem;
    }
</style>
