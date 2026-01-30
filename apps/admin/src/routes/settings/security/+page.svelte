<script lang="ts">
    import {
        Lock,
        Key,
        CheckCircle2,
        AlertCircle,
        Loader2,
    } from "lucide-svelte";
    import { authStore } from "$lib/stores";
    import { toastStore } from "$lib/stores/toast";

    let isLoading = false;

    let currentPassword = "";
    let newPassword = "";
    let confirmPassword = "";

    // Validation
    $: isValidLength = newPassword.length === 6;
    $: isNumeric = /^\d+$/.test(newPassword);
    $: passwordsMatch = newPassword === confirmPassword && newPassword !== "";
    $: canSubmit =
        isValidLength && isNumeric && passwordsMatch && currentPassword !== "";

    async function handleSubmit() {
        if (!canSubmit) return;

        isLoading = true;
        try {
            const success = await authStore.changePassword(
                currentPassword,
                newPassword,
            );

            if (success) {
                toastStore.success("Password changed successfully");
                // Reset form
                currentPassword = "";
                newPassword = "";
                confirmPassword = "";
            } else {
                toastStore.error(
                    $authStore.error || "Failed to change password",
                );
            }
        } catch (error) {
            toastStore.error("An unexpected error occurred");
        } finally {
            isLoading = false;
        }
    }
</script>

<svelte:head>
    <title>Security Settings | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-2xl">
    <div>
        <h1 class="text-2xl font-semibold">Security Settings</h1>
        <p class="text-[var(--text-secondary)] mt-1">
            Manage your password and security preferences.
        </p>
    </div>

    <div class="glass-card p-6">
        <h2 class="text-lg font-medium mb-6 flex items-center gap-2">
            <Lock class="w-5 h-5 text-[var(--accent-primary)]" />
            Change Password
        </h2>

        <form on:submit|preventDefault={handleSubmit} class="space-y-6">
            <!-- Current Password -->
            <div class="space-y-2">
                <label for="current" class="text-sm font-medium"
                    >Current Password</label
                >
                <div class="relative">
                    <Key
                        class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
                    />
                    <input
                        id="current"
                        type="password"
                        bind:value={currentPassword}
                        class="input pl-9 w-full"
                        placeholder="Enter current password"
                        required
                    />
                </div>
            </div>

            <div class="h-px bg-[var(--border-default)]"></div>

            <!-- New Password -->
            <div class="space-y-4">
                <div class="space-y-2">
                    <label for="new" class="text-sm font-medium"
                        >New 6-Digit PIN</label
                    >
                    <div class="relative">
                        <Lock
                            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
                        />
                        <input
                            id="new"
                            type="password"
                            bind:value={newPassword}
                            class="input pl-9 w-full"
                            placeholder="Enter new 6-digit PIN"
                            maxlength="6"
                            inputmode="numeric"
                            required
                        />
                    </div>
                </div>

                <div class="space-y-2">
                    <label for="confirm" class="text-sm font-medium"
                        >Confirm New PIN</label
                    >
                    <div class="relative">
                        <Lock
                            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
                        />
                        <input
                            id="confirm"
                            type="password"
                            bind:value={confirmPassword}
                            class="input pl-9 w-full"
                            placeholder="Confirm new PIN"
                            maxlength="6"
                            inputmode="numeric"
                            required
                        />
                    </div>
                </div>

                <!-- Password Requirements -->
                <div
                    class="bg-[var(--bg-surface)] p-4 rounded-lg space-y-2 text-sm"
                >
                    <p class="font-medium text-[var(--text-secondary)] mb-2">
                        PIN Requirements:
                    </p>

                    <div
                        class="flex items-center gap-2 {isValidLength &&
                        isNumeric
                            ? 'text-green-500'
                            : 'text-[var(--text-tertiary)]'}"
                    >
                        {#if isValidLength && isNumeric}
                            <CheckCircle2 class="w-4 h-4" />
                        {:else}
                            <div
                                class="w-4 h-4 border-2 border-current rounded-full"
                            ></div>
                        {/if}
                        <span>Must be exactly 6 digits</span>
                    </div>

                    <div
                        class="flex items-center gap-2 {passwordsMatch
                            ? 'text-green-500'
                            : 'text-[var(--text-tertiary)]'}"
                    >
                        {#if passwordsMatch}
                            <CheckCircle2 class="w-4 h-4" />
                        {:else}
                            <div
                                class="w-4 h-4 border-2 border-current rounded-full"
                            ></div>
                        {/if}
                        <span>PINs match</span>
                    </div>
                </div>
            </div>

            <!-- Actions -->
            <div class="pt-4 flex justify-end">
                <button
                    type="submit"
                    class="btn-primary"
                    disabled={isLoading || !canSubmit}
                >
                    {#if isLoading}
                        <Loader2 class="w-4 h-4 animate-spin" />
                        Changing Password...
                    {:else}
                        Change Password
                    {/if}
                </button>
            </div>
        </form>
    </div>
</div>
