# 📊 API Comparison Report

**Fecha:** 2026-01-31  
**Fase:** 0.3 - OpenAPI Specs Analysis

---

## 📈 Comparación de Endpoints

| Proyecto | Endpoints | Versión |
|----------|-----------|---------|
| **ZIRO** | 56 endpoints | v2.0.0 |
| **ZIRO-B** | 5 endpoints | v2.0.0 (B) |

---

## 📋 ZIRO Endpoints Completos

| Categoría | Endpoints |
|-----------|-----------|
| **Core** | `/api/auth`, `/api/users`, `/api/tenant`, `/api/health` |
| **Content** | `/api/posts`, `/api/pages`, `/api/content`, `/api/comments` |
| **Products** | `/api/products`, `/api/products-v2`, `/api/catalog`, `/api/inventory` |
| **Events** | `/api/events`, `/api/events-v2`, `/api/calendar` |
| **Media** | `/api/media`, `/api/documents` |
| **Forms** | `/api/forms`, `/api/contact` |
| **Newsletter** | `/api/newsletter`, `/api/subscribers` |
| **Social** | `/api/social-posts`, `/api/social-history`, `/api/social-new` |
| **AI** | `/api/ai`, `/api/mcp`, `/api/auto-translate` |
| **Marketing** | `/api/seo`, `/api/analytics`, `/api/search` |
| **Admin** | `/api/dashboard`, `/api/approval`, `/api/publish`, `/api/seed` |
| **Site Management** | `/api/site`, `/api/domains`, `/api/microsites`, `/api/templates` |
| **User Management** | `/api/members`, `/api/menus`, `/api/options`, `/api/terms` |
| **Specialized** | `/api/bio-links`, `/api/properties`, `/api/clone-design` |
| **Integrations** | `/api/marketplace`, `/api/stripe`, `/api/whatsapp` |

---

## 📋 ZIRO-B Endpoints

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/api/auth/magic-link` | POST | Request magic link |
| `/api/auth/verify` | POST | Verify magic link |
| `/api/content/:typeSlug` | GET/POST | List/Create content by type |
| `/api/content/:typeSlug/:entrySlug` | GET | Get content by slug |
| `/api/components` | GET | List components |

---

## 🔄 Feature Mapping: ZIRO → ZIRO-B

| Feature | Endpoint ZIRO | Mapeo ZIRO-B | Estado |
|---------|---------------|--------------|--------|
| **Auth** | `/api/auth` | `/api/auth/*` | ✅ Port directo |
| **Users** | `/api/users` | → users table | ✅ Port directo |
| **Content** | `/api/posts`, `/api/pages` | `/api/content/*` | ⚠️ Adaptar estructura |
| **Products** | `/api/products` | ❌ No existe | 🆕 Crear |
| **Events** | `/api/events`, `/api/calendar` | ❌ No existe | 🆕 Crear |
| **Forms** | `/api/forms` | ❌ No existe | 🆕 Crear |
| **Newsletter** | `/api/newsletter` | ❌ No existe | 🆕 Crear |
| **Social** | `/api/social-posts` | ❌ No existe | 🆕 Crear |
| **AI** | `/api/ai`, `/api/mcp` | ❌ No existe | 🆕 Crear |
| **Marketplace** | `/api/marketplace` | ❌ No existe | 🆕 Crear |
| **Analytics** | `/api/analytics` | ❌ No existe | 🆕 Crear |
| **Media** | `/api/media` | → R2 storage | ⚠️ Adaptar |
| **SEO** | `/api/seo` | ❌ No existe | 🆕 Crear |
| **Templates** | `/api/templates` | ❌ No existe | 🆕 Crear |
| **Bio Links** | `/api/bio-links` | ❌ No existe | 🆕 Crear |

---

## 📊 Resumen de Port

| Categoría | Total ZIRO | Ya en ZIRO-B | A Portear | Nuevos |
|-----------|------------|--------------|-----------|--------|
| **Core** | 4 | 1 | 3 | 0 |
| **Content** | 4 | 2 | 2 | 0 |
| **Products** | 3 | 0 | 3 | 0 |
| **Events** | 2 | 0 | 2 | 0 |
| **Forms** | 1 | 0 | 1 | 0 |
| **Newsletter** | 1 | 0 | 1 | 0 |
| **Social** | 3 | 0 | 3 | 0 |
| **AI** | 2 | 0 | 2 | 0 |
| **Integrations** | 4 | 0 | 4 | 0 |
| **Admin** | 6 | 0 | 6 | 0 |
| **Other** | 26 | 0 | 26 | 0 |
| **TOTAL** | **56** | **3** | **53** | **0** |

---

## 🎯 Conclusión

- **3 endpoints** ya existen en ZIRO-B (auth básico, content, components)
- **53 endpoints** hay que portear de ZIRO
- **0 endpoints** nuevos que no existan en ninguno

**Estrategia:** Portar features una por una con feature flags

---

**Generado por:** ZIRO Merge Audit Script  
**Sources:** `scripts/audit/output/ziro-openapi.json`, `ziro-b-openapi.json`
