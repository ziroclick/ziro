<script lang="ts">
    export let data;
    const { post } = data;
</script>

<div
    class="min-h-screen bg-slate-950 text-slate-200 font-sans pt-32 pb-20 px-6"
>
    <div class="max-w-4xl mx-auto">
        {#if post}
            <h1 class="text-5xl font-extrabold text-white mb-8">
                {post.title}
            </h1>
            {#if post.featuredImage}
                <div
                    class="aspect-video bg-slate-900 rounded-xl overflow-hidden mb-10 border border-slate-800"
                >
                    <img
                        src={post.featuredImage}
                        alt={post.title}
                        class="w-full h-full object-cover"
                    />
                </div>
            {/if}
            <div class="prose prose-invert prose-lg max-w-none text-slate-400">
                {@html post.content}
            </div>
            <div class="mt-12 pt-12 border-t border-slate-800">
                <a href="/" class="text-blue-500 hover:text-blue-400 font-bold"
                    >← Back to Home</a
                >
            </div>
        {:else}
            <div class="text-center py-20">
                <h1 class="text-4xl font-bold text-white mb-4">
                    Service Not Found
                </h1>
                <p class="text-slate-400 mb-8">
                    The requested service page could not be found.
                </p>
                <a
                    href="/"
                    class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition"
                    >Go Home</a
                >
            </div>
        {/if}
    </div>
</div>
