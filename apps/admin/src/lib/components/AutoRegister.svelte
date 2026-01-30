<script lang="ts">
  import { createEventDispatcher, onMount, onDestroy } from "svelte";
  import {
    Bot,
    Check,
    Loader2,
    AlertCircle,
    Mail,
    User,
    Lock,
    Shield,
    ExternalLink,
    RefreshCw,
    ChevronRight,
    Eye,
    EyeOff,
  } from "lucide-svelte";

  export let platform: string;
  export let platformName: string;
  export const platformColor: string = "#8b5cf6";

  const dispatch = createEventDispatcher();

  type Step =
    | "intro"
    | "details"
    | "registering"
    | "captcha"
    | "verify"
    | "complete"
    | "error";

  let currentStep: Step = "intro";
  let email = "";
  let username = "";
  let password = "";
  let showPassword = false;
  let errorMessage = "";
  let registrationProgress = 0;
  let captchaUrl = "";
  let verificationSent = false;

  // Registration URLs for each platform
  const platformUrls: Record<string, string> = {
    twitter: "https://twitter.com/i/flow/signup",
    instagram: "https://www.instagram.com/accounts/emailsignup/",
    facebook: "https://www.facebook.com/r.php",
    linkedin: "https://www.linkedin.com/signup",
    threads: "https://www.threads.net/login",
    bluesky: "https://bsky.app/",
    tiktok: "https://www.tiktok.com/signup",
    youtube: "https://accounts.google.com/signup",
  };

  // Simulate registration steps
  const registrationSteps = [
    { label: "Opening registration page...", progress: 10 },
    { label: "Filling in your details...", progress: 30 },
    { label: "Accepting terms...", progress: 50 },
    { label: "Submitting form...", progress: 70 },
    { label: "Waiting for CAPTCHA...", progress: 85 },
  ];

  let currentRegistrationStep = 0;
  let registrationInterval: ReturnType<typeof setInterval> | null = null;

  async function startRegistration() {
    if (!email || !username) {
      errorMessage = "Please fill in all required fields";
      return;
    }

    currentStep = "registering";
    registrationProgress = 0;
    currentRegistrationStep = 0;

    // In production, this would call the backend API that uses Playwright
    // For demo, we simulate the steps
    registrationInterval = setInterval(() => {
      if (currentRegistrationStep < registrationSteps.length) {
        registrationProgress =
          registrationSteps[currentRegistrationStep].progress;
        currentRegistrationStep++;
      } else {
        clearInterval(registrationInterval!);
        // Show CAPTCHA step
        currentStep = "captcha";
      }
    }, 1500);
  }

  function handleCaptchaSolved() {
    currentStep = "verify";
    verificationSent = true;

    // Simulate sending verification email
    setTimeout(() => {
      // In production, poll for email verification
    }, 1000);
  }

  function completeRegistration() {
    currentStep = "complete";
    setTimeout(() => {
      dispatch("complete", {
        platform,
        username: username.startsWith("@") ? username : `@${username}`,
        email,
      });
    }, 2000);
  }

  function openInBrowser() {
    window.open(platformUrls[platform], "_blank");
  }

  function retry() {
    currentStep = "intro";
    errorMessage = "";
    registrationProgress = 0;
  }

  onDestroy(() => {
    if (registrationInterval) {
      clearInterval(registrationInterval);
    }
  });
</script>

