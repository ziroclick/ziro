#!/bin/bash
# Seed the database with demo content for visual testing

API_BASE="http://localhost:8788/api"

echo "🌱 Seeding database with demo content..."

# Create categories first
echo "📁 Creating categories..."
curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"category","name":"Technology","slug":"technology","description":"Tech news and tutorials"}'

curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"category","name":"Design","slug":"design","description":"UI/UX and design tips"}'

curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"category","name":"Business","slug":"business","description":"Business and startup advice"}'

curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"category","name":"Tutorial","slug":"tutorial","description":"Step-by-step guides"}'

# Create tags
echo "🏷️ Creating tags..."
curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"tag","name":"JavaScript","slug":"javascript"}'

curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"tag","name":"SvelteKit","slug":"sveltekit"}'

curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"tag","name":"Cloudflare","slug":"cloudflare"}'

curl -s -X POST "$API_BASE/terms" \
  -H "Content-Type: application/json" \
  -d '{"type":"tag","name":"AI","slug":"ai"}'

# Create posts
echo "📝 Creating blog posts..."
curl -s -X POST "$API_BASE/posts" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Building Modern Web Apps with ZIRO",
    "slug": "building-modern-web-apps-with-ziro",
    "content": "<p>Welcome to ZIRO, the next-generation content management system built for the edge. In this comprehensive guide, we explore how to leverage ZIRO to build lightning-fast, scalable web applications.</p><h2>Why Edge Computing Matters</h2><p>Traditional CMS platforms run on centralized servers, creating latency for global users. ZIRO deploys directly to Cloudflare edge network, serving content from 300+ locations worldwide.</p><h2>Getting Started</h2><p>Setting up ZIRO takes just minutes. Clone the repository, configure your environment, and deploy to Cloudflare Workers with a single command.</p><h2>Key Features</h2><ul><li>⚡ Lightning fast - edge-powered responses under 50ms</li><li>🌍 Global CDN - content served from 300+ locations</li><li>📱 Mobile-first admin panel</li><li>🔌 Plugin architecture for extensibility</li></ul>",
    "excerpt": "Learn how to build modern, edge-powered web applications with ZIRO CMS. Discover the power of serverless architecture.",
    "status": "published",
    "featured_image": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=630&fit=crop"
  }'

curl -s -X POST "$API_BASE/posts" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "AI-Powered Content Creation: The Future is Now",
    "slug": "ai-powered-content-creation",
    "content": "<p>Artificial intelligence is revolutionizing how we create and manage content. ZIRO integrates cutting-edge AI features that help you work smarter, not harder.</p><h2>Smart Content Adaptation</h2><p>Write once, and let AI adapt your content for different platforms. From Twitter threads to LinkedIn articles, ZIRO AI handles the transformation automatically.</p><h2>SEO Optimization</h2><p>Our AI-powered SEO panel analyzes your content in real-time, suggesting improvements for better search rankings.</p>",
    "excerpt": "Discover how AI is transforming content creation and how ZIRO leverages machine learning for smarter publishing.",
    "status": "published",
    "featured_image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=630&fit=crop"
  }'

curl -s -X POST "$API_BASE/posts" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Migrating from WordPress to ZIRO: Complete Guide",
    "slug": "migrating-from-wordpress",
    "content": "<p>Ready to leave WordPress behind? This comprehensive guide walks you through migrating your entire site to ZIRO with zero data loss.</p><h2>Why Migrate?</h2><p>WordPress serves over 40% of the web, but its monolithic architecture creates performance and security challenges. ZIRO offers a modern alternative built for speed and security.</p><h2>Step-by-Step Migration</h2><ol><li>Export your WordPress content using our AKIRA plugin</li><li>Configure your ZIRO instance</li><li>Import content with our one-click migration tool</li><li>Review and publish</li></ol>",
    "excerpt": "Step-by-step guide to migrate from WordPress to ZIRO. Zero downtime, zero data loss migration process.",
    "status": "published",
    "featured_image": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop"
  }'

curl -s -X POST "$API_BASE/posts" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mastering Multi-Language Sites with ZIRO i18n",
    "slug": "mastering-multi-language-sites",
    "content": "<p>Building websites for global audiences? ZIRO native i18n system makes it easy to create and manage multi-language content without expensive plugins.</p><h2>Built-in Translation Management</h2><p>Unlike WordPress that requires expensive plugins like WPML, ZIRO includes a full translation editor out of the box. Create translations, manage locales, and implement AI-assisted translation with just a few clicks.</p>",
    "excerpt": "Learn how to build multi-language websites using ZIRO built-in internationalization features.",
    "status": "published",
    "featured_image": "https://images.unsplash.com/photo-1493612276216-ee3925520721?w=1200&h=630&fit=crop"
  }'

