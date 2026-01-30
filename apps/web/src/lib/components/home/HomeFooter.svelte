<script lang="ts">
  import { _ } from "svelte-i18n";
</script>

<footer
  class="border-t border-[var(--liquid-glass-border)] bg-[var(--liquid-glass-surface)] backdrop-blur-lg pt-16 pb-8"
>
  <div class="container px-6">
    <div class="grid lg:grid-cols-[1.5fr_1fr_1fr_1fr] gap-12 mb-16">
      <!-- Brand -->
      <div class="lg:pr-8">
        <div class="flex items-center gap-3 mb-6">
          <!-- Logo -->
          <svg
            class="w-8 h-8 text-blue-500"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="4"
              y="4"
              width="24"
              height="4"
              fill="currentColor"
              class="opacity-80"
            />
            <rect
              x="20"
              y="8"
              width="4"
              height="4"
              fill="currentColor"
              class="opacity-80"
            />
            <rect
              x="16"
              y="12"
              width="4"
              height="4"
              fill="currentColor"
              class="opacity-100"
            />
            <rect
              x="12"
              y="16"
              width="4"
              height="4"
              fill="currentColor"
              class="opacity-100"
            />
            <rect
              x="8"
              y="20"
              width="4"
              height="4"
              fill="currentColor"
              class="opacity-80"
            />
            <rect
              x="4"
              y="24"
              width="24"
              height="4"
              fill="currentColor"
              class="opacity-80"
            />
          </svg>
          <span class="text-xl font-bold tracking-tight text-[var(--liquid-text)]">ZIRO</span>
        </div>
        <p class="text-[var(--text-secondary)] mb-8 leading-relaxed">
          {$_("footer.tagline") || "Build your content empire."}<br />
          {$_("footer.tagline2") || "One platform. All channels."}
        </p>
        <div class="flex gap-4">
          <a
            href="https://twitter.com/zirocms"
            class="p-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--liquid-text)] hover:bg-[var(--liquid-glass-surface-hover)] transition-colors"
            aria-label="Twitter"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"
              ><path
                d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
              /></svg
            >
          </a>
          <a
            href="https://instagram.com/zirocms"
            class="p-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--liquid-text)] hover:bg-[var(--liquid-glass-surface-hover)] transition-colors"
            aria-label="Instagram"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"
              ><path
                d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"
              /></svg
            >
          </a>
          <a
            href="https://linkedin.com/company/zirocms"
            class="p-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--liquid-text)] hover:bg-[var(--liquid-glass-surface-hover)] transition-colors"
            aria-label="LinkedIn"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"
              ><path
                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
              /></svg
            >
          </a>
          <a
            href="https://github.com/zirocms"
            class="p-2 rounded-lg bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--liquid-text)] hover:bg-[var(--liquid-glass-surface-hover)] transition-colors"
            aria-label="GitHub"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"
              ><path
                d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
              /></svg
            >
          </a>
        </div>
      </div>

      <!-- Navigation Links -->
      <div>
        <h4 class="font-bold text-[var(--liquid-text)] mb-6">{$_("footer.product")}</h4>
        <ul class="space-y-4">
          <li>
            <a
              href="#features"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Features</a
            >
          </li>
          <li>
            <a
              href="#pricing"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Pricing</a
            >
          </li>
          <li>
            <a
              href="#demo"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >AI Demo</a
            >
          </li>
          <li>
            <a
              href="/blog"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Blog</a
            >
          </li>
        </ul>
      </div>
      <div>
        <h4 class="font-bold text-[var(--liquid-text)] mb-6">{$_("footer.company")}</h4>
        <ul class="space-y-4">
          <li>
            <a
              href="/about"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >About</a
            >
          </li>
          <li>
            <a
              href="/contact"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Contact</a
            >
          </li>
          <li>
            <a
              href="/careers"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Careers</a
            >
          </li>
          <li>
            <a
              href="/press"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Press Kit</a
            >
          </li>
        </ul>
      </div>
      <div>
        <h4 class="font-bold text-[var(--liquid-text)] mb-6">{$_("footer.legal")}</h4>
        <ul class="space-y-4">
          <li>
            <a
              href="/privacy"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Privacy</a
            >
          </li>
          <li>
            <a
              href="/terms"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Terms</a
            >
          </li>
          <li>
            <a
              href="/cookies"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Cookies</a
            >
          </li>
          <li>
            <a
              href="/security"
              class="text-[var(--text-secondary)] hover:text-[var(--liquid-text)] transition-colors"
              >Security</a
            >
          </li>
        </ul>
      </div>
    </div>

    <!-- Copyright -->
    <div
      class="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5 gap-4"
    >
      <p class="text-[var(--text-tertiary)] text-sm">
        {$_("footer.copyright")}
      </p>
      <div class="flex gap-4">
        <span
          class="px-3 py-1 rounded-full bg-white/5 text-[var(--text-secondary)] text-xs font-medium border border-white/5"
          >🔒 SOC 2</span
        >
        <span
          class="px-3 py-1 rounded-full bg-white/5 text-[var(--text-secondary)] text-xs font-medium border border-white/5"
          >🌍 GDPR</span
        >
        <span
          class="px-3 py-1 rounded-full bg-white/5 text-[var(--text-secondary)] text-xs font-medium border border-white/5"
          >⚡ Cloudflare</span
        >
      </div>
    </div>
  </div>
</footer>