<div class="space-y-6">
  <!-- Step: Intro -->
  {#if currentStep === "intro"}
    <div class="text-center space-y-4">
      <div
        class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center"
      >
        <Bot class="w-8 h-8 text-violet-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">
          AI-Assisted Registration
        </h3>
        <p class="text-sm text-white/50 mt-1">
          I'll create your {platformName} account automatically. You just need to
          solve the CAPTCHA and verify your email.
        </p>
      </div>
    </div>

    <div class="space-y-3">
      <div class="flex items-center gap-3 p-3 rounded-xl bg-white/5">
        <div
          class="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-sm font-medium text-violet-400"
        >
          1
        </div>
        <p class="text-sm text-white/70">Enter your details below</p>
      </div>
      <div class="flex items-center gap-3 p-3 rounded-xl bg-white/5">
        <div
          class="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-sm font-medium text-violet-400"
        >
          2
        </div>
        <p class="text-sm text-white/70">I'll fill the registration form</p>
      </div>
      <div class="flex items-center gap-3 p-3 rounded-xl bg-white/5">
        <div
          class="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-sm font-medium text-violet-400"
        >
          3
        </div>
        <p class="text-sm text-white/70">You solve the CAPTCHA (if any)</p>
      </div>
      <div class="flex items-center gap-3 p-3 rounded-xl bg-white/5">
        <div
          class="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center text-sm font-medium text-violet-400"
        >
          4
        </div>
        <p class="text-sm text-white/70">Verify your email & done!</p>
      </div>
    </div>

    <button
      class="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
      on:click={() => (currentStep = "details")}
    >
      Let's Start
      <ChevronRight class="w-4 h-4" />
    </button>

    <!-- Step: Enter Details -->
  {:else if currentStep === "details"}
    <div class="space-y-4">
      <div class="space-y-2">
        <label for="autoreg-email" class="text-sm text-white/50">Email</label>
        <div class="relative">
          <Mail
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30"
          />
          <input
            id="autoreg-email"
            type="email"
            bind:value={email}
            placeholder="you@example.com"
            class="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div class="space-y-2">
        <label for="autoreg-username" class="text-sm text-white/50"
          >Username</label
        >
        <div class="relative">
          <User
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30"
          />
          <input
            id="autoreg-username"
            type="text"
            bind:value={username}
            placeholder="ziro_cms"
            class="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div class="space-y-2">
        <label for="autoreg-password" class="text-sm text-white/50"
          >Password (auto-generated)</label
        >
        <div class="relative">
          <Lock
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30"
          />
          {#if showPassword}
            <input
              id="autoreg-password"
              type="text"
              bind:value={password}
              placeholder="••••••••••••"
              class="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-12 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
            />
          {:else}
            <input
              id="autoreg-password"
              type="password"
              bind:value={password}
              placeholder="••••••••••••"
              class="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-12 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500"
            />
          {/if}
          <button
            class="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
            on:click={() => (showPassword = !showPassword)}
          >
            {#if showPassword}
              <EyeOff class="w-4 h-4" />
            {:else}
              <Eye class="w-4 h-4" />
            {/if}
          </button>
        </div>
        <button class="text-xs text-violet-400 hover:text-violet-300"
          >Generate secure password</button
        >
      </div>

      {#if errorMessage}
        <div
          class="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20"
        >
          <AlertCircle class="w-4 h-4 text-red-400 shrink-0" />
          <p class="text-sm text-red-300">{errorMessage}</p>
        </div>
      {/if}
    </div>

    <div class="flex gap-3">
      <button
        class="flex-1 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 transition-colors"
        on:click={() => (currentStep = "intro")}
      >
        Back
      </button>
      <button
        class="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        on:click={startRegistration}
      >
        Start Registration
        <ChevronRight class="w-4 h-4" />
      </button>
    </div>

    <!-- Step: Registering -->
  {:else if currentStep === "registering"}
    <div class="text-center space-y-6">
      <div class="relative w-20 h-20 mx-auto">
        <div
          class="absolute inset-0 rounded-full border-4 border-white/10"
        ></div>
        <div
          class="absolute inset-0 rounded-full border-4 border-violet-500 border-t-transparent animate-spin"
          style="--tw-rotate: {registrationProgress * 3.6}deg;"
        ></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-lg font-semibold text-white"
            >{registrationProgress}%</span
          >
        </div>
      </div>

      <div>
        <h3 class="text-lg font-semibold text-white">
          Creating your account...
        </h3>
        <p class="text-sm text-white/50 mt-1">
          {registrationSteps[
            Math.min(currentRegistrationStep, registrationSteps.length - 1)
          ]?.label || "Processing..."}
        </p>
      </div>

      <div class="bg-white/5 rounded-xl p-4 text-left">
        <p class="text-xs text-white/40 mb-2">Progress</p>
        <div class="space-y-2">
          {#each registrationSteps as step, i}
            <div class="flex items-center gap-2">
              {#if i < currentRegistrationStep}
                <Check class="w-4 h-4 text-green-400" />
              {:else if i === currentRegistrationStep}
                <Loader2 class="w-4 h-4 text-violet-400 animate-spin" />
              {:else}
                <div class="w-4 h-4 rounded-full border border-white/20"></div>
              {/if}
              <span
                class="text-sm {i <= currentRegistrationStep
                  ? 'text-white'
                  : 'text-white/40'}"
              >
                {step.label}
              </span>
            </div>
          {/each}
        </div>
      </div>
    </div>

    <!-- Step: CAPTCHA -->
  {:else if currentStep === "captcha"}
    <div class="text-center space-y-4">
      <div
        class="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 flex items-center justify-center"
      >
        <Shield class="w-8 h-8 text-amber-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Solve the CAPTCHA</h3>
        <p class="text-sm text-white/50 mt-1">
          Complete the security check to continue
        </p>
      </div>
    </div>

    <!-- CAPTCHA placeholder - In production, this would embed the actual CAPTCHA -->
    <div class="border border-white/10 rounded-xl overflow-hidden">
      <div class="bg-white/5 p-4 flex items-center justify-between">
        <span class="text-sm text-white/70">Security Check</span>
        <button class="text-white/40 hover:text-white">
          <RefreshCw class="w-4 h-4" />
        </button>
      </div>
      <div class="aspect-video bg-[#1a1a2e] flex items-center justify-center">
        <!-- This would be an iframe to the CAPTCHA in production -->
        <div class="text-center p-8">
          <Shield class="w-12 h-12 mx-auto mb-4 text-white/20" />
          <p class="text-sm text-white/40 mb-4">CAPTCHA would appear here</p>
          <button
            class="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 text-sm hover:bg-green-500/30 transition-colors"
            on:click={handleCaptchaSolved}
          >
            Simulate: I solved the CAPTCHA
          </button>
        </div>
      </div>
    </div>

    <div class="flex items-start gap-3 p-3 rounded-xl bg-white/5">
      <AlertCircle class="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
      <p class="text-xs text-white/50">
        The CAPTCHA is displayed directly from {platformName}. We don't have
        access to your solution.
      </p>
    </div>

    <!-- Step: Email Verification -->
  {:else if currentStep === "verify"}
    <div class="text-center space-y-4">
      <div
        class="w-16 h-16 mx-auto rounded-2xl bg-blue-500/10 flex items-center justify-center"
      >
        <Mail class="w-8 h-8 text-blue-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Verify your email</h3>
        <p class="text-sm text-white/50 mt-1">
          We sent a verification link to <span class="text-white">{email}</span>
        </p>
      </div>
    </div>

    <div class="bg-white/5 rounded-xl p-4 space-y-3">
      <div class="flex items-center gap-3">
        <Loader2 class="w-4 h-4 text-violet-400 animate-spin" />
        <span class="text-sm text-white/70"
          >Waiting for email verification...</span
        >
      </div>
      <p class="text-xs text-white/40">
        Click the link in your email, then come back here. We'll detect it
        automatically.
      </p>
    </div>

    <div class="flex gap-3">
      <button
        class="flex-1 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
      >
        <RefreshCw class="w-4 h-4" />
        Resend email
      </button>
      <button
        class="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:opacity-90 transition-opacity"
        on:click={completeRegistration}
      >
        I verified my email
      </button>
    </div>

    <!-- Step: Complete -->
  {:else if currentStep === "complete"}
    <div class="text-center space-y-4">
      <div
        class="w-16 h-16 mx-auto rounded-2xl bg-green-500/10 flex items-center justify-center"
      >
        <Check class="w-8 h-8 text-green-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Account created!</h3>
        <p class="text-sm text-white/50 mt-1">
          Your {platformName} account is ready to use
        </p>
      </div>

      <div class="bg-white/5 rounded-xl p-4">
        <div class="flex items-center justify-center gap-3">
          <div
            class="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold"
          >
            {username.charAt(0).toUpperCase()}
          </div>
          <div class="text-left">
            <p class="font-medium text-white">
              {username.startsWith("@") ? username : `@${username}`}
            </p>
            <p class="text-sm text-white/50">{email}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Step: Error -->
  {:else if currentStep === "error"}
    <div class="text-center space-y-4">
      <div
        class="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 flex items-center justify-center"
      >
        <AlertCircle class="w-8 h-8 text-red-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Something went wrong</h3>
        <p class="text-sm text-white/50 mt-1">
          {errorMessage || "Please try again"}
        </p>
      </div>
    </div>

    <div class="flex gap-3">
      <button
        class="flex-1 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
        on:click={openInBrowser}
      >
        <ExternalLink class="w-4 h-4" />
        Open manually
      </button>
      <button
        class="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:opacity-90 transition-opacity"
        on:click={retry}
      >
        Try again
      </button>
    </div>
  {/if}
</div>
