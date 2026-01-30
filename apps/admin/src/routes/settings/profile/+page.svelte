<script lang="ts">
    import { onMount } from "svelte";
    import { User, Mail, Camera, Loader2, Save } from "lucide-svelte";
    import { authStore, user } from "$lib/stores";
    import { toastStore } from "$lib/stores/toast";
    import { api } from "$lib/api/client";

    let isLoading = false;
    let isUploading = false;
    let fileInput: HTMLInputElement;

    let formData = {
        name: "",
        email: "",
        avatar: "",
    };

    // Initialize form with user data
    $: if ($user) {
        formData = {
            name: $user.name || "",
            email: $user.email || "",
            avatar: $user.avatar || "",
        };
    }

    async function handleAvatarSelect(event: Event) {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        if (!file) return;

        isUploading = true;
        try {
            const form = new FormData();
            form.append("file", file);
            form.append("visibility", "public");

            const response = await api.post<{
                success: boolean;
                data: { url: string };
            }>("/media/upload", form);
            if (response.success) {
                formData.avatar = response.data.url;
                toastStore.success("Avatar uploaded");
            }
        } catch (error) {
            toastStore.error("Failed to upload avatar");
            console.error(error);
        } finally {
            isUploading = false;
        }
    }

    async function handleSubmit() {
        isLoading = true;
        try {
            const success = await authStore.updateProfile({
                name: formData.name,
                // Email update might require re-verification in future, but API supports it
                // avatar is updated in formData
                avatar: formData.avatar,
            });

            if (success) {
                toastStore.success("Profile updated successfully");
            } else {
                toastStore.error(
                    $authStore.error || "Failed to update profile",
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
    <title>Profile Settings | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-2xl">
    <div>
        <h1 class="text-2xl font-semibold">Profile Settings</h1>
        <p class="text-[var(--text-secondary)] mt-1">
            Manage your public profile and preferences.
        </p>
    </div>

    <div class="glass-card p-6 space-y-8">
        <!-- Avatar Section -->
        <div class="flex items-center gap-6">
            <div class="relative group">
                <div
                    class="w-24 h-24 rounded-full overflow-hidden bg-[var(--bg-surface)] border-2 border-[var(--border-default)]"
                >
                    {#if formData.avatar}
                        <img
                            src={formData.avatar}
                            alt="Avatar"
                            class="w-full h-full object-cover"
                        />
                    {:else}
                        <div
                            class="w-full h-full flex items-center justify-center bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-3xl font-bold"
                        >
                            {(formData.name || "U").charAt(0).toUpperCase()}
                        </div>
                    {/if}

                    <!-- Upload Overlay -->
                    <button
                        class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        on:click={() => fileInput.click()}
                        disabled={isUploading}
                    >
                        {#if isUploading}
                            <Loader2 class="w-6 h-6 text-white animate-spin" />
                        {:else}
                            <Camera class="w-6 h-6 text-white" />
                        {/if}
                    </button>
                </div>
            </div>

            <div>
                <h3 class="font-medium">Profile Picture</h3>
                <p class="text-sm text-[var(--text-secondary)] mt-1">
                    Click the image to upload a new photo.<br />
                    JPG, PNG or GIF. Max 5MB.
                </p>
                <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    bind:this={fileInput}
                    on:change={handleAvatarSelect}
                />
            </div>
        </div>

        <form on:submit|preventDefault={handleSubmit} class="space-y-6">
            <!-- Name -->
            <div class="space-y-2">
                <label for="name" class="text-sm font-medium"
                    >Display Name</label
                >
                <div class="relative">
                    <User
                        class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
                    />
                    <input
                        id="name"
                        type="text"
                        bind:value={formData.name}
                        class="input pl-9 w-full"
                        placeholder="Your name"
                        required
                    />
                </div>
            </div>

            <!-- Email -->
            <div class="space-y-2">
                <label for="email" class="text-sm font-medium"
                    >Email Address</label
                >
                <div class="relative">
                    <Mail
                        class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]"
                    />
                    <input
                        id="email"
                        type="email"
                        value={formData.email}
                        disabled
                        class="input pl-9 w-full opacity-60 cursor-not-allowed"
                        title="Email cannot be changed directly"
                    />
                </div>
                <p class="text-xs text-[var(--text-tertiary)]">
                    Contact admin to change your email address.
                </p>
            </div>

            <!-- Actions -->
            <div
                class="pt-4 border-t border-[var(--border-default)] flex justify-end"
            >
                <button type="submit" class="btn-primary" disabled={isLoading}>
                    {#if isLoading}
                        <Loader2 class="w-4 h-4 animate-spin" />
                        Saving...
                    {:else}
                        <Save class="w-4 h-4" />
                        Save Changes
                    {/if}
                </button>
            </div>
        </form>
    </div>
</div>
