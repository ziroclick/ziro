<script lang="ts">
    import { fade, fly } from "svelte/transition";
    import { onboardingStore } from "$lib/stores/onboarding-wizard";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import {
        Globe,
        Upload,
        ArrowRight,
        Loader2,
        Check,
        Sparkles,
        X,
    } from "lucide-svelte";

    let domainInput = "";

    // Steps Components
    // 1. Welcome / Choice
    // 2. Domain Input / Manual Input
    // 3. Scanning / Uploading
    // 4. Review & AI Generation
</script>

<div
    class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
>
    <!-- Progress / Step Indicator could go here -->

    <div class="w-full max-w-2xl relative">
        {#if $onboardingStore.step === "welcome"}
            <div in:fly={{ y: 20, duration: 400 }} out:fade>
                <GlassCard className="text-center space-y-8">
                    <div class="space-y-2">
                        <h1
                            class="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600"
                        >
                            Welcome to ZIRO
                        </h1>
                        <p class="text-xl text-[var(--text-secondary)]">
                            Let's set up your premium experience.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                        <button
                            class="group relative p-6 rounded-2xl border border-[var(--border-default)] hover:border-[var(--accent-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-all duration-300 text-left"
                            on:click={() => {
                                onboardingStore.setHasDomain(true);
                                onboardingStore.setStep("domain-check");
                            }}
                        >
                            <div
                                class="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 text-blue-500 group-hover:scale-110 transition-transform"
                            >
                                <Globe class="w-6 h-6" />
                            </div>
                            <h3 class="font-semibold text-lg mb-1">
                                I have a website
                            </h3>
                            <p class="text-sm text-[var(--text-secondary)]">
                                We'll scan it to extract your brands, colors,
                                and content automatically.
                            </p>
                        </button>

                        <button
                            class="group relative p-6 rounded-2xl border border-[var(--border-default)] hover:border-[var(--accent-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-all duration-300 text-left"
                            on:click={() => {
                                onboardingStore.setHasDomain(false);
                                onboardingStore.setStep("manual-upload");
                            }}
                        >
                            <div
                                class="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mb-4 text-purple-500 group-hover:scale-110 transition-transform"
                            >
                                <Upload class="w-6 h-6" />
                            </div>
                            <h3 class="font-semibold text-lg mb-1">
                                Start from scratch
                            </h3>
                            <p class="text-sm text-[var(--text-secondary)]">
                                Upload your assets or describe your business
                                manually.
                            </p>
                        </button>
                    </div>
                </GlassCard>
            </div>
        {:else if $onboardingStore.step === "domain-check"}
            <div in:fly={{ x: 20, duration: 400 }} out:fade>
                <GlassCard className="space-y-6">
                    <button
                        class="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 mb-2"
                        on:click={() => onboardingStore.setStep("welcome")}
                    >
                        <X class="w-4 h-4" /> Cancel
                    </button>

                    <div class="text-center space-y-2">
                        <h2 class="text-2xl font-bold">What's your domain?</h2>
                        <p class="text-[var(--text-secondary)]">
                            Enter your URL and our AI will do the rest.
                        </p>
                    </div>

                    <div class="space-y-4">
                        <GlossInput
                            placeholder="example.com"
                            bind:value={domainInput}
                        >
                            <Globe slot="icon" class="w-4 h-4" />
                        </GlossInput>

                        <LiquidButton
                            className="w-full"
                            size="lg"
                            on:click={() =>
                                onboardingStore.scanDomain(domainInput)}
                            disabled={!domainInput}
                        >
                            Scan Website <ArrowRight class="w-4 h-4 ml-2" />
                        </LiquidButton>
                    </div>
                </GlassCard>
            </div>
        {:else if $onboardingStore.step === "manual-upload"}
            <div in:fly={{ x: 20, duration: 400 }} out:fade>
                <GlassCard className="space-y-6">
                    <button
                        class="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 mb-2"
                        on:click={() => onboardingStore.setStep("welcome")}
                    >
                        <X class="w-4 h-4" /> Back
                    </button>

                    <div class="text-center space-y-2">
                        <h2 class="text-2xl font-bold">
                            Tell us about your brand
                        </h2>
                        <p class="text-[var(--text-secondary)]">
                            We'll generate a site based on your description.
                        </p>
                    </div>

                    <div class="space-y-4">
                        <GlossInput
                            label="Business Name"
                            placeholder="e.g. Acme Studio"
                        />

                        <div class="space-y-1.5">
                            <label
                                for="wizard-description"
                                class="text-xs font-medium text-[var(--text-secondary)] ml-1"
                                >Description</label
                            >
                            <textarea
                                id="wizard-description"
                                class="w-full rounded-[10px] px-3 py-2 text-sm bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-[var(--border-default)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-all min-h-[100px]"
                                placeholder="We are a creative agency focused on..."
                            ></textarea>
                        </div>

                        <div
                            class="border-2 border-dashed border-[var(--border-default)] rounded-xl p-8 text-center hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                        >
                            <Upload
                                class="w-8 h-8 text-[var(--text-tertiary)] mx-auto mb-2"
                            />
                            <p class="text-sm font-medium">
                                Upload Logo / Assets
                            </p>
                            <p class="text-xs text-[var(--text-secondary)]">
                                Drag & drop files here
                            </p>
                        </div>

                        <LiquidButton
                            className="w-full"
                            size="lg"
                            on:click={() =>
                                alert(
                                    "Proceeding to generation... (Not implemented in demo)",
                                )}
                        >
                            Generate Site <ArrowRight class="w-4 h-4 ml-2" />
                        </LiquidButton>
                    </div>
                </GlassCard>
            </div>
        {:else if $onboardingStore.step === "scanning"}
            <div in:fade out:fade class="text-center space-y-6">
                <div class="relative w-24 h-24 mx-auto">
                    <div
                        class="absolute inset-0 rounded-full border-4 border-t-[var(--accent-primary)] border-r-transparent border-b-transparent border-l-transparent animate-spin"
                    ></div>
                    <div
                        class="absolute inset-2 rounded-full border-4 border-b-purple-500 border-t-transparent border-l-transparent border-r-transparent animate-spin direction-reverse"
                    ></div>
                    <div
                        class="absolute inset-0 flex items-center justify-center"
                    >
                        <Sparkles
                            class="w-8 h-8 text-[var(--accent-primary)] animate-pulse"
                        />
                    </div>
                </div>
                <div class="space-y-2">
                    <h2 class="text-xl font-bold">Analyzing your brand...</h2>
                    <p class="text-[var(--text-secondary)]">
                        Extracting colors, logos, and vibes.
                    </p>
                </div>
            </div>
        {:else if $onboardingStore.step === "review"}
            <div in:fly={{ y: 20, duration: 400 }} out:fade>
                <GlassCard className="space-y-6">
                    <div class="text-center space-y-2">
                        <div
                            class="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto text-green-500"
                        >
                            <Check class="w-6 h-6" />
                        </div>
                        <h2 class="text-2xl font-bold">Analysis Complete!</h2>
                        <p class="text-[var(--text-secondary)]">
                            We found the following assets.
                        </p>
                    </div>

                    <div
                        class="bg-[var(--bg-surface)] rounded-xl p-4 space-y-4 border border-[var(--border-default)]"
                    >
                        <div class="space-y-2">
                            <label
                                for="wizard-title"
                                class="text-xs font-medium text-[var(--text-secondary)] uppercase"
                                >Title</label
                            >
                            <p id="wizard-title" class="font-medium text-lg">
                                {$onboardingStore.scrapedData?.title}
                            </p>
                        </div>

                        <div class="space-y-2">
                            <label
                                for="wizard-colors"
                                class="text-xs font-medium text-[var(--text-secondary)] uppercase"
                                >Detected Colors</label
                            >
                            <div
                                id="wizard-colors"
                                class="flex gap-2"
                                role="list"
                            >
                                {#each $onboardingStore.scrapedData?.colors || [] as color}
                                    <div
                                        class="w-8 h-8 rounded-full border border-[var(--border-default)] shadow-sm"
                                        style="background-color: {color}"
                                        role="listitem"
                                    ></div>
                                {/each}
                            </div>
                        </div>
                    </div>

                    <LiquidButton
                        className="w-full"
                        size="lg"
                        on:click={() => onboardingStore.generateSite()}
                    >
                        Generate My Site <Sparkles class="w-4 h-4 ml-2" />
                    </LiquidButton>
                </GlassCard>
            </div>
        {/if}
    </div>
</div>
