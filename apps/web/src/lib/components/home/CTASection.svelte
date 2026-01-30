<script lang="ts">
  import { _ } from "svelte-i18n";
  import { Gamepad2, Rocket } from "lucide-svelte";
</script>

<section class="py-24">
  <div class="container px-6">
    <div
      class="relative overflow-hidden rounded-3xl bg-blue-600 px-6 py-20 text-center shadow-2xl sm:px-12 lg:px-16"
    >
      <!-- Background Pattern -->
      <div
        class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-purple-500/40 via-transparent to-transparent"
      ></div>

      <div class="relative z-10 flex flex-col items-center max-w-2xl mx-auto">
        <div class="p-3 bg-white/10 rounded-2xl mb-8 backdrop-blur-sm">
          <Gamepad2 class="w-8 h-8 text-[var(--liquid-text)]" />
        </div>

        <h2
          class="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--liquid-text)] mb-6"
        >
          {$_("cta.title")}
        </h2>

        <p class="text-xl text-blue-100 mb-10 max-w-xl mx-auto">
          {$_("cta.subtitle")}
        </p>

        <a
          href="#pricing"
          class="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-blue-600 font-bold text-lg hover:bg-blue-50 transition-colors shadow-xl"
        >
          <Rocket class="w-5 h-5" />
          {$_("cta.button")}
        </a>
      </div>
    </div>
  </div>
</section>
