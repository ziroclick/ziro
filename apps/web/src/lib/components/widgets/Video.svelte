<script lang="ts">
    export let url: string = "";
    export let autoplay: boolean = false;
    export let controls: boolean = true;

    $: embedUrl = getEmbedUrl(url);

    function getEmbedUrl(inputUrl: string) {
        if (!inputUrl) return "";
        try {
            const urlObj = new URL(inputUrl);
            if (
                urlObj.hostname.includes("youtube.com") ||
                urlObj.hostname.includes("youtu.be")
            ) {
                const videoId =
                    urlObj.searchParams.get("v") || urlObj.pathname.slice(1);
                return `https://www.youtube.com/embed/${videoId}?autoplay=${autoplay ? 1 : 0}&controls=${controls ? 1 : 0}`;
            }
            if (urlObj.hostname.includes("vimeo.com")) {
                const videoId = urlObj.pathname.slice(1);
                return `https://player.vimeo.com/video/${videoId}?autoplay=${autoplay ? 1 : 0}`;
            }
        } catch (e) {
            return "";
        }
        return inputUrl; // Fallback
    }
</script>

<div
    class="w-full aspect-video bg-gray-100 rounded-xl overflow-hidden shadow-lg"
>
    {#if embedUrl}
        <iframe
            src={embedUrl}
            title="Video player"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
        ></iframe>
    {:else}
        <div
            class="w-full h-full flex items-center justify-center text-gray-400"
        >
            <p>No valid video URL provided</p>
        </div>
    {/if}
</div>
