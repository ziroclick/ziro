import type { Section } from '$lib/stores/editor';

export const DEFAULT_HOMEPAGE_SECTIONS: Array<Omit<Section, 'id' | 'isAiGenerated'>> = [
  {
    type: 'header',
    title: 'Navbar',
    content: `<nav class="w-full py-4 px-6 bg-white border-b border-gray-100 flex items-center justify-between">
      <div class="font-bold text-xl">Brand</div>
      <div class="space-x-4 text-sm font-medium text-gray-600">
        <a href="#" class="hover:text-black">Home</a>
        <a href="#" class="hover:text-black">Features</a>
        <a href="#" class="hover:text-black">Pricing</a>
      </div>
      <button class="bg-black text-white px-4 py-2 rounded-lg text-sm">Get Started</button>
    </nav>`
  },
  {
    type: 'hero',
    title: 'Hero Section',
    content: `<section class="py-20 px-6 text-center bg-gray-50">
      <h1 class="text-5xl font-extrabold tracking-tight text-gray-900 mb-6">Build Faster with ZIRO.</h1>
      <p class="text-xl text-gray-500 max-w-2xl mx-auto mb-8">The AI-powered CMS that helps you ship premium websites in minutes, not days.</p>
      <div class="flex gap-4 justify-center">
        <button class="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition">Start Free</button>
        <button class="bg-white text-gray-700 border border-gray-200 px-8 py-3 rounded-xl font-semibold hover:bg-gray-50 transition">View Demo</button>
      </div>
    </section>`
  }
];