curl -s -X POST "$API_BASE/posts" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "SEO Best Practices for Modern Websites",
    "slug": "seo-best-practices",
    "content": "<p>Search engine optimization is critical for online visibility. ZIRO includes powerful SEO tools that help you rank higher without technical complexity.</p><h2>Real-Time SEO Analysis</h2><p>The SEO panel provides instant feedback on your content, including keyword density, readability scores, and meta tag optimization.</p>",
    "excerpt": "Master SEO with ZIRO built-in optimization tools. No plugins required for professional-grade SEO.",
    "status": "published",
    "featured_image": "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=1200&h=630&fit=crop"
  }'

curl -s -X POST "$API_BASE/posts" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Complete Guide to Social Media Publishing",
    "slug": "social-media-publishing-guide",
    "content": "<p>Managing multiple social media accounts is time-consuming. ZIRO social publishing features let you create once and publish everywhere.</p><h2>One Post, All Platforms</h2><p>Write your content once, and ZIRO AI adapts it for Twitter, LinkedIn, Bluesky, and more. No manual reformatting required.</p>",
    "excerpt": "Learn how to publish to multiple social platforms from one dashboard with AI-powered content adaptation.",
    "status": "published",
    "featured_image": "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=1200&h=630&fit=crop"
  }'

# Create pages
echo "📄 Creating pages..."
curl -s -X POST "$API_BASE/pages" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "About Us",
    "slug": "about",
    "content": "<h1>About ZIRO</h1><p>We are building the future of content management. ZIRO is a next-generation CMS designed for developers and content creators who demand performance, security, and flexibility.</p><h2>Our Mission</h2><p>To democratize professional-grade web publishing by making enterprise-level tools accessible to everyone.</p><h2>Our Team</h2><p>Founded by developers who were frustrated with the limitations of traditional CMS platforms, ZIRO represents years of experience distilled into a revolutionary product.</p>",
    "status": "published"
  }'

curl -s -X POST "$API_BASE/pages" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Privacy Policy",
    "slug": "privacy",
    "content": "<h1>Privacy Policy</h1><p>Your privacy is important to us. This policy explains how we collect, use, and protect your data.</p><h2>Data We Collect</h2><p>We collect only the minimum data necessary to provide our services...</p>",
    "status": "published"
  }'

curl -s -X POST "$API_BASE/pages" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Terms of Service",
    "slug": "terms",
    "content": "<h1>Terms of Service</h1><p>By using ZIRO, you agree to the following terms...</p>",
    "status": "published"
  }'

# Create events
echo "📅 Creating events..."
FUTURE_DATE=$(date -d "+7 days" +%Y-%m-%dT14:00:00Z 2>/dev/null || date -v+7d +%Y-%m-%dT14:00:00Z)
FUTURE_DATE2=$(date -d "+14 days" +%Y-%m-%dT10:00:00Z 2>/dev/null || date -v+14d +%Y-%m-%dT10:00:00Z)
FUTURE_DATE3=$(date -d "+30 days" +%Y-%m-%dT18:00:00Z 2>/dev/null || date -v+30d +%Y-%m-%dT18:00:00Z)
PAST_DATE=$(date -d "-30 days" +%Y-%m-%dT14:00:00Z 2>/dev/null || date -v-30d +%Y-%m-%dT14:00:00Z)

curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"ZIRO Launch Party\",
    \"slug\": \"ziro-launch-party\",
    \"shortDescription\": \"Join us to celebrate the official launch of ZIRO CMS! Live demos, Q&A, and networking.\",
    \"startDate\": \"$FUTURE_DATE\",
    \"locationType\": \"virtual\",
    \"locationName\": \"Zoom Webinar\",
    \"status\": \"published\",
    \"capacity\": 500,
    \"featuredImage\": \"https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=630&fit=crop\",
    \"tags\": [\"launch\", \"webinar\", \"networking\"]
  }"

curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Building with SvelteKit Workshop\",
    \"slug\": \"sveltekit-workshop\",
    \"shortDescription\": \"Hands-on workshop covering SvelteKit fundamentals and advanced patterns.\",
    \"startDate\": \"$FUTURE_DATE2\",
    \"locationType\": \"hybrid\",
    \"locationName\": \"Tech Hub Madrid + Online\",
    \"status\": \"published\",
    \"capacity\": 50,
    \"featuredImage\": \"https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=1200&h=630&fit=crop\",
    \"tags\": [\"workshop\", \"sveltekit\", \"development\"]
  }"

curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"AI in Content Creation Summit\",
    \"slug\": \"ai-content-summit\",
    \"shortDescription\": \"Explore how AI is transforming content creation with industry experts.\",
    \"startDate\": \"$FUTURE_DATE3\",
    \"locationType\": \"physical\",
    \"locationName\": \"Innovation Center Barcelona\",
    \"status\": \"published\",
    \"capacity\": 200,
    \"featuredImage\": \"https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&h=630&fit=crop\",
    \"tags\": [\"AI\", \"summit\", \"conference\"]
  }"

curl -s -X POST "$API_BASE/events" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Beta Testing Kickoff\",
    \"slug\": \"beta-testing-kickoff\",
    \"shortDescription\": \"Past event: Our beta testing program kickoff with early adopters.\",
    \"startDate\": \"$PAST_DATE\",
    \"locationType\": \"virtual\",
    \"status\": \"published\",
    \"registrationCount\": 150,
    \"featuredImage\": \"https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&h=630&fit=crop\",
    \"tags\": [\"beta\", \"testing\"]
  }"

# Create catalog items (products and services)
echo "🛒 Creating catalog items..."
curl -s -X POST "$API_BASE/catalog/items" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "service",
    "name": "ZIRO Pro",
    "slug": "ziro-pro",
    "shortDescription": "Professional tier with advanced features for growing businesses",
    "price": 29,
    "currency": "USD",
    "priceDisplay": "$29/month",
    "status": "active",
    "featuredImage": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop",
    "features": ["Unlimited posts", "10 team members", "Priority support", "Advanced analytics", "Custom domain"],
    "ctaText": "Start Free Trial",
    "ctaUrl": "/signup?plan=pro"
  }'

curl -s -X POST "$API_BASE/catalog/items" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "service",
    "name": "ZIRO Enterprise",
    "slug": "ziro-enterprise",
    "shortDescription": "Enterprise-grade solution with dedicated support and SLA",
    "price": 199,
    "currency": "USD",
    "priceDisplay": "$199/month",
    "status": "active",
    "featuredImage": "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&h=600&fit=crop",
    "features": ["Unlimited everything", "Unlimited team members", "24/7 dedicated support", "Custom integrations", "SLA guarantee"],
    "ctaText": "Contact Sales",
    "ctaUrl": "/contact"
  }'

curl -s -X POST "$API_BASE/catalog/items" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "service",
    "name": "Migration Service",
    "slug": "migration-service",
    "shortDescription": "Professional migration from WordPress, Ghost, or any other CMS",
    "price": 499,
    "currency": "USD",
    "priceDisplay": "From $499",
    "status": "active",
    "featuredImage": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=600&fit=crop",
    "features": ["Full content migration", "SEO preservation", "URL redirects setup", "Theme recreation", "30-day support"],
    "ctaText": "Get Quote",
    "ctaUrl": "/contact?service=migration"
  }'

curl -s -X POST "$API_BASE/catalog/items" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "product",
    "name": "ZIRO Theme: Minimal",
    "slug": "theme-minimal",
    "shortDescription": "Clean, minimalist theme perfect for blogs and portfolios",
    "price": 49,
    "currency": "USD",
    "status": "active",
    "featuredImage": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=600&fit=crop",
    "features": ["Responsive design", "Dark mode support", "5 color presets", "SEO optimized"],
    "ctaText": "Preview Theme",
    "ctaUrl": "/themes/minimal/demo"
  }'

curl -s -X POST "$API_BASE/catalog/items" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "product",
    "name": "ZIRO Theme: Magazine",
    "slug": "theme-magazine",
    "shortDescription": "Feature-rich theme for news sites and online magazines",
    "price": 79,
    "currency": "USD",
    "status": "active",
    "featuredImage": "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=600&fit=crop",
    "features": ["Multiple layouts", "Breaking news ticker", "Category colors", "Ad placements", "Newsletter integration"],
    "ctaText": "Preview Theme",
    "ctaUrl": "/themes/magazine/demo"
  }'

echo ""
echo "✅ Database seeding complete!"
echo "📊 Created:"
echo "   - 4 categories"
echo "   - 4 tags"
echo "   - 6 blog posts"
echo "   - 3 pages"
echo "   - 4 events (3 upcoming, 1 past)"
echo "   - 5 catalog items (3 services, 2 products)"
