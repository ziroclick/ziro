<script lang="ts">
    /**
     * Dev.to Article Preview
     * Simulates Dev.to article card style
     */
    import { Heart, MessageCircle, Bookmark } from "lucide-svelte";

    export let content: string = "";
    export let title: string = "Your Article Title";
    export const username: string = "ziro_cms";
    export let displayName: string = "ZIRO CMS";
    export let avatar: string = "";
    export let image: string | null = null;
    export let tags: string[] = ["webdev", "javascript", "tutorial"];
    export let readTime: string = "5 min read";
</script>

<div class="devto-preview">
    <!-- Cover Image -->
    {#if image}
        <div class="cover-image">
            <img src={image} alt="" />
        </div>
    {/if}

    <!-- Content -->
    <div class="content">
        <!-- Author Info -->
        <div class="author">
            {#if avatar}
                <img src={avatar} alt="" class="avatar" />
            {:else}
                <div class="avatar-placeholder">
                    {displayName.charAt(0).toUpperCase()}
                </div>
            {/if}

            <div class="author-info">
                <span class="name">{displayName}</span>
                <span class="date">Dec 14 · {readTime}</span>
            </div>
        </div>

        <!-- Title -->
        <h2 class="title">{title}</h2>

        <!-- Tags -->
        <div class="tags">
            {#each tags.slice(0, 4) as tag}
                <span class="tag">#{tag}</span>
            {/each}
        </div>

        <!-- Excerpt -->
        {#if content}
            <p class="excerpt">
                {content.slice(0, 150)}{content.length > 150 ? "..." : ""}
            </p>
        {/if}

        <!-- Actions -->
        <div class="actions">
            <button class="action-btn reactions">
                <span class="emoji-stack">
                    <span class="emoji">❤️</span>
                    <span class="emoji">🦄</span>
                    <span class="emoji">🔥</span>
                </span>
                <span class="count">42 reactions</span>
            </button>

            <button class="action-btn comments">
                <MessageCircle class="action-icon" />
                <span class="count">12 comments</span>
            </button>

            <div class="right-actions">
                <span class="read-time">{readTime}</span>
                <button class="save-btn">
                    <Bookmark class="save-icon" />
                </button>
            </div>
        </div>
    </div>
</div>

<style>
    .devto-preview {
        background: #ffffff;
        border-radius: 0.5rem;
        overflow: hidden;
        max-width: 400px;
        font-family:
            -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
    }

    .cover-image {
        aspect-ratio: 16/9;
        overflow: hidden;
    }

    .cover-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .content {
        padding: 1rem 1.25rem;
    }

    .author {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
    }

    .avatar,
    .avatar-placeholder {
        width: 2rem;
        height: 2rem;
        border-radius: 50%;
        flex-shrink: 0;
    }

    .avatar-placeholder {
        background: linear-gradient(135deg, #3b49df, #2f3ab2);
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

    .name {
        font-size: 0.875rem;
        font-weight: 500;
        color: #3d3d3d;
    }

    .date {
        font-size: 0.75rem;
        color: #717171;
    }

    .title {
        font-size: 1.25rem;
        font-weight: 700;
        color: #171717;
        line-height: 1.3;
        margin-bottom: 0.5rem;
    }

    .title:hover {
        color: #3b49df;
    }

    .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        margin-bottom: 0.75rem;
    }

    .tag {
        font-size: 0.75rem;
        color: #717171;
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        transition: background 0.2s;
    }

    .tag:hover {
        background: rgba(59, 73, 223, 0.1);
        color: #3b49df;
    }

    .excerpt {
        font-size: 0.875rem;
        color: #525252;
        line-height: 1.5;
        margin-bottom: 0.75rem;
    }

    .actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding-top: 0.5rem;
        border-top: 1px solid #f0f0f0;
    }

    .action-btn {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        background: none;
        border: none;
        color: #717171;
        font-size: 0.8125rem;
        padding: 0.375rem 0.5rem;
        cursor: pointer;
        border-radius: 0.25rem;
        transition: background 0.2s;
    }

    .action-btn:hover {
        background: #f5f5f5;
        color: #171717;
    }

    .emoji-stack {
        display: flex;
        margin-left: -0.25rem;
    }

    .emoji {
        font-size: 0.875rem;
        margin-left: -0.25rem;
    }

    :global(.action-icon) {
        width: 1rem;
        height: 1rem;
    }

    .right-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-left: auto;
    }

    .read-time {
        font-size: 0.75rem;
        color: #a3a3a3;
    }

    .save-btn {
        background: none;
        border: none;
        color: #717171;
        padding: 0.375rem;
        cursor: pointer;
        border-radius: 0.25rem;
    }

    .save-btn:hover {
        background: #f5f5f5;
        color: #171717;
    }

    :global(.save-icon) {
        width: 1.25rem;
        height: 1.25rem;
    }
</style>
