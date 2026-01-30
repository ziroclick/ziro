<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import { socialStore } from "$lib/stores/social";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import { X, Globe, Loader2 } from "lucide-svelte";
    import { fade, scale } from "svelte/transition";

    const dispatch = createEventDispatcher();

    // Local State
    let handle = "";
    let appPassword = "";
    let isConnecting = false;
    let error = "";

    async function connect() {
        if (!handle.trim() || !appPassword.trim()) {
            error = "Please enter your handle and app password";
            return;
        }

        isConnecting = true;
        error = "";

        try {
            const response = await fetch("/api/social/connect/bluesky", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    handle: handle.trim(),
                    appPassword: appPassword.trim(),
                }),
            });
            const data = await response.json();

            if (data.success) {
                await socialStore.fetchAccounts();
                socialStore.togglePlatform("bluesky");
                dispatch("success");
                close();
            } else {
                error = data.error || "Failed to connect";
            }
        } catch {
            error = "Network error. Please try again.";
        } finally {
            isConnecting = false;
        }
    }

    function close() {
        dispatch("close");
    }
</script>

<div
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    transition:fade={{ duration: 200 }}
>
    <div
        in:scale={{ start: 0.95, duration: 200, delay: 50 }}
        out:scale={{ start: 0.95, duration: 150 }}
    >
        <GlassCard className="w-full max-w-md relative">
            <button
                class="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                on:click={close}
            >
                <X class="w-5 h-5" />
            </button>

            <div class="flex items-center gap-3 mb-6">
                <div
                    class="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500"
                >
                    <Globe class="w-5 h-5" />
                </div>
                <div>
                    <h3 class="font-bold text-lg">Connect Bluesky</h3>
                    <p class="text-sm text-[var(--text-secondary)]">
                        Enter your credentials
                    </p>
                </div>
            </div>

            <div class="space-y-4">
                <GlossInput
                    label="Handle (e.g. alice.bsky.social)"
                    placeholder="user.bsky.social"
                    bind:value={handle}
                />
                <GlossInput
                    label="App Password"
                    type="password"
                    placeholder="xxxx-xxxx-xxxx-xxxx"
                    bind:value={appPassword}
                />

                {#if error}
                    <div
                        class="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-2"
                    >
                        <X class="w-4 h-4" />
                        {error}
                    </div>
                {/if}

                <div class="pt-2 flex justify-end gap-3">
                    <LiquidButton variant="ghost" on:click={close}
                        >Cancel</LiquidButton
                    >
                    <LiquidButton
                        variant="primary"
                        on:click={connect}
                        disabled={isConnecting}
                    >
                        {#if isConnecting}
                            <Loader2 class="w-4 h-4 mr-2 animate-spin" /> Connecting...
                        {:else}
                            Connect Bluesky
                        {/if}
                    </LiquidButton>
                </div>
            </div>
        </GlassCard>
    </div>
</div>
