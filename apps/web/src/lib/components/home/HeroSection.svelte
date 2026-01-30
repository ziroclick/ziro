<script lang="ts">
  import { _ } from "svelte-i18n";
  import { Gamepad2, Rocket, Users, Star, Shield } from "lucide-svelte";
</script>

<section
  class="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden"
>
  <!-- Background Effects -->
  <!-- Background uses liquid-background from layout, no extra dark overlay needed -->
  <div
    class="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-50"
  ></div>

  <div class="container relative z-10 px-6">
    <div class="flex flex-col items-center text-center max-w-4xl mx-auto">
      <!-- Badge -->
      <div
        class="inline-flex items-center gap-2 glass-badge mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700"
      >
        <Gamepad2 class="w-4 h-4 text-blue-400" />
        <span class="text-sm font-medium text-[var(--liquid-text-secondary)]"
          >{$_("hero.badge")}</span
        >
      </div>

      <!-- Title -->
      <h1
        class="text-5xl sm:text-7xl font-bold tracking-tight text-[var(--liquid-text)] mb-8 leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100"
      >
        <span class="block">{$_("hero.title_line1")}</span>
        <span class="text-liquid-gradient">{$_("hero.title_line2")}</span>
      </h1>

      <!-- Subtitle -->
      <p
        class="text-xl text-[var(--text-secondary)] mb-10 max-w-2xl leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200"
      >
        {$_("hero.subtitle")}
      </p>

      <!-- Buttons -->
      <div
        class="flex flex-col sm:flex-row items-center gap-4 mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300"
      >
        <a
          href="#pricing"
          class="w-full sm:w-auto btn-liquid shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2"
        >
          <Rocket class="w-5 h-5" />
          {$_("hero.cta_primary")}
        </a>
        <a
          href="#demo"
          class="w-full sm:w-auto btn-liquid-ghost flex items-center justify-center"
        >
          {$_("hero.cta_secondary")}
        </a>
      </div>

      <!-- Stats -->
      <div
        class="flex items-center gap-6 sm:gap-8 p-4 glass-panel animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500"
      >
        <div
          class="flex items-center gap-2 text-sm sm:text-base font-medium text-[var(--text-secondary)]"
        >
          <Users class="w-4 h-4 text-blue-400" />
          <span>{$_("hero.stats.users")}</span>
        </div>
        <div class="w-px h-4 bg-[var(--liquid-glass-border)]"></div>
        <div
          class="flex items-center gap-2 text-sm sm:text-base font-medium text-[var(--text-secondary)]"
        >
          <Star class="w-4 h-4 text-yellow-400" />
          <span>{$_("hero.stats.rating")}</span>
        </div>
        <div class="w-px h-4 bg-[var(--liquid-glass-border)]"></div>
        <div
          class="flex items-center gap-2 text-sm sm:text-base font-medium text-[var(--text-secondary)]"
        >
          <Shield class="w-4 h-4 text-green-400" />
          <span>{$_("hero.stats.uptime")}</span>
        </div>
      </div>
    </div>
  </div>
</section>
