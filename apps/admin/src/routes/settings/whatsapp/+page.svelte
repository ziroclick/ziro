<script lang="ts">
    import { onMount } from "svelte";
    import {
        MessageSquare,
        Save,
        Loader2,
        CheckCircle2,
        AlertCircle,
        Copy,
    } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import { toastStore } from "$lib/stores/toast";
    import { api } from "$lib/api/client";

    // State
    let isLoading = false;
    let isSaving = false;

    // For now we mock the data, in reality we should fetch from backend
    let config = {
        phoneNumberId: "",
        wabaId: "",
        token: "",
        verifyToken: "ziro-whatsapp-verify",
    };

    let webhookUrl = "https://api.ziro.app/api/whatsapp/webhook";

    onMount(async () => {
        // In a real app we'd fetch existing config here
        // For now we assume env vars are used if not overridden
    });

    async function handleSave() {
        isSaving = true;
        try {
            // Simulate save
            await new Promise((r) => setTimeout(r, 1000));
            // await api.post('/settings/whatsapp', config);
            toastStore.success("Configuration saved");
        } catch {
            toastStore.error("Failed to save configuration");
        } finally {
            isSaving = false;
        }
    }

    function copyToClipboard(text: string, label: string) {
        navigator.clipboard.writeText(text);
        toastStore.success(`${label} copied!`);
    }
</script>

<svelte:head>
    <title>WhatsApp Settings | ZIRO</title>
</svelte:head>

<div class="space-y-8 animate-in max-w-4xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-semibold flex items-center gap-2">
                <MessageSquare class="w-6 h-6 text-green-500" />
                WhatsApp API
            </h1>
            <p class="text-[var(--text-secondary)] mt-1">
                Configure Meta Cloud API for automated messaging.
            </p>
        </div>
    </div>

    <div class="grid gap-6">
        <!-- Webhook Configuration -->
        <GlassCard className="p-6">
            <h2 class="text-lg font-medium mb-4 flex items-center gap-2">
                <CheckCircle2 class="w-4 h-4 text-[var(--accent-primary)]" />
                Webhook Configuration
            </h2>
            <p class="text-sm text-[var(--text-secondary)] mb-6">
                Enter these values in your Meta App Dashboard under WhatsApp >
                Configuration.
            </p>

            <div class="space-y-4">
                <div
                    class="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)]"
                >
                    <label
                        class="text-xs text-[var(--text-tertiary)] uppercase font-bold mb-1 block"
                        >Callback URL</label
                    >
                    <div class="flex items-center gap-2">
                        <code class="flex-1 font-mono text-sm"
                            >{webhookUrl}</code
                        >
                        <button
                            class="p-2 hover:bg-[var(--bg-card)] rounded transition-colors"
                            on:click={() =>
                                copyToClipboard(webhookUrl, "Webhook URL")}
                        >
                            <Copy class="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div
                    class="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)]"
                >
                    <label
                        class="text-xs text-[var(--text-tertiary)] uppercase font-bold mb-1 block"
                        >Verify Token</label
                    >
                    <div class="flex items-center gap-2">
                        <code class="flex-1 font-mono text-sm"
                            >{config.verifyToken}</code
                        >
                        <button
                            class="p-2 hover:bg-[var(--bg-card)] rounded transition-colors"
                            on:click={() =>
                                copyToClipboard(
                                    config.verifyToken,
                                    "Verify Token",
                                )}
                        >
                            <Copy class="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </GlassCard>

        <!-- Credentials -->
        <GlassCard className="p-6">
            <h2 class="text-lg font-medium mb-4">API Credentials</h2>
            <div class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="space-y-2">
                        <label class="text-sm font-medium"
                            >Phone Number ID</label
                        >
                        <GlossInput
                            bind:value={config.phoneNumberId}
                            placeholder="e.g. 100609346..."
                        />
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium"
                            >WhatsApp Business Account ID</label
                        >
                        <GlossInput
                            bind:value={config.wabaId}
                            placeholder="e.g. 100609346..."
                        />
                    </div>
                </div>

                <div class="space-y-2">
                    <label class="text-sm font-medium"
                        >System User Access Token</label
                    >
                    <GlossInput
                        type="password"
                        bind:value={config.token}
                        placeholder="EAAG..."
                    />
                    <p class="text-xs text-[var(--text-tertiary)]">
                        Permanent token from System Users in Business Manager.
                    </p>
                </div>

                <div class="pt-4 flex justify-end">
                    <LiquidButton
                        variant="primary"
                        on:click={handleSave}
                        disabled={isSaving}
                    >
                        {#if isSaving}
                            <Loader2 class="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                        {:else}
                            <Save class="w-4 h-4 mr-2" />
                            Save Settings
                        {/if}
                    </LiquidButton>
                </div>
            </div>
        </GlassCard>

        <!-- Testing -->
        <GlassCard className="p-6">
            <h2 class="text-lg font-medium mb-4">Test Connection</h2>
            <div
                class="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)]"
            >
                <div class="flex items-center gap-3">
                    <AlertCircle class="w-5 h-5 text-[var(--text-tertiary)]" />
                    <div class="text-sm">
                        <p class="font-medium">Send a test message</p>
                        <p class="text-[var(--text-tertiary)]">
                            Sends a "Hello World" template to your test number.
                        </p>
                    </div>
                </div>
                <LiquidButton variant="secondary" size="sm">
                    Send Test
                </LiquidButton>
            </div>
        </GlassCard>
    </div>
</div>
