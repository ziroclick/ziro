<script lang="ts">
    /**
     * TikTok Post Preview
     * Simulates TikTok video description/comment style
     */
    import {
        Heart,
        MessageCircle,
        Bookmark,
        Share2,
        Music,
    } from "lucide-svelte";

    export let content: string = "";
    export let username: string = "@ziro_cms";
    export let displayName: string = "ZIRO CMS";
    export let avatar: string = "";
    export let music: string = "Original Sound - ZIRO";
</script>

<div class="tiktok-preview">
    <!-- Video Area (simulated) -->
    <div class="video-area">
        <div class="video-placeholder">
            <div class="video-icon">▶</div>
            <span class="video-label">Video Preview</span>
        </div>

        <!-- Side Actions -->
        <div class="side-actions">
            <div class="avatar-container">
                {#if avatar}
                    <img src={avatar} alt="" class="avatar" />
                {:else}
                    <div class="avatar-placeholder">Z</div>
                {/if}
                <div class="follow-badge">+</div>
            </div>

            <button class="action-btn">
                <Heart class="action-icon" />
                <span>12.3K</span>
            </button>

            <button class="action-btn">
                <MessageCircle class="action-icon" />
                <span>456</span>
            </button>

            <button class="action-btn">
                <Bookmark class="action-icon" />
                <span>789</span>
            </button>

            <button class="action-btn">
                <Share2 class="action-icon" />
                <span>Share</span>
            </button>

            <div class="music-disc">
                <div class="disc-inner">🎵</div>
            </div>
        </div>

        <!-- Bottom Info -->
        <div class="bottom-info">
            <div class="user-info">
                <span class="username">{username}</span>
                <span class="display-name">· {displayName}</span>
            </div>

            <p class="caption">
                {content ||
                    "Your TikTok caption will appear here... #fyp #viral"}
            </p>

            <div class="music-info">
                <Music class="music-icon" />
                <span class="music-name">{music}</span>
            </div>
        </div>
    </div>
</div>

<style>
    .tiktok-preview {
        background: #000;
        border-radius: 1rem;
        overflow: hidden;
        max-width: 280px;
        font-family:
            "Inter",
            -apple-system,
            sans-serif;
        aspect-ratio: 9/16;
        position: relative;
    }

    .video-area {
        height: 100%;
        position: relative;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    }

    .video-placeholder {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        color: rgba(255, 255, 255, 0.3);
    }

    .video-icon {
        font-size: 3rem;
        margin-bottom: 0.5rem;
    }

    .video-label {
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.1em;
    }

    .side-actions {
        position: absolute;
        right: 0.75rem;
        bottom: 6rem;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.25rem;
    }

    .avatar-container {
        position: relative;
    }

    .avatar,
    .avatar-placeholder {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        border: 2px solid #fff;
    }

    .avatar-placeholder {
        background: linear-gradient(135deg, #ff0050, #00f2ea);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
    }

    .follow-badge {
        position: absolute;
        bottom: -0.25rem;
        left: 50%;
        transform: translateX(-50%);
        width: 1.25rem;
        height: 1.25rem;
        background: #ff0050;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 0.75rem;
        font-weight: bold;
    }

    .action-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
        background: none;
        border: none;
        color: white;
        cursor: pointer;
    }

    .action-btn span {
        font-size: 0.75rem;
        font-weight: 500;
    }

    :global(.action-icon) {
        width: 1.75rem;
        height: 1.75rem;
    }

    .music-disc {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        background: linear-gradient(135deg, #333, #1a1a1a);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: spin 3s linear infinite;
        border: 8px solid #222;
    }

    .disc-inner {
        font-size: 0.875rem;
    }

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }

    .bottom-info {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 3.5rem;
        padding: 1rem;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
    }

    .user-info {
        margin-bottom: 0.5rem;
    }

    .username {
        color: white;
        font-weight: 700;
        font-size: 0.9375rem;
    }

    .display-name {
        color: rgba(255, 255, 255, 0.7);
        font-size: 0.875rem;
    }

    .caption {
        color: white;
        font-size: 0.875rem;
        line-height: 1.4;
        margin-bottom: 0.75rem;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .music-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: white;
        font-size: 0.8125rem;
    }

    :global(.music-icon) {
        width: 0.875rem;
        height: 0.875rem;
    }

    .music-name {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        animation: marquee 8s linear infinite;
    }

    @keyframes marquee {
        0%,
        20% {
            transform: translateX(0);
        }
        80%,
        100% {
            transform: translateX(-50%);
        }
    }
</style>
