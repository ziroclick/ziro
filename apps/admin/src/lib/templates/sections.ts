import type { Section } from '$lib/stores/editor';

export const SECTION_TEMPLATES: Omit<Section, 'id' | 'isAiGenerated'>[] = [
    {
        type: 'hero',
        title: 'Modern Hero',
        content: `<section class="py-20 px-6 text-center bg-gray-50">
      <h1 class="text-5xl font-extrabold tracking-tight text-gray-900 mb-6">Build Faster with ZIRO.</h1>
      <p class="text-xl text-gray-500 max-w-2xl mx-auto mb-8">The AI-powered CMS that helps you ship premium websites in minutes, not days.</p>
      <div class="flex gap-4 justify-center">
        <button class="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition">Start Free</button>
        <button class="bg-white text-gray-700 border border-gray-200 px-8 py-3 rounded-xl font-semibold hover:bg-gray-50 transition">View Demo</button>
      </div>
    </section>`
    },
    {
        type: 'features',
        title: 'Feature Grid',
        content: `<section class="py-20 px-6 bg-white">
      <div class="max-w-6xl mx-auto">
        <h2 class="text-3xl font-bold text-center mb-16">Why Choose Us?</h2>
        <div class="grid md:grid-cols-3 gap-12">
          <div class="space-y-4">
            <div class="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-xl">🚀</div>
            <h3 class="text-xl font-bold">Lightning Fast</h3>
            <p class="text-gray-600">Optimized for speed and performance out of the box.</p>
          </div>
          <div class="space-y-4">
            <div class="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center text-xl">🎨</div>
            <h3 class="text-xl font-bold">Beautiful Design</h3>
            <p class="text-gray-600">Premium templates that look great on any device.</p>
          </div>
          <div class="space-y-4">
            <div class="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center text-xl">🛡️</div>
            <h3 class="text-xl font-bold">Secure by Default</h3>
            <p class="text-gray-600">Enterprise-grade security features included.</p>
          </div>
        </div>
      </div>
    </section>`
    },
    {
        type: 'pricing',
        title: 'Simple Pricing',
        content: `<section class="py-20 px-6 bg-gray-50">
      <div class="max-w-5xl mx-auto">
        <h2 class="text-3xl font-bold text-center mb-16">Simple, Transparent Pricing</h2>
        <div class="grid md:grid-cols-3 gap-8">
          <div class="bg-white p-8 rounded-2xl border border-gray-200">
            <h3 class="font-semibold text-gray-900">Starter</h3>
            <div class="mt-4 flex items-baseline"><span class="text-4xl font-bold tracking-tight">$0</span><span class="ml-1 text-gray-500">/mo</span></div>
            <ul class="mt-8 space-y-4 text-sm text-gray-600">
              <li class="flex gap-2">✓ 1 Website</li>
              <li class="flex gap-2">✓ 1,000 Visitors/mo</li>
              <li class="flex gap-2">✓ Community Support</li>
            </ul>
            <button class="mt-8 w-full bg-gray-50 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 border border-gray-200 transition">Get Started</button>
          </div>
          <div class="bg-white p-8 rounded-2xl border-2 border-blue-600 relative overflow-hidden">
            <div class="absolute top-0 right-0 bg-blue-600 text-white text-xs px-3 py-1 rounded-bl-xl font-medium">POPULAR</div>
            <h3 class="font-semibold text-gray-900">Pro</h3>
            <div class="mt-4 flex items-baseline"><span class="text-4xl font-bold tracking-tight">$29</span><span class="ml-1 text-gray-500">/mo</span></div>
            <ul class="mt-8 space-y-4 text-sm text-gray-600">
              <li class="flex gap-2 text-gray-900">✓ Unlimited Websites</li>
              <li class="flex gap-2 text-gray-900">✓ 50,000 Visitors/mo</li>
              <li class="flex gap-2 text-gray-900">✓ Priority Support</li>
              <li class="flex gap-2 text-gray-900">✓ Analytics</li>
            </ul>
            <button class="mt-8 w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition">Start Free Trial</button>
          </div>
          <div class="bg-white p-8 rounded-2xl border border-gray-200">
            <h3 class="font-semibold text-gray-900">Enterprise</h3>
            <div class="mt-4 flex items-baseline"><span class="text-4xl font-bold tracking-tight">$99</span><span class="ml-1 text-gray-500">/mo</span></div>
            <ul class="mt-8 space-y-4 text-sm text-gray-600">
              <li class="flex gap-2">✓ Everything in Pro</li>
              <li class="flex gap-2">✓ Unlimited Visitors</li>
              <li class="flex gap-2">✓ Custom Domain</li>
              <li class="flex gap-2">✓ SSO</li>
            </ul>
            <button class="mt-8 w-full bg-gray-50 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 border border-gray-200 transition">Contact Sales</button>
          </div>
        </div>
      </div>
    </section>`
    },
    {
        type: 'cta',
        title: 'Call to Action',
        content: `<section class="py-20 px-6 bg-blue-600">
      <div class="max-w-4xl mx-auto text-center text-white">
        <h2 class="text-3xl font-bold mb-6">Ready to start building?</h2>
        <p class="text-blue-100 text-xl mb-8">Join thousands of developers building fast, accessible, and beautiful sites.</p>
        <button class="bg-white text-blue-600 px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition shadow-lg">Get Started Now</button>
      </div>
    </section>`
    },
    {
        type: 'testimonials',
        title: 'Testimonials',
        content: `<section class="py-20 px-6 bg-gray-50">
      <div class="max-w-6xl mx-auto">
        <h2 class="text-3xl font-bold text-center mb-16">Loved by Developers</h2>
        <div class="grid md:grid-cols-2 gap-8">
            <div class="bg-white p-8 rounded-2xl shadow-sm">
                <p class="text-gray-600 text-lg mb-6">"ZIRO changed how we deploy marketing sites. What used to take days now takes minutes."</p>
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div>
                        <div class="font-bold">Sarah Chen</div>
                        <div class="text-sm text-gray-500">CTO at TechFlow</div>
                    </div>
                </div>
            </div>
            <div class="bg-white p-8 rounded-2xl shadow-sm">
                <p class="text-gray-600 text-lg mb-6">"The best CMS we've used. The editor is intuitive and the output code is clean."</p>
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div>
                        <div class="font-bold">Mark Davis</div>
                        <div class="text-sm text-gray-500">Lead Dev at Studio</div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </section>`
    }
];
