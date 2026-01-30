<script lang="ts">
    import { onMount } from "svelte";
    import {
        CreditCard,
        Check,
        Crown,
        Zap,
        Building2,
        ExternalLink,
        Loader2,
        AlertCircle,
        Sparkles,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

    interface Plan {
        id: string;
        name: string;
        price: number;
        priceFormatted: string;
        features: string[];
    }

    interface Subscription {
        plan: string;
        status: "active" | "trialing" | "past_due" | "canceled" | "inactive";
        stripeCustomerId?: string;
        currentPeriodEnd?: string;
    }

    let plans: Plan[] = [];
    let subscription: Subscription | null = null;
    let loading = true;
    let upgrading = false;
    let openingPortal = false;

    onMount(async () => {
        await Promise.all([fetchPlans(), fetchSubscription()]);
        loading = false;
    });

    async function fetchPlans() {
        try {
            const response = await api.get<{ success: boolean; data: Plan[] }>(
                "/stripe/plans",
            );
            if (response.success && response.data) {
                plans = response.data;
            }
        } catch (error) {
            console.error("Failed to fetch plans:", error);
        }
    }

    async function fetchSubscription() {
        try {
            // Get from tenant context
            const response = await api.get<{
                success: boolean;
                data: {
                    plan?: string;
                    subscription_status?: string;
                    stripe_customer_id?: string | null;
                };
            }>("/tenant/me");
            if (response.success && response.data) {
                subscription = {
                    plan: response.data.plan || "free",
                    status:
                        (response.data
                            .subscription_status as Subscription["status"]) ||
                        "inactive",
                    stripeCustomerId:
                        response.data.stripe_customer_id || undefined,
                };
            }
        } catch (error) {
            console.error("Failed to fetch subscription:", error);
            // Default to free if can't fetch
            subscription = { plan: "free", status: "inactive" };
        }
    }

    async function handleUpgrade(planId: string) {
        upgrading = true;
        try {
            const response = await api.post<{
                success: boolean;
                data: { checkoutUrl: string };
            }>("/stripe/checkout", {
                plan: planId,
            });

            if (response.success && response.data?.checkoutUrl) {
                window.location.href = response.data.checkoutUrl;
            } else {
                toastStore.error("Failed to start checkout");
            }
        } catch (error) {
            console.error("Checkout error:", error);
            toastStore.error("Failed to start checkout session");
        } finally {
            upgrading = false;
        }
    }

    async function openCustomerPortal() {
        if (!subscription?.stripeCustomerId) {
            toastStore.error("No active subscription found");
            return;
        }

        openingPortal = true;
        try {
            const response = await api.post<{
                success: boolean;
                data: { portalUrl: string };
            }>("/stripe/portal", {
                customerId: subscription.stripeCustomerId,
            });

            if (response.success && response.data?.portalUrl) {
                window.location.href = response.data.portalUrl;
            } else {
                toastStore.error("Failed to open billing portal");
            }
        } catch (error) {
            console.error("Portal error:", error);
            toastStore.error("Failed to open billing portal");
        } finally {
            openingPortal = false;
        }
    }

    function getPlanIcon(planId: string) {
        switch (planId) {
            case "starter":
                return Zap;
            case "professional":
                return Crown;
            case "agency":
                return Building2;
            default:
                return Sparkles;
        }
    }

    function getStatusBadge(status: string) {
        switch (status) {
            case "active":
                return {
                    text: "Active",
                    class: "bg-green-500/20 text-green-400",
                };
            case "trialing":
                return { text: "Trial", class: "bg-blue-500/20 text-blue-400" };
            case "past_due":
                return {
                    text: "Past Due",
                    class: "bg-amber-500/20 text-amber-400",
                };
            case "canceled":
                return {
                    text: "Canceled",
                    class: "bg-red-500/20 text-red-400",
                };
            default:
                return {
                    text: "Inactive",
                    class: "bg-gray-500/20 text-gray-400",
                };
        }
    }
</script>

<svelte:head>
    <title>Billing & Plans | ZIRO Admin</title>
</svelte:head>

<div class="max-w-6xl mx-auto space-y-8">
    <!-- Header -->
    <header>
        <div class="flex items-center gap-3 mb-2">
            <div
                class="p-2.5 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20"
            >
                <CreditCard class="w-6 h-6 text-violet-400" />
            </div>
            <h1 class="text-2xl font-bold text-[var(--text-primary)]">
                Billing & Plans
            </h1>
        </div>
        <p class="text-[var(--text-secondary)]">
            Manage your subscription and billing details
        </p>
    </header>

    {#if loading}
        <div class="flex items-center justify-center py-20">
            <Loader2 class="w-8 h-8 animate-spin text-violet-500" />
        </div>
    {:else}
        <!-- Current Plan Status -->
        {#if subscription}
            <GlassCard padding="p-6">
                <div class="flex items-start justify-between">
                    <div>
                        <h2
                            class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2"
                        >
                            Current Plan
                        </h2>
                        <div class="flex items-center gap-3">
                            <span
                                class="text-2xl font-bold text-[var(--text-primary)] capitalize"
                                >{subscription.plan}</span
                            >
                            <span
                                class="px-2.5 py-1 rounded-full text-xs font-medium {getStatusBadge(
                                    subscription.status,
                                ).class}"
                            >
                                {getStatusBadge(subscription.status).text}
                            </span>
                        </div>
                        {#if subscription.currentPeriodEnd}
                            <p class="text-sm text-[var(--text-tertiary)] mt-2">
                                Next billing date: {new Date(
                                    subscription.currentPeriodEnd,
                                ).toLocaleDateString()}
                            </p>
                        {/if}
                    </div>

                    {#if subscription.stripeCustomerId}
                        <LiquidButton
                            variant="secondary"
                            size="sm"
                            on:click={openCustomerPortal}
                            disabled={openingPortal}
                        >
                            {#if openingPortal}
                                <Loader2 class="w-4 h-4 animate-spin mr-2" />
                            {:else}
                                <ExternalLink class="w-4 h-4 mr-2" />
                            {/if}
                            Manage Billing
                        </LiquidButton>
                    {/if}
                </div>

                {#if subscription.status === "past_due"}
                    <div
                        class="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3"
                    >
                        <AlertCircle
                            class="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5"
                        />
                        <div>
                            <p class="font-medium text-amber-400">
                                Payment Required
                            </p>
                            <p class="text-sm text-amber-300/80 mt-1">
                                Your last payment failed. Please update your
                                payment method to continue using ZIRO.
                            </p>
                        </div>
                    </div>
                {/if}
            </GlassCard>
        {/if}

        <!-- Plans Grid -->
        <div>
            <h2 class="text-lg font-semibold text-[var(--text-primary)] mb-4">
                Available Plans
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                {#each plans as plan}
                    {@const Icon = getPlanIcon(plan.id)}
                    {@const isCurrentPlan = subscription?.plan === plan.id}
                    <div
                        class="relative rounded-2xl border transition-all duration-300
              {isCurrentPlan
                            ? 'bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 border-violet-500/30 ring-2 ring-violet-500/20'
                            : 'bg-[var(--bg-card)] border-[var(--border-default)] hover:border-violet-500/30'}"
                    >
                        {#if isCurrentPlan}
                            <div
                                class="absolute -top-3 left-1/2 -translate-x-1/2"
                            >
                                <span
                                    class="px-3 py-1 rounded-full text-xs font-semibold bg-violet-500 text-white"
                                >
                                    Current Plan
                                </span>
                            </div>
                        {/if}

                        {#if plan.id === "professional"}
                            <div class="absolute -top-3 right-4">
                                <span
                                    class="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center gap-1"
                                >
                                    <Sparkles class="w-3 h-3" /> Popular
                                </span>
                            </div>
                        {/if}

                        <div class="p-6">
                            <div class="flex items-center gap-3 mb-4">
                                <div
                                    class="p-2 rounded-lg bg-[var(--bg-surface)]"
                                >
                                    <Icon class="w-5 h-5 text-violet-400" />
                                </div>
                                <h3
                                    class="text-lg font-bold text-[var(--text-primary)]"
                                >
                                    {plan.name}
                                </h3>
                            </div>

                            <div class="mb-6">
                                <span
                                    class="text-4xl font-bold text-[var(--text-primary)]"
                                    >${plan.price}</span
                                >
                                <span class="text-[var(--text-tertiary)]"
                                    >/month</span
                                >
                            </div>

                            <ul class="space-y-3 mb-6">
                                {#each plan.features as feature}
                                    <li
                                        class="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                                    >
                                        <Check
                                            class="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5"
                                        />
                                        <span>{feature}</span>
                                    </li>
                                {/each}
                            </ul>

                            {#if isCurrentPlan}
                                <button
                                    disabled
                                    class="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-surface)] text-[var(--text-tertiary)] font-medium cursor-not-allowed"
                                >
                                    Current Plan
                                </button>
                            {:else}
                                <LiquidButton
                                    className="w-full"
                                    variant={plan.id === "professional"
                                        ? "primary"
                                        : "secondary"}
                                    on:click={() => handleUpgrade(plan.id)}
                                    disabled={upgrading}
                                >
                                    {#if upgrading}
                                        <Loader2
                                            class="w-4 h-4 animate-spin mr-2"
                                        />
                                        Processing...
                                    {:else}
                                        Upgrade to {plan.name}
                                    {/if}
                                </LiquidButton>
                            {/if}
                        </div>
                    </div>
                {/each}
            </div>
        </div>

        <!-- FAQ or Info -->
        <GlassCard padding="p-6">
            <h2 class="text-lg font-semibold text-[var(--text-primary)] mb-4">
                Billing FAQ
            </h2>
            <div class="space-y-4">
                <details class="group">
                    <summary
                        class="flex items-center justify-between cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                        <span class="font-medium"
                            >Can I change my plan later?</span
                        >
                        <span
                            class="text-xl group-open:rotate-45 transition-transform"
                            >+</span
                        >
                    </summary>
                    <p class="mt-2 text-sm text-[var(--text-tertiary)] pl-4">
                        Yes! You can upgrade or downgrade your plan at any time.
                        Changes take effect immediately, and we'll prorate any
                        charges.
                    </p>
                </details>
                <details class="group">
                    <summary
                        class="flex items-center justify-between cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                        <span class="font-medium"
                            >What payment methods do you accept?</span
                        >
                        <span
                            class="text-xl group-open:rotate-45 transition-transform"
                            >+</span
                        >
                    </summary>
                    <p class="mt-2 text-sm text-[var(--text-tertiary)] pl-4">
                        We accept all major credit cards (Visa, MasterCard,
                        American Express) through our secure payment processor,
                        Stripe.
                    </p>
                </details>
                <details class="group">
                    <summary
                        class="flex items-center justify-between cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                        <span class="font-medium"
                            >How do I cancel my subscription?</span
                        >
                        <span
                            class="text-xl group-open:rotate-45 transition-transform"
                            >+</span
                        >
                    </summary>
                    <p class="mt-2 text-sm text-[var(--text-tertiary)] pl-4">
                        Click "Manage Billing" above to access the customer
                        portal where you can cancel your subscription. Your
                        access will continue until the end of your billing
                        period.
                    </p>
                </details>
            </div>
        </GlassCard>
    {/if}
</div>
