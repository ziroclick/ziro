# 🎯 Feature Mapping: ZIRO → ZIRO 3.0

**Fecha:** 2026-01-31  
**Fase:** 0.4 - Feature Mapping

---

## 📦 Features a Portear (Priorizadas)

### P0 - CORE SURVIVAL (Para que el sistema funcione)

| Feature | Archivos | Líneas | Dependencias | Feature Flag |
|---------|----------|--------|--------------|--------------|
| **Auth System** | 5 | ~2,000 | users, sessions | `auth` |
| **Content (Posts/Pages)** | 15 | ~8,000 | content_nodes | `content` |
| **Media Management** | 8 | ~3,500 | R2 storage | `media` |
| **Users & Roles** | 4 | ~1,500 | users table | `users` |
| **Tenant/Sites** | 6 | ~2,500 | tenants, sites | `sites` |

### P1 - BUSINESS (Monetización)

| Feature | Archivos | Líneas | Dependencias | Feature Flag |
|---------|----------|--------|--------------|--------------|
| **Products/Catalog** | 12 | ~5,000 | products table | `products` |
| **Marketplace (MELI)** | 18 | ~12,000 | products, auth | `marketplace` |
| **Forms Widget** | 8 | ~3,000 | forms table | `forms` |
| **Stripe Payments** | 5 | ~2,000 | users, products | `payments` |

### P2 - ENGAGEMENT (User Engagement)

| Feature | Archivos | Líneas | Dependencias | Feature Flag |
|---------|----------|--------|--------------|--------------|
| **Events/Calendar** | 10 | ~4,500 | events table | `events` |
| **Newsletter** | 6 | ~2,500 | subscribers | `newsletter` |
| **Comments** | 4 | ~1,500 | posts, users | `comments` |
| **Contact** | 2 | ~500 | forms | `contact` |

### P3 - GROWTH (Viral/AI)

| Feature | Archivos | Líneas | Dependencias | Feature Flag |
|---------|----------|--------|--------------|--------------|
| **AI Page Editor** | 20 | ~15,000 | AI Gateway | `ai-editor` |
| **Social Posting** | 15 | ~8,000 | social_accounts | `social` |
| **Bio Links** | 5 | ~2,000 | bio_links table | `bio-links` |
| **Templates** | 8 | ~3,500 | templates table | `templates` |
| **Microsites** | 6 | ~2,500 | sites, templates | `microsites` |

### P4 - INTELLIGENCE (Insights)

| Feature | Archivos | Líneas | Dependencias | Feature Flag |
|---------|----------|--------|--------------|--------------|
| **Analytics** | 10 | ~4,000 | pageviews table | `analytics` |
| **SEO** | 8 | ~3,000 | content | `seo` |
| **Search** | 4 | ~1,500 | Vectorize | `search` |
| **Auto-Translate** | 5 | ~2,000 | AI | `i18n` |

### P5 - PLATFORM (Admin/Dev)

| Feature | Archivos | Líneas | Feature Flag |
|---------|----------|--------|--------------|
| **Dashboard** | 4 | ~1,500 | `dashboard` |
| **Import/Export** | 6 | ~2,500 | `import` |
| **Clone Design** | 5 | ~2,000 | `clone-design` |
| **MCP Server** | 15 | ~8,000 | `mcp` |
| **QA Framework** | 22 | ~4,000 | (internal) |

---

## 📊 Resumen de Esfuerzo

| Prioridad | Features | Archivos Est. | Líneas Est. |
|-----------|----------|---------------|-------------|
| **P0** | 5 | ~38 | ~17,500 |
| **P1** | 4 | ~43 | ~22,500 |
| **P2** | 4 | ~22 | ~8,500 |
| **P3** | 5 | ~54 | ~31,000 |
| **P4** | 4 | ~27 | ~10,500 |
| **P5** | 5 | ~52 | ~18,000 |
| **TOTAL** | **27** | **~236** | **~108,000** |

---

## 🔄 Dependencias entre Features

```
P0 (Base)
├── auth ← users ← sites
├── content
├── media
│
P1 (Business - dependen de P0)
├── products ← marketplace ← payments
├── forms
│
P2 (Engagement - dependen de P0 + P1)
├── events
├── newsletter ← comments
├── contact
│
P3 (Growth - independientes o P0)
├── ai-editor ← mcp
├── social
├── bio-links ← templates
├── microsites ← sites + templates
│
P4 (Intelligence - independientes)
├── analytics ← social
├── seo
├── search ← ai
├── i18n ← ai
│
P5 (Platform - independientes)
├── dashboard
├── import ← content
├── clone-design ← templates
└── qa-framework
```

---

## 📋 Orden de Port Recomendado

```
Semana 1: P0 (Core Survival)
  1. Auth System
  2. Users & Roles
  3. Tenant/Sites
  4. Content (Posts/Pages)
  5. Media Management

Semana 2: P1 (Business)
  6. Products/Catalog
  7. Forms Widget
  8. Marketplace (MELI)
  9. Stripe Payments

Semana 3: P2 (Engagement)
  10. Events/Calendar
  11. Newsletter
  12. Comments
  13. Contact

Semana 4: P3 (Growth)
  14. AI Page Editor + MCP
  15. Social Posting
  16. Bio Links
  17. Templates
  18. Microsites

Semana 5: P4 + P5 (Intelligence + Platform)
  19. Analytics
  20. SEO
  21. Search
  22. Auto-Translate
  23. Dashboard
  24. Import/Export
  25. Clone Design
  26. QA Framework
```

---

## 🏷️ Feature Flag Configuration

```typescript
// src/lib/features/config.ts

export const FEATURE_FLAGS = {
  // P0 - Core Survival
  auth: { enabled: true, version: '3.0.0' },
  users: { enabled: true, version: '3.0.0' },
  sites: { enabled: true, version: '3.0.0' },
  content: { enabled: true, version: '3.0.0' },
  media: { enabled: true, version: '3.0.0' },
  
  // P1 - Business
  products: { enabled: false, version: '3.1.0' },
  marketplace: { enabled: false, version: '3.1.0', dependsOn: ['products'] },
  forms: { enabled: false, version: '3.1.0' },
  payments: { enabled: false, version: '3.1.0', dependsOn: ['users'] },
  
  // P2 - Engagement
  events: { enabled: false, version: '3.2.0' },
  newsletter: { enabled: false, version: '3.2.0' },
  comments: { enabled: false, version: '3.2.0', dependsOn: ['content'] },
  contact: { enabled: false, version: '3.2.0', dependsOn: ['forms'] },
  
  // P3 - Growth
  'ai-editor': { enabled: false, version: '3.3.0' },
  mcp: { enabled: false, version: '3.3.0' },
  social: { enabled: false, version: '3.3.0' },
  'bio-links': { enabled: false, version: '3.3.0' },
  templates: { enabled: false, version: '3.3.0' },
  microsites: { enabled: false, version: '3.3.0', dependsOn: ['sites', 'templates'] },
  
  // P4 - Intelligence
  analytics: { enabled: false, version: '3.4.0' },
  seo: { enabled: false, version: '3.4.0' },
  search: { enabled: false, version: '3.4.0' },
  i18n: { enabled: false, version: '3.4.0', dependsOn: ['ai-editor'] },
  
  // P5 - Platform
  dashboard: { enabled: false, version: '3.5.0' },
  import: { enabled: false, version: '3.5.0' },
  'clone-design': { enabled: false, version: '3.5.0' },
  'qa-framework': { enabled: false, version: '3.5.0' },
};
```

---

**Generado por:** ZIRO Feature Mapping Analysis
