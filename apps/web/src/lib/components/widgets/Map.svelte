<script lang="ts">
    export let address: string = "";
    export let zoom: number = 14;
    export let height: number = 400;

    $: mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
</script>

<div
    class="w-full rounded-xl overflow-hidden shadow-lg bg-gray-100"
    style="height: {height}px"
>
    {#if address}
        <iframe
            title="Map"
            width="100%"
            height="100%"
            src={mapUrl}
            frameborder="0"
            scrolling="no"
            marginheight="0"
            marginwidth="0"
        ></iframe>
    {:else}
        <div
            class="w-full h-full flex items-center justify-center text-gray-400"
        >
            <p>Enter an address to display map</p>
        </div>
    {/if}
</div>
