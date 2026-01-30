<script lang="ts">
    import { Star, Quote } from "lucide-svelte";

    export let quote: string;
    export let author: string;
    export let role: string = "";
    export let company: string = "";
    export let avatar: string = "";
    export let rating: number = 5;
</script>

<div class="testimonial-card">
    <div class="testimonial-quote">
        <Quote class="w-8 h-8 text-[var(--liquid-primary)] opacity-50" />
    </div>

    {#if rating > 0}
        <div class="flex gap-1 mb-4">
            {#each Array(5) as _, i}
                <Star
                    class="w-4 h-4 {i < rating
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'}"
                />
            {/each}
        </div>
    {/if}

    <blockquote class="testimonial-text">
        "{quote}"
    </blockquote>

    <div class="testimonial-author">
        {#if avatar}
            <img src={avatar} alt={author} class="testimonial-avatar" />
        {:else}
            <div class="testimonial-avatar-placeholder">
                {author.charAt(0)}
            </div>
        {/if}

        <div class="testimonial-info">
            <div class="testimonial-name">{author}</div>
            {#if role || company}
                <div class="testimonial-role">
                    {role}{#if role && company},
                    {/if}{company}
                </div>
            {/if}
        </div>
    </div>
</div>

<style>
    .testimonial-card {
        position: relative;
        padding: 2rem;
        border-radius: var(--radius-2xl);
        background: var(--liquid-surface);
        border: 1px solid var(--liquid-border);
        transition: all 0.3s ease;
    }

    .testimonial-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-lg);
    }

    .testimonial-quote {
        position: absolute;
        top: 1.5rem;
        right: 1.5rem;
    }

    .testimonial-text {
        font-size: 1.125rem;
        line-height: 1.75;
        color: var(--liquid-text);
        margin-bottom: 1.5rem;
    }

    .testimonial-author {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .testimonial-avatar {
        width: 3rem;
        height: 3rem;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid var(--liquid-border);
    }

    .testimonial-avatar-placeholder {
        width: 3rem;
        height: 3rem;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1.25rem;
        color: white;
        background: linear-gradient(
            135deg,
            var(--liquid-primary),
            var(--liquid-secondary)
        );
    }

    .testimonial-name {
        font-weight: 600;
        color: var(--liquid-text);
    }

    .testimonial-role {
        font-size: 0.875rem;
        color: var(--liquid-text-muted);
    }
</style>
