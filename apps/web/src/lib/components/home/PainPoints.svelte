<script lang="ts">
  import { _ } from "svelte-i18n";
  import { Trophy } from "lucide-svelte";

  const painPoints = [
    { icon: "😤", key: 0 },
    { icon: "💸", key: 1 },
    { icon: "🔧", key: 2 },
    { icon: "🐌", key: 3 },
  ];
</script>

<section class="py-24 relative overflow-hidden">
  <div class="container px-6 relative z-10">
    <div
      class="bg-[var(--bg-surface)] backdrop-blur-xl rounded-3xl border border-[var(--border-default)] p-8 md:p-12 shadow-2xl"
    >
      <h2
        class="text-3xl sm:text-4xl font-bold text-center mb-12 text-[var(--text-primary)]"
      >
        {$_("pain_points.title")}
      </h2>

      <div class="grid md:grid-cols-2 gap-6 mb-12">
        {#each painPoints as point}
          <div
            class="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg-base)]/50 border border-[var(--border-default)]"
          >
            <span class="text-3xl">{point.icon}</span>
            <span class="text-lg font-medium text-[var(--liquid-text-secondary)]"
              >{$_(`pain_points.items.${point.key}`)}</span
            >
          </div>
        {/each}
      </div>

      <div
        class="flex items-center justify-center gap-3 text-lg font-medium text-[var(--text-primary)] bg-blue-500/10 border border-blue-500/20 py-4 px-6 rounded-xl mx-auto w-fit"
      >
        <Trophy class="w-6 h-6 text-blue-500" />
        <span
          >{$_("pain_points.solution") ||
            "ZIRO fixes all of this. One platform, one price."}</span
        >
      </div>
    </div>
  </div>
</section>
