<script lang="ts">
    import {
        Loader2,
        Sparkles,
        AlertCircle,
        ArrowRight,
        Check,
    } from "lucide-svelte";

    // Form State
    let step = 1;
    let isLoading = false;
    let error = "";
    let success = false;
    let createdSite = "";

    // Step 1: Organization
    let orgName = "";
    let slug = "";
    let isSlugEdited = false;

    // Step 2: User
    let email = "";
    let password = "";
    let userName = "";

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
            const apiUrl =
                import.meta.env.VITE_API_URL || "https://api.ziro.click";
            const response = await fetch(`${apiUrl}/api/onboarding/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    businessName: orgName,
                    subdomain: slug,
                    email,
                    password,
                    name: userName || email.split("@")[0],
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error?.message || data.message || "Signup failed",
                );
            }

            // Success!
            success = true;
            createdSite = `https://${slug}.ziro.click`;
        } catch (err: any) {
            console.error(err);
            error = err.message || "Signup failed. Please try again.";
        }
        isLoading = false;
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

    function goToAdmin() {
        window.location.href = "https://admin.ziro.click/login";
    }
</script>

<svelte:head>
    <title>Get Started | ZIRO</title>
    <meta
        name="description"
        content="Create your ZIRO account and start building your website in minutes."
    />
</svelte:head>

<div
    class="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center p-4"
>
    <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
            <div
                class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20"
            >
                <Sparkles class="w-8 h-8 text-white" />
            </div>
            {#if success}
                <h1 class="text-2xl font-bold text-white">
                    Welcome to ZIRO! 🎉
                </h1>
                <p class="text-gray-400 mt-1">Your workspace is ready</p>
            {:else}
                <h1 class="text-2xl font-bold text-white">
                    Create your Workspace
                </h1>
                <p class="text-gray-400 mt-1">
                    {#if step === 1}
                        Name your new organization
                    {:else}
                        Create your admin account
                    {/if}
                </p>
            {/if}
        </div>

        {#if success}
            <!-- Success State -->
            <div
                class="bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8 text-center"
            >
                <div
                    class="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center mb-6"
                >
                    <Check class="w-8 h-8 text-green-400" />
                </div>

                <p class="text-gray-300 mb-4">Your site is live at:</p>
                <a
                    href={createdSite}
                    target="_blank"
                    class="text-xl font-mono text-violet-400 hover:text-violet-300 underline"
                >
                    {createdSite}
                </a>

                <p class="text-gray-400 text-sm mt-6 mb-4">
                    Check your email for login details.
                </p>

                <button
                    class="w-full py-3 px-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium rounded-xl transition-all"
                    on:click={goToAdmin}
                >
                    Go to Admin Dashboard
                </button>
            </div>
        {:else}
            <!-- Signup Form -->
            <div
                class="bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8 relative overflow-hidden"
            >
                <!-- Progress Bar -->
                <div class="absolute top-0 left-0 w-full h-1 bg-gray-700">
                    <div
                        class="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300 ease-out"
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
                            class="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3"
                        >
                            <AlertCircle
                                class="w-5 h-5 text-red-400 flex-shrink-0"
                            />
                            <p class="text-sm text-red-400">{error}</p>
                        </div>
                    {/if}

                    {#if step === 1}
                        <!-- Step 1: Organization -->
                        <div class="space-y-4">
                            <div>
                                <label
                                    for="orgName"
                                    class="block text-sm font-medium text-gray-200 mb-2"
                                >
                                    Organization Name
                                </label>
                                <input
                                    type="text"
                                    id="orgName"
                                    class="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                                    placeholder="Acme Corp"
                                    bind:value={orgName}
                                />
                            </div>

                            <div>
                                <label
                                    for="slug"
                                    class="block text-sm font-medium text-gray-200 mb-2"
                                >
                                    Workspace URL
                                </label>
                                <div class="flex items-center">
                                    <span class="text-gray-500 mr-2 text-sm"
                                        >.ziro.click</span
                                    >
                                    <input
                                        type="text"
                                        id="slug"
                                        class="flex-1 px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-xl text-white font-mono text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                                        placeholder="acme-corp"
                                        bind:value={slug}
                                        on:input={handleSlugChange}
                                    />
                                </div>
                                <p class="text-xs text-gray-500 mt-2">
                                    This will be your unique address.
                                </p>
                            </div>

                            <button
                                type="button"
                                class="w-full py-3 px-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2"
                                on:click={nextStep}
                            >
                                Continue <ArrowRight class="w-4 h-4" />
                            </button>
                        </div>
                    {:else}
                        <!-- Step 2: User -->
                        <div class="space-y-4">
                            <div>
                                <label
                                    for="userName"
                                    class="block text-sm font-medium text-gray-200 mb-2"
                                >
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    id="userName"
                                    class="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                                    placeholder="John Doe"
                                    bind:value={userName}
                                />
                            </div>

                            <div>
                                <label
                                    for="email"
                                    class="block text-sm font-medium text-gray-200 mb-2"
                                >
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    class="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                                    placeholder="you@company.com"
                                    bind:value={email}
                                />
                            </div>

                            <div>
                                <label
                                    for="password"
                                    class="block text-sm font-medium text-gray-200 mb-2"
                                >
                                    6-Digit PIN
                                </label>
                                <input
                                    type="text"
                                    id="password"
                                    class="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-xl text-white tracking-widest text-center placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                                    placeholder="••••••"
                                    maxlength="6"
                                    bind:value={password}
                                />
                                <p
                                    class="text-xs text-gray-500 mt-2 text-center"
                                >
                                    This PIN will be your secure password.
                                </p>
                            </div>

                            <button
                                type="submit"
                                class="w-full py-3 px-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={isLoading}
                            >
                                {#if isLoading}
                                    <Loader2 class="w-4 h-4 animate-spin" />
                                    Creating Workspace...
                                {:else}
                                    <Check class="w-4 h-4" />
                                    Create Account
                                {/if}
                            </button>

                            <button
                                type="button"
                                class="w-full text-center text-sm text-gray-500 hover:text-gray-300"
                                on:click={() => (step = 1)}
                                disabled={isLoading}
                            >
                                Back to previous step
                            </button>
                        </div>
                    {/if}
                </form>
            </div>
        {/if}

        <!-- Login Link -->
        <p class="text-center text-sm text-gray-500 mt-6">
            Already have an account?
            <a
                href="https://admin.ziro.click/login"
                class="text-violet-400 hover:underline font-medium"
            >
                Log in
            </a>
        </p>
    </div>
</div>
