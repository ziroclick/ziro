<script lang="ts">
  import { goto } from "$app/navigation";
  import { Loader2, Sparkles, Eye, EyeOff, AlertCircle } from "lucide-svelte";
  import { authStore, isAuthenticated } from "$lib/stores";

  let email = "";
  let password = "";
  let showPassword = false;
  let isLoading = false;
  let error = "";

  // Redirect if already authenticated
  $: if ($isAuthenticated) {
    goto("/");
  }

  async function handleSubmit() {
    if (!email || !password) {
      error = "Please enter your email and password";
      return;
    }

    error = "";
    isLoading = true;

    const success = await authStore.login(email, password);

    if (success) {
      goto("/");
    } else {
      error = "Invalid email or password";
      isLoading = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === "Enter") {
      handleSubmit();
    }
  }
</script>

<svelte:head>
  <title>Login | ZIRO Admin</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-md">
    <!-- Logo -->
    <div class="text-center mb-8">
      <div
        class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)] to-purple-500 flex items-center justify-center mb-4"
      >
        <Sparkles class="w-8 h-8 text-white" />
      </div>
      <h1 class="text-2xl font-bold">ZIRO CMS</h1>
      <p class="text-[var(--text-secondary)] mt-1">Sign in to your account</p>
    </div>

    <!-- Login Form -->
    <div class="glass-card p-8">
      <form on:submit|preventDefault={handleSubmit} class="space-y-6">
        <!-- Error Message -->
        {#if error}
          <div
            class="p-4 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/20 flex items-center gap-3"
          >
            <AlertCircle class="w-5 h-5 text-[var(--error)] flex-shrink-0" />
            <p class="text-sm text-[var(--error)]">{error}</p>
          </div>
        {/if}

        <!-- Email -->
        <div>
          <label for="email" class="block text-sm font-medium mb-2">Email</label
          >
          <input
            type="email"
            id="email"
            class="input w-full"
            placeholder="you@example.com"
            bind:value={email}
            on:keydown={handleKeydown}
            disabled={isLoading}
            autocomplete="email"
          />
        </div>

        <!-- Password -->
        <div>
          <label for="password" class="block text-sm font-medium mb-2"
            >Password</label
          >
          <div class="relative">
            {#if showPassword}
              <input
                type="text"
                id="password"
                class="input w-full pr-10"
                placeholder="••••••••"
                bind:value={password}
                on:keydown={handleKeydown}
                disabled={isLoading}
                autocomplete="current-password"
              />
            {:else}
              <input
                type="password"
                id="password"
                class="input w-full pr-10"
                placeholder="••••••••"
                bind:value={password}
                on:keydown={handleKeydown}
                disabled={isLoading}
                autocomplete="current-password"
              />
            {/if}
            <button
              type="button"
              data-testid="password-toggle"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              on:click={() => (showPassword = !showPassword)}
            >
              {#if showPassword}
                <EyeOff class="w-4 h-4" />
              {:else}
                <Eye class="w-4 h-4" />
              {/if}
            </button>
          </div>
        </div>

        <!-- Remember & Forgot -->
        <div class="flex items-center justify-between">
          <label class="flex items-center gap-2">
            <input
              type="checkbox"
              class="rounded border-[var(--border-strong)]"
            />
            <span class="text-sm">Remember me</span>
          </label>
          <a
            href="/forgot-password"
            class="text-sm text-[var(--accent-primary)] hover:underline"
          >
            Forgot password?
          </a>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          class="btn-primary w-full justify-center"
          disabled={isLoading}
        >
          {#if isLoading}
            <Loader2 class="w-4 h-4 animate-spin" />
            Signing in...
          {:else}
            Sign in
          {/if}
        </button>
      </form>
    </div>

    <!-- Footer -->
    <p class="text-center text-sm text-[var(--text-tertiary)] mt-6">
      Powered by <span class="text-[var(--accent-primary)]">ZIRO CMS</span> on Cloudflare
    </p>
  </div>
</div>
