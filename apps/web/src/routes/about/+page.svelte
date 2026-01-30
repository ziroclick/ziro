<script lang="ts">
  import { Zap, Globe, Shield, Users, Code, Heart } from 'lucide-svelte';
  
  const values = [
    {
      icon: Zap,
      title: 'Performance First',
      description: 'Every decision we make prioritizes speed and efficiency.',
    },
    {
      icon: Shield,
      title: 'Security by Default',
      description: 'Enterprise-grade security without configuration.',
    },
    {
      icon: Globe,
      title: 'Global Scale',
      description: 'Built for worldwide distribution from day one.',
    },
    {
      icon: Code,
      title: 'Developer Experience',
      description: 'Tools developers love to use every day.',
    },
  ];
  
  const team = [
    { name: 'Founder', role: 'Creator & Lead Developer', avatar: '👨‍💻' },
    { name: 'You', role: 'Contributor', avatar: '🚀' },
  ];
</script>

<svelte:head>
  <title>About | ZIRO</title>
  <meta name="description" content="Learn about ZIRO, the modern CMS built on Cloudflare's edge network." />
</svelte:head>

<div class="py-20">
  <!-- Hero -->
  <section class="container-page text-center mb-20">
    <h1 class="text-4xl sm:text-5xl font-bold tracking-tight">
      Built for the 
      <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
        Modern Web
      </span>
    </h1>
    <p class="mt-6 text-xl text-[var(--color-text-secondary)] max-w-2xl mx-auto">
      ZIRO is a next-generation content management system designed from the ground up 
      for performance, security, and developer experience.
    </p>
  </section>
  
  <!-- Story -->
  <section class="container-page mb-20">
    <div class="grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <h2 class="text-3xl font-bold mb-6">Our Story</h2>
        <div class="space-y-4 text-[var(--color-text-secondary)]">
          <p>
            ZIRO was born from a simple frustration: why does running a website still feel 
            so complicated in 2024? WordPress revolutionized the web, but it's time for 
            something new.
          </p>
          <p>
            We believe content management should be fast, secure, and delightful. 
            By leveraging Cloudflare's global network, we've built a CMS that serves 
            content from the edge – milliseconds from your users, anywhere in the world.
          </p>
          <p>
            No more plugin conflicts. No more security patches. No more slow page loads. 
            Just a beautiful, fast, and reliable platform for your content.
          </p>
        </div>
      </div>
      <div class="relative">
        <div class="aspect-square rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
          <div class="text-8xl">🚀</div>
        </div>
      </div>
    </div>
  </section>
  
  <!-- Values -->
  <section class="bg-[var(--color-bg-secondary)] py-20 mb-20">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl font-bold">Our Values</h2>
        <p class="mt-4 text-[var(--color-text-secondary)]">
          The principles that guide everything we build
        </p>
      </div>
      
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {#each values as value}
          <div class="card text-center">
            <div class="w-12 h-12 mx-auto rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
              <svelte:component this={value.icon} class="w-6 h-6" />
            </div>
            <h3 class="font-semibold text-lg">{value.title}</h3>
            <p class="mt-2 text-sm text-[var(--color-text-secondary)]">{value.description}</p>
          </div>
        {/each}
      </div>
    </div>
  </section>
  
  <!-- Tech Stack -->
  <section class="container-page mb-20">
    <h2 class="text-3xl font-bold mb-8 text-center">Powered By</h2>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
      {#each ['Cloudflare Workers', 'Cloudflare D1', 'Cloudflare R2', 'Cloudflare KV'] as tech}
        <div class="card text-center py-8">
          <div class="text-2xl mb-2">☁️</div>
          <div class="font-medium">{tech}</div>
        </div>
      {/each}
    </div>
  </section>
  
  <!-- CTA -->
  <section class="container-page text-center">
    <div class="card bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12">
      <Heart class="w-12 h-12 mx-auto mb-4" />
      <h2 class="text-3xl font-bold">Open Source</h2>
      <p class="mt-4 text-blue-100 max-w-xl mx-auto">
        ZIRO is open source and free to use. We believe in transparency and community-driven development.
      </p>
      <a 
        href="https://github.com/ziro/ziro-cms" 
        target="_blank"
        rel="noopener noreferrer"
        class="btn bg-white text-blue-600 hover:bg-blue-50 mt-6 inline-flex"
      >
        View on GitHub
      </a>
    </div>
  </section>
</div>
