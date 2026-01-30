<script lang="ts">
  import { _ } from "svelte-i18n";
  import { Star } from "lucide-svelte";

  export let testimonials = [
    {
      name: "Sarah Chen",
      role: "Fitness Coach",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      quote:
        "Went from 3 hours to 20 minutes for my weekly content. The AI adaptation is magic!",
      rating: 5,
    },
    {
      name: "Marcus Rodriguez",
      role: "Agency Owner",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      quote:
        "Managing 12 client accounts from one dashboard. ZIRO paid for itself in week one.",
      rating: 5,
    },
    {
      name: "Emily Park",
      role: "E-commerce Founder",
      avatar: "https://randomuser.me/api/portraits/women/68.jpg",
      quote:
        "Replaced WordPress + WooCommerce + Buffer. My site loads 10x faster now.",
      rating: 5,
    },
  ];
</script>

<section class="py-24 bg-[var(--bg-base)] relative">
  <div class="container px-6">
    <div class="text-center mb-16 max-w-3xl mx-auto">
      <h2 class="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--liquid-text)] mb-6">
        {$_("testimonials.title")}
      </h2>
      <p class="text-lg text-[var(--liquid-text-secondary)]">
        {$_("testimonials.subtitle")}
      </p>
    </div>

    <div class="grid md:grid-cols-3 gap-6">
      {#each testimonials as testimonial}
        <div
          class="bg-[var(--bg-surface)] backdrop-blur-sm rounded-2xl p-8 border border-[var(--border-default)]"
        >
          <div class="flex gap-1 mb-6">
            {#each Array(testimonial.rating) as _}
              <Star class="w-4 h-4 fill-yellow-400 text-yellow-400" />
            {/each}
          </div>

          <blockquote
            class="text-lg text-[var(--text-primary)] mb-8 leading-relaxed"
          >
            "{testimonial.quote}"
          </blockquote>

          <div class="flex items-center gap-4">
            <img
              src={testimonial.avatar}
              alt={testimonial.name}
              class="w-12 h-12 rounded-full object-cover border border-[var(--border-default)]"
            />
            <div>
              <div class="font-bold text-[var(--liquid-text)]">{testimonial.name}</div>
              <div class="text-sm text-[var(--liquid-text-secondary)]">
                {testimonial.role}
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>
