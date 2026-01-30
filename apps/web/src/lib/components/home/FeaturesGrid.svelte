<script lang="ts">
  import { _ } from "svelte-i18n";
  import {
    Send,
    Wand2,
    Calendar,
    ShoppingBag,
    Layers,
    Zap,
  } from "lucide-svelte";

  const features = [
    { icon: Send, key: "multi_platform", color: "#3B82F6" },
    { icon: Wand2, key: "ai_adaptation", color: "#8B5CF6" },
    { icon: Calendar, key: "events", color: "#F97316" },
    { icon: ShoppingBag, key: "products", color: "#10B981" },
    { icon: Layers, key: "editor", color: "#EAB308" },
    { icon: Zap, key: "speed", color: "#EC4899" },
  ];
</script>

<section class="py-24 relative" id="features">
  <div class="container px-6">
    <div class="text-center mb-16 max-w-3xl mx-auto">
      <h2
        class="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--liquid-text)] mb-6"
      >
        {$_("features.title")}
      </h2>
      <p class="text-lg text-[var(--liquid-text-secondary)]">
        {$_("features.subtitle")}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each features as feature}
        <div
          class="group relative p-8 glass-panel glass-panel-interactive"
          style="--accent-color: {feature.color}"
        >
          <div
            class="absolute inset-0 bg-gradient-to-br from-[var(--accent-color)]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
          ></div>

          <div
            class="relative z-10 w-12 h-12 rounded-xl flex items-center justify-center mb-6 text-[var(--liquid-text)] shadow-lg"
            style="background: linear-gradient(135deg, {feature.color}, {feature.color}dd)"
          >
            <svelte:component this={feature.icon} class="w-6 h-6" />
          </div>

          <h3
            class="relative z-10 text-xl font-bold text-[var(--liquid-text)] mb-3 group-hover:text-[var(--accent-color)] transition-colors"
          >
            {$_(`features.${feature.key}.title`)}
          </h3>

          <p
            class="relative z-10 text-[var(--liquid-text-secondary)] leading-relaxed"
          >
            {$_(`features.${feature.key}.description`)}
          </p>
        </div>
      {/each}
    </div>
  </div>
</section>
