<script lang="ts">
    import { goto } from "$app/navigation";
    import {
        Loader2,
        Sparkles,
        AlertCircle,
        ArrowRight,
        Check,
    } from "lucide-svelte";
    import { authStore, isAuthenticated } from "$lib/stores";
    import { api, ApiClientError } from "$lib/api/client";
    import type { User } from "@ziro/types";

    // Form State
    let step = 1;
    let isLoading = false;
    let error = "";

    // Step 1: Organization
    let orgName = "";
    let slug = "";
    let isSlugEdited = false;

    // Step 2: User
    let email = "";
    let password = ""; // PIN
    let userName = "";

    // Redirect if already authenticated
    $: if ($isAuthenticated) {
        goto("/");
    }

    // Auto-generate slug from org name
    $: if (orgName && !isSlugEdited) {
        slug = orgName
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9-]/g, "-")
            .replace(/-+/g, "-");
    }

    function handleSlugChange() {
        isSlugEdited = true;
    }

    async function handleSignup() {
        if (!email || !password || !orgName || !slug) {
            error = "Please fill in all required fields";
            return;
        }

        if (password.length !== 6 || !/^\d+$/.test(password)) {
            error = "Password must be a 6-digit PIN";
            return;
        }

        error = "";
        isLoading = true;

        try {
            // Public API call
            const response = await api.post<{
                success: boolean;
                data: {
                    user: User;
                    accessToken: string;
                    refreshToken: string;
                    organization: any;
                    site: any;
                };
            }>("/platform/signup", {
                orgName,
                slug,
                email,
                password,
                userName: userName || undefined,
            });

            const { user, accessToken, refreshToken } = response.data;

            // Auto-login
            authStore.setSession(user, accessToken, refreshToken);

            // Redirect to welcome page
            goto("/welcome");
        } catch (err: any) {
            console.error(err);
            error = err.message || "Signup failed. Please try again.";
            isLoading = false;
        }
    }

    function nextStep() {
        if (step === 1) {
            if (!orgName || !slug) {
                error = "Please enter organization details";
                return;
            }
            error = "";
            step = 2;
        }
    }
</script>

<svelte:head>
    <title>Get Started | ZIRO Admin</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
            <div
                class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)] to-purple-500 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20"
            >
                <Sparkles class="w-8 h-8 text-white" />
            </div>
            <h1 class="text-2xl font-bold">Create your Workspace</h1>
            <p class="text-[var(--text-secondary)] mt-1">
                {#if step === 1}
                    Name your new organization
                {:else}
                    Create your admin account
                {/if}
            </p>
        </div>

        <!-- Signup Form -->
        <div class="glass-card p-8 relative overflow-hidden">
            <!-- Progress Bar -->
            <div
                class="absolute top-0 left-0 w-full h-1 bg-[var(--bg-secondary)]"
            >
                <div
                    class="h-full bg-[var(--accent-primary)] transition-all duration-300 ease-out"
                    style="width: {step === 1 ? '50%' : '100%'}"
                ></div>
            </div>

            <form
                on:submit|preventDefault={handleSignup}
                class="space-y-6 mt-4"
            >
                <!-- Error Message -->
                {#if error}
                    <div
                        class="p-4 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/20 flex items-center gap-3 animate-in fade-in slide-in-from-top-2"
                    >
                        <AlertCircle
                            class="w-5 h-5 text-[var(--error)] flex-shrink-0"
                        />
                        <p class="text-sm text-[var(--error)]">{error}</p>
                    </div>
                {/if}

                {#if step === 1}
                    <!-- Step 1: Organization -->
                    <div
                        class="space-y-4 animate-in fade-in slide-in-from-right-4"
                    >
                        <div>
                            <label
                                for="orgName"
                                class="block text-sm font-medium mb-2"
                                >Organization Name</label
                            >
                            <input
                                type="text"
                                id="orgName"
                                class="input w-full"
                                placeholder="Acme Corp"
                                bind:value={orgName}
                            />
                        </div>

                        <div>
                            <label
                                for="slug"
                                class="block text-sm font-medium mb-2"
                                >Workspace URL</label
                            >
                            <div class="flex items-center">
                                <span
                                    class="text-[var(--text-tertiary)] mr-2 text-sm"
                                    >ziro.app/</span
                                >
                                <input
                                    type="text"
                                    id="slug"
                                    class="input w-full font-mono text-sm"
                                    placeholder="acme-corp"
                                    bind:value={slug}
                                    on:input={handleSlugChange}
                                />
                            </div>
                            <p class="text-xs text-[var(--text-tertiary)] mt-2">
                                This will be your unique address.
                            </p>
                        </div>

                        <button
                            type="button"
                            class="btn-primary w-full justify-center mt-6"
                            on:click={nextStep}
                        >
                            Continue <ArrowRight class="w-4 h-4 ml-2" />
                        </button>
                    </div>
                {:else}
                    <!-- Step 2: User -->
                    <div
                        class="space-y-4 animate-in fade-in slide-in-from-right-4"
                    >
                        <div>
                            <label
                                for="userName"
                                class="block text-sm font-medium mb-2"
                                >Full Name</label
                            >
                            <input
                                type="text"
                                id="userName"
                                class="input w-full"
                                placeholder="John Doe"
                                bind:value={userName}
                            />
                        </div>

                        <div>
                            <label
                                for="email"
                                class="block text-sm font-medium mb-2"
                                >Email</label
                            >
                            <input
                                type="email"
                                id="email"
                                class="input w-full"
                                placeholder="you@company.com"
                                bind:value={email}
                            />
                        </div>

                        <div>
                            <label
                                for="password"
                                class="block text-sm font-medium mb-2"
                                >6-Digit PIN</label
                            >
                            <input
                                type="text"
                                id="password"
                                class="input w-full tracking-widest text-center"
                                placeholder="••••••"
                                maxlength="6"
                                bind:value={password}
                            />
                            <p
                                class="text-xs text-[var(--text-tertiary)] mt-2 text-center"
                            >
                                This PIN will be your secure password.
                            </p>
                        </div>

                        <button
                            type="submit"
                            class="btn-primary w-full justify-center mt-6"
                            disabled={isLoading}
                        >
                            {#if isLoading}
                                <Loader2 class="w-4 h-4 animate-spin mr-2" />
                                Creating Workspace...
                            {:else}
                                <Check class="w-4 h-4 mr-2" />
                                Create Account
                            {/if}
                        </button>

                        <button
                            type="button"
                            class="text-sm text-[var(--text-tertiary)] hover:text-[var(--text-primary)] w-full text-center mt-2"
                            on:click={() => (step = 1)}
                            disabled={isLoading}
                        >
                            Back to previous step
                        </button>
                    </div>
                {/if}
            </form>
        </div>

        <!-- Login Link -->
        <p class="text-center text-sm text-[var(--text-tertiary)] mt-6">
            Already have an account?
            <a
                href="/login"
                class="text-[var(--accent-primary)] hover:underline font-medium"
                >Log in</a
            >
        </p>
    </div>
</div>
