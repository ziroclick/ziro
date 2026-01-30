<script lang="ts">
  import {
    Twitter,
    Github,
    Linkedin,
    Mail,
    Facebook,
    Instagram,
    Globe,
  } from "lucide-svelte";

  const currentYear = new Date().getFullYear();

  export let siteName = "ZIRO";
  export let description =
    "A modern CMS powered by Cloudflare. Fast, secure, and built for the future of the web.";
  export let footerLinks: {
    main: Array<{ href: string; label: string }>;
    legal: Array<{ href: string; label: string }>;
  } = {
    main: [],
    legal: [],
  };
  export let socialLinks: Array<{ platform: string; url: string }> = [];

  // Icon mapping
  const iconMap: Record<string, any> = {
    twitter: Twitter,
    github: Github,
    linkedin: Linkedin,
    facebook: Facebook,
    instagram: Instagram,
    email: Mail,
  };

  // Convert social links to include icons
  $: socialItems = socialLinks.map((link) => ({
    ...link,
    icon: iconMap[link.platform.toLowerCase()] || Globe,
  }));

  // Check if we have custom columns layout
  export let customColumns: Array<{
    title: string;
    items: Array<{ label: string; href: string }>;
  }> = [];

  // Default values if empty
  $: links = {
    main: footerLinks.main.length
      ? footerLinks.main
      : [
          { href: "/", label: "Home" },
          { href: "/blog", label: "Blog" },
          { href: "/about", label: "About" },
          { href: "/contact", label: "Contact" },
        ],
    legal: footerLinks.legal.length
      ? footerLinks.legal
      : [
          { href: "/privacy", label: "Privacy Policy" },
          { href: "/terms", label: "Terms of Service" },
        ],
  };
</script>

<footer class="glass-surface mt-auto">
  <div class="container-wide py-12">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
      <!-- Brand (Always First Column) -->
      <div class="md:col-span-1">
        <a href="/" class="flex items-center gap-2 font-bold text-xl mb-4">
          {#if siteName === "ADECRA + CEDIM"}
            <!-- Only for Adecra, show larger logo if needed or keep standard -->
            <!-- For now keeping standard logic -->
          {/if}
          <div
            class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm"
          >
            {siteName.charAt(0)}
          </div>
          <span>{siteName}</span>
        </a>
        <p class="text-[var(--color-text-secondary)] max-w-sm">
          {description}
        </p>

        <!-- Social Links -->
        {#if socialItems.length > 0}
          <div class="flex items-center gap-4 mt-6">
            {#each socialItems as item}
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                class="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                aria-label={item.platform}
              >
                <svelte:component this={item.icon} class="w-5 h-5" />
              </a>
            {/each}
          </div>
        {/if}
      </div>

      {#if customColumns && customColumns.length > 0}
        {#each customColumns as column}
          <div>
            <h4 class="font-semibold mb-4 text-cyan-600">{column.title}</h4>
            <ul class="space-y-2">
              {#each column.items as item}
                <li>
                  <a
                    href={item.href}
                    class="text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      {:else}
        <!-- Links -->
        <div>
          <h4 class="font-semibold mb-4">Navigation</h4>
          <ul class="space-y-2">
            {#each links.main as link}
              <li>
                <a
                  href={link.href}
                  class="text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
                >
                  {link.label}
                </a>
              </li>
            {/each}
          </ul>
        </div>

        <!-- Legal -->
        <div>
          <h4 class="font-semibold mb-4">Legal</h4>
          <ul class="space-y-2">
            {#each links.legal as link}
              <li>
                <a
                  href={link.href}
                  class="text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
                >
                  {link.label}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>

    <!-- Bottom -->
    <div
      class="mt-12 pt-8 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <p class="text-sm text-[var(--color-text-muted)]">
        © {currentYear}
        {siteName}. All rights reserved.
      </p>
      <p class="text-sm text-[var(--color-text-muted)]">
        Powered by <a
          href="https://cloudflare.com"
          target="_blank"
          rel="noopener"
          class="text-[var(--color-primary)] hover:underline">Cloudflare</a
        >
      </p>
    </div>
  </div>
</footer>
