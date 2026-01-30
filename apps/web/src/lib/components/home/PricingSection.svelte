<script lang="ts">
  import { _ } from "svelte-i18n";
  import { Check } from "lucide-svelte";

  interface Plan {
    id: string;
    name: string;
    price: number;
    priceFormatted: string;
    features: string[];
    popular?: boolean;
  }

  export let plans: Plan[] = [
    {
      id: "starter",
      name: "STARTER",
      price: 19,
      priceFormatted: "$19",
      features: [
        "1 Workspace",
        "5 Social Accounts",
        "100 Posts/month",
        "Basic Analytics",
      ],
    },
    {
      id: "pro",
      name: "PRO",
      price: 49,
      priceFormatted: "$49",
      features: [
        "3 Workspaces",
        "15 Social Accounts",
        "Unlimited Posts",
        "Advanced Analytics",
        "AI Adaptation",
      ],
      popular: true,
    },
    {
      id: "business",
      name: "BUSINESS",
      price: 69,
      priceFormatted: "$69",
      features: [
        "10 Workspaces",
        "50 Social Accounts",
        "Unlimited Posts",
        "Premium Analytics",
        "AI Adaptation",
        "Custom Domain",
      ],
    },
    {
      id: "agency",
      name: "AGENCY",
      price: 108,
      priceFormatted: "$108",
      features: [
        "Unlimited Workspaces",
        "Unlimited Social Accounts",
        "Unlimited Posts",
        "White Label",
        "Priority Support",
        "API Access",
      ],
    },
  ];

  export let isLoading = false;
  export let onCheckout: (planId: string) => void = () => {};
</script>

<section class="py-24" id="pricing">
  <div class="container px-6">
    <div class="text-center mb-16 max-w-3xl mx-auto">
      <h2 class="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--liquid-text)] mb-6">
        {$_("pricing.title")}
      </h2>
      <p class="text-lg text-[var(--liquid-text-secondary)]">
        {$_("pricing.subtitle")}
      </p>
    </div>

    <div class="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
      {#each plans as plan}
        <div
          class="relative flex flex-col p-6 glass-panel transition-all duration-300 hover:-translate-y-1 {plan.popular
            ? 'border-blue-500 shadow-xl shadow-blue-500/20'
            : 'hover:border-blue-500/30'}"
        >
          {#if plan.popular}
            <div
              class="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-500 text-[var(--liquid-text)] text-xs font-bold uppercase tracking-wider rounded-full shadow-lg"
            >
              {$_("pricing.popular")}
            </div>
          {/if}

          <h3 class="text-lg font-bold text-[var(--text-primary)] mb-2">
            {plan.name}
          </h3>

          <div class="flex items-baseline gap-1 mb-6">
            <span class="text-4xl font-bold text-[var(--liquid-text)]"
              >{plan.priceFormatted}</span
            >
            <span class="text-[var(--liquid-text-secondary)] text-sm"
              >{$_("pricing.per_month")}</span
            >
          </div>

          <ul class="flex-1 space-y-4 mb-8">
            {#each plan.features as feature}
              <li
                class="flex items-start gap-3 text-sm text-[var(--liquid-text-secondary)]"
              >
                <Check class="w-5 h-5 text-blue-400 shrink-0" />
                <span>{feature}</span>
              </li>
            {/each}
          </ul>

          <button
            on:click={() => onCheckout(plan.id)}
            disabled={isLoading}
            class="w-full py-3 rounded-xl font-semibold transition-all {plan.popular
              ? 'btn-liquid shadow-lg shadow-blue-500/25'
              : 'glass-button hover:bg-[var(--liquid-glass-surface-hover)] text-[var(--liquid-text)]'}"
          >
            {isLoading ? "LOADING..." : $_("pricing.start_trial")}
          </button>
        </div>
      {/each}
    </div>
  </div>
</section>
