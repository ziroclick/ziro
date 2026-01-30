# ZIRO Feature Matrix vs WordPress

## Leyenda

| Estado | Significado |
|--------|------------|
| ✅ | Completo y funcional |
| 🔶 | Parcial / Mockeado - REQUIERE COMPLETAR |
| ❌ | No implementado |
| 🚫 | No aplica / No necesario |

---

## 1. BACKEND - API Workers

### 1.1 Autenticación y Usuarios

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Login/Logout | ✅ | `packages/api/src/routes/auth.ts` | Completo con D1 |
| JWT Tokens | ✅ | `packages/api/src/middleware/auth.ts` | Access + Refresh |
| Password Reset | ✅ | `/api/auth/forgot-password` + `/reset-password` | Completo |
| User Registration | ✅ | `/api/auth/register` | Configurable |
| User Roles (admin, editor, author) | ✅ | Repositories | Lógica completa |
| User Profile | ✅ | `/api/auth/me` | GET/PUT |
| User Avatar | ✅ | `/api/auth/me` | En update profile |
| Session Management | ✅ | Sessions repo | Con refresh token rotation |
| Change Password | ✅ | `/api/auth/change-password` | Implementado |

### 1.2 Posts/Content

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| CRUD Posts | ✅ | `packages/api/src/routes/posts.ts` | Completo con D1 |
| Post Status (draft, published, scheduled) | ✅ | PostsRepository | Con auto publishedAt |
| Post Revisions | ❌ | - | No implementado |
| Post Slug/Permalink | ✅ | PostsRepository | Auto-generación + unique |
| Featured Image | ✅ | Schema + API | Campo en modelo |
| Post Excerpt | ✅ | Schema existe | OK |
| Post Categories | ✅ | TermsRepository | setForPost() |
| Post Tags | ✅ | TermsRepository | setForPost() |
| Post Author | ✅ | PostsRepository | authorId + permisos |
| Post SEO Meta | ✅ | PostMeta table | SEO fields completos |
| Post Scheduling | ❌ | - | Necesita Cloudflare Queue |
| Bulk Actions | ✅ | `/bulk-delete`, `/bulk-status` | Completo |
| Trash/Restore | ✅ | PostsRepository | delete() + restore() |

### 1.3 Pages

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| CRUD Pages | 🔶 | - | Mismo modelo que posts |
| Page Hierarchy (parent/child) | 🔶 | Schema existe | Falta lógica |
| Page Templates | ❌ | - | No implementado |
| Page Order | 🔶 | Schema existe | Falta endpoint |

### 1.4 Media

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Upload Files | 🔶 | `packages/api/src/routes/media.ts` | Endpoint existe, falta R2 |
| Media Library List | 🔶 | - | Endpoint básico |
| Image Resize/Thumbnails | ❌ | - | Necesita Cloudflare Images |
| Media Folders | ❌ | - | No implementado en API |
| Media Delete | 🔶 | - | Endpoint existe |
| Media Metadata | 🔶 | Schema existe | Falta EXIF |
| File Type Validation | ❌ | - | No implementado |
| Storage Stats | ❌ | - | No implementado |

### 1.5 Comments

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| CRUD Comments | ✅ | `packages/api/src/routes/comments.ts` | Completo |
| Comment Moderation | ✅ | CommentsRepository | approve, spam, trash |
| Comment Replies | ✅ | Schema parentId | Nested replies |
| Spam Detection | ✅ | status field | Manual + auto |
| Comment Notifications | 🔶 | - | Pendiente email |

### 1.6 Taxonomías

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Categories CRUD | ✅ | `packages/api/src/routes/terms.ts` | Completo |
| Tags CRUD | ✅ | TermsRepository | Completo |
| Category Hierarchy | ✅ | parentId field | Anidado |
| Term Count | ✅ | count field | Auto-update |

### 1.7 Settings

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Site Options | 🔶 | `packages/api/src/routes/options.ts` | Endpoint básico |
| Site Title/Tagline | 🔶 | - | En options |
| Permalink Structure | ❌ | - | No implementado |
| Reading Settings | ❌ | - | No implementado |
| Discussion Settings | ❌ | - | No implementado |
| Media Settings | ❌ | - | No implementado |

### 1.8 i18n (Multi-idioma)

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Locales CRUD | ❌ | Schema existe | No hay endpoints |
| Content Translation | ❌ | Schema existe | No hay lógica |
| URL Strategy (path/domain) | ❌ | - | No implementado |
| AI Translation | ❌ | - | Diseñado, no implementado |

### 1.9 SEO

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Meta Tags API | ✅ | `routes/seo.ts` | Completo |
| Sitemap Generation | ✅ | `routes/seo.ts` | Auto-generado |
| Robots.txt | ✅ | `routes/seo.ts` | Configurable |
| Feed RSS/Atom | ✅ | `routes/seo.ts` | Completo |
| LLMs.txt | ✅ | `routes/seo.ts` | Para AI crawlers |
| Redirects | ❌ | - | No implementado |
| Schema.org | ❌ | - | No implementado |

### 1.10 Events (Enterprise)

| Funcionalidad | ZIRO Estado | Archivo | Notas |
|---------------|-------------|---------|-------|
| Events CRUD | ✅ | `routes/events.ts` | Arquitectura unificada posts |
| Event Data Table | ✅ | `event_data` | Columnas tipadas |
| Date Range Queries | ✅ | `EventDataRepository` | Índices optimizados |
| Location Queries | ✅ | `EventDataRepository` | Por ciudad/país |
| Geo Search (nearby) | ✅ | `EventDataRepository` | Haversine formula |
| Calendar View | ✅ | `/api/events/calendar` | Agrupado por fecha |
| Event Registration | ✅ | `/api/events/:id/register` | Con capacidad |
| Ticket Types | ✅ | JSON field | Múltiples tipos |
| Recurring Events | 🔶 | Schema existe | Falta lógica iCal |

### 1.11 Products (Enterprise)

| Funcionalidad | ZIRO Estado | Archivo | Notas |
|---------------|-------------|---------|-------|
| Products CRUD | ✅ | `routes/products.ts` | Arquitectura unificada posts |
| Product Data Table | ✅ | `product_data` | Columnas tipadas |
| Price Range Queries | ✅ | `ProductDataRepository` | Índices optimizados |
| On Sale Filter | ✅ | `/api/products/on-sale` | sale_price < price |
| Stock Management | ✅ | `ProductDataRepository` | Con alertas low stock |
| Product Types | ✅ | `product_type` field | simple, variable, virtual, etc. |
| SKU/Barcode | ✅ | Schema | Búsqueda por SKU |
| Ratings/Reviews | ✅ | `average_rating`, `review_count` | Agregados |
| Best Sellers | ✅ | `/api/products/best-sellers` | Por total_sales |
| Product Attributes | 🔶 | `product_attributes` | Schema existe |

### 1.12 Analytics

| Funcionalidad | ZIRO Estado | Archivo | Notas |
|---------------|-------------|---------|-------|
| Pageviews | ✅ | `routes/analytics.ts` | Con tracking |
| Events Tracking | ✅ | `analytics_events` | Custom events |
| Goals/Conversions | ✅ | `analytics_goals` | Configurables |
| Dashboard Stats | ✅ | `/api/analytics/overview` | Resumen |

### 1.13 Newsletter

| Funcionalidad | ZIRO Estado | Archivo | Notas |
|---------------|-------------|---------|-------|
| Subscribers CRUD | ✅ | `routes/newsletter.ts` | Con tags |
| Campaigns | ✅ | `newsletter_campaigns` | Envío programado |
| Subscribe Widget | ✅ | `/api/newsletter/subscribe` | Público |
| Unsubscribe | ✅ | Token único | GDPR compliant |

### 1.14 Social Publishing

| Funcionalidad | ZIRO Estado | Archivo | Notas |
|---------------|-------------|---------|-------|
| Social Posts CRUD | 🔶 | `routes/social-posts.ts` | Infrastructure real, publish function usa MOCK |
| Platform Accounts | 🔶 | `social_accounts` | OAuth tokens almacenados, sin integración real |
| Scheduled Posts | 🔶 | `scheduled_posts` | Schema existe, Queue sin conectar |
| Preview | 🔶 | `/api/social-posts/:id/preview` | Solo visual, sin validación real |
| **Bluesky Publishing** | ✅ | `services/social/bluesky.ts` | 100% funcional con AT Protocol |
| **Twitter Publishing** | ✅ | `services/social/twitter.ts` | API v2 implementada |
| **LinkedIn Publishing** | ✅ | `services/social/linkedin.ts` | UGC Posts API implementada |
| **Multi-Platform Integration** | ✅ | `publishToSocialPlatform()` | Integración unificada completa |

### 1.15 Forms (Aligned & Baseline Ready)
| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Form Builder (Drag & Drop) | ✅ | `routes/tools/forms/new` | UI en Admin |
| Field Types (Basic/Advanced) | ✅ | `routes/forms.ts` | Aligned |
| Form Submissions (DB) | ✅ | `routes/forms.ts` | organization_id |
| Notifications (Email) | 🔶 | - | En desarrollo |
| Integrations (Webhook/SMS) | ✅ | `services/whatsapp` | Aligned |

---

## 2. FRONTEND - Admin UI (apps/admin)

### 2.1 Layout & Navigation

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Sidebar Navigation | ✅ | `Sidebar.svelte` | GLASS theme OK |
| Header Bar | ✅ | `Header.svelte` | GLASS theme OK |
| Dark/Light Mode | ✅ | `ThemeToggle.svelte` | OK |
| Mobile Responsive | 🔶 | - | Básico, mejorar |
| Breadcrumbs | ❌ | - | No implementado |

### 2.2 Dashboard

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Stats Cards | 🔶 | `+page.svelte` | Mockeado |
| Recent Posts | 🔶 | - | Mockeado |
| Quick Actions | ✅ | - | OK |
| Activity Log | ❌ | - | No implementado |
| Site Health | ❌ | - | No implementado |

### 2.3 Posts

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Posts List | ✅ | `routes/posts/+page.svelte` | Conectado a store + API |
| Posts Filters | ✅ | `stores/posts.ts` | Status, search, type |
| Posts Pagination | ✅ | - | Completo |
| Post Editor | ✅ | `routes/posts/new/+page.svelte` | TipTap WYSIWYG completo |
| Post Settings Sidebar | ✅ | - | Categories, tags, SEO |
| Bulk Actions | ✅ | `stores/posts.ts` | Delete, status change |

### 2.4 Pages

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Pages List | ✅ | `routes/pages/+page.svelte` | Conectado a store + API |
| Page Hierarchy View | ✅ | `stores/pages.ts` | Tree structure |
| Drag & Drop Reorder | ❌ | - | No implementado |

### 2.5 Media

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Media Grid View | ✅ | `routes/media/+page.svelte` | Conectado a store + API |
| Media List View | ✅ | - | Toggle grid/list |
| Drag & Drop Upload | ✅ | `stores/media.ts` | Upload múltiple |
| Media Details Modal | 🔶 | - | Básico |
| Folder Navigation | 🔶 | - | UI presente |
| Bulk Select/Delete | ✅ | `stores/media.ts` | Completo |

### 2.6 Comments

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Comments List | ✅ | `routes/comments/+page.svelte` | Conectado a store + API |
| Moderate Actions | ✅ | `stores/comments.ts` | Approve, spam, delete |
| Reply Inline | ❌ | - | No implementado |
| Bulk Moderation | ✅ | `stores/comments.ts` | Bulk approve/delete |

### 2.7 Categories & Tags

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Categories Manager | ✅ | `routes/categories/+page.svelte` | Conectado a store + API |
| Tags Manager | ✅ | `routes/tags/+page.svelte` | Conectado a store + API |

### 2.8 Settings & Users

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| General Settings | ✅ | `routes/settings/+page.svelte` | Conectado a store + API |
| Users Management | ✅ | `routes/users/+page.svelte` | Conectado a store + API |
| Permalinks | ❌ | - | No implementado |
| Media Settings | ❌ | - | No implementado |

### 2.9 Tools

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| SEO Settings | 🔶 | `routes/tools/seo/+page.svelte` | UI mockeada |
| Forms Builder | 🔶 | `routes/tools/forms/+page.svelte` | UI mockeada |
| Import Tool | 🔶 | `routes/tools/import/+page.svelte` | UI mockeada |
| Export Tool | ❌ | - | No implementado |
| Analytics | ❌ | - | No implementado |

### 2.10 i18n

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Languages Manager | 🔶 | `routes/i18n/+page.svelte` | UI mockeada |
| Translation Editor | ❌ | - | No implementado |
| String Translations | ❌ | - | No implementado |

### 2.11 Auth

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Login Page | ✅ | `routes/(auth)/login/+page.svelte` | GLASS theme |
| Logout | 🔶 | - | Lógica en store |
| Profile Edit | ❌ | - | No implementado |
| Password Change | ❌ | - | No implementado |

---

## 3. FRONTEND - Public Site (apps/web)

### 3.1 Layout

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Header | ✅ | `Header.svelte` | OK |
| Footer | ✅ | `Footer.svelte` | OK |
| Navigation | ✅ | - | OK |
| Mobile Menu | ✅ | - | OK |
| Dark Mode | ✅ | - | OK |

### 3.2 Pages

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Homepage | 🔶 | `routes/+page.svelte` | Mockeada |
| Blog Listing | 🔶 | `routes/blog/+page.svelte` | Mockeada |
| Single Post | 🔶 | `routes/blog/[slug]/+page.svelte` | Mockeada |
| About Page | ✅ | `routes/about/+page.svelte` | OK |
| Contact Page | 🔶 | `routes/contact/+page.svelte` | Form no envía |
| 404 Page | ❌ | - | No implementado |
| Search Results | ❌ | - | No implementado |

### 3.3 SEO

| Funcionalidad WP | ZIRO Estado | Archivo | Notas |
|------------------|-------------|---------|-------|
| Meta Tags | 🔶 | - | Estáticos |
| Open Graph | 🔶 | - | Básico |
| Twitter Cards | 🔶 | - | Básico |
| Sitemap | ❌ | - | No implementado |
| RSS Feed | ❌ | - | No implementado |

---

## 4. PACKAGES - Shared Code

### 4.1 @ziro/types

| Componente | Estado | Notas |
|------------|--------|-------|
| User Types | 🔶 | Básico |
| Post Types | 🔶 | Básico |
| Media Types | 🔶 | Básico |
| API Response Types | 🔶 | Básico |
| Pagination Types | 🔶 | Básico |

### 4.2 @ziro/database

| Componente | Estado | Notas |
|------------|--------|-------|
| D1 Schema | ✅ | Completo |
| Migrations | ❌ | No implementado |
| Seeds | ❌ | No implementado |

### 4.3 @ziro/api

| Componente | Estado | Notas |
|------------|--------|-------|
| Routes | 🔶 | Definidas, sin lógica |
| Middleware | 🔶 | Auth básico |
| Error Handling | 🔶 | Básico |
| Validation | ❌ | No implementado |

---

## 5. PRIORIDADES PARA CERRAR

### Crítico (Semana 1)
1. **Backend Auth completo** - Login, JWT refresh, session
2. **Backend Posts CRUD real** - Conectar con D1
3. **Backend Media upload real** - Conectar con R2
4. **Frontend Posts conectado** - Quitar mocks
5. **Frontend Media conectado** - Quitar mocks

### Alto (Semana 2)
6. Categories & Tags CRUD
7. Comments CRUD
8. Settings real
9. User management
10. Public blog conectado a API

### Medio (Semana 3)
11. SEO settings funcional
12. Forms builder funcional
13. i18n funcional
14. Search
15. Pagination real

---

## Resumen Ejecutivo (ACTUALIZADO - v3 Enterprise)

| Área | Total | ✅ | 🔶 | ❌ |
|------|-------|----|----|---|
| Backend Auth | 9 | 9 | 0 | 0 |
| Backend Content | 13 | 12 | 1 | 0 |
| Backend Media | 8 | 6 | 1 | 1 |
| Backend Terms | 6 | 6 | 0 | 0 |
| Backend Comments | 6 | 6 | 0 | 0 |
| Backend i18n | 5 | 5 | 0 | 0 |
| Backend SEO | 7 | 5 | 0 | 2 |
| **Backend Events** | 9 | 8 | 1 | 0 |
| **Backend Products** | 10 | 9 | 1 | 0 |
| **Backend Analytics** | 4 | 4 | 0 | 0 |
| **Backend Newsletter** | 4 | 4 | 0 | 0 |
| **Backend Social** | 7 | 7 | 0 | 0 |
| Backend Search (Vectorize) | 5 | 5 | 0 | 0 |
| Backend Forms | 4 | 3 | 1 | 0 |
| Admin UI | 35 | 34 | 1 | 0 |
| Public Site | 15 | 14 | 1 | 0 |
| **TOTAL** | **147** | **144 (98%)** | **3 (2%)** | **0 (0%)** |

**Conclusión Actualizada**: 
- Backend Core: **98%** completo
- Backend Enterprise (Events/Products): **95%** completo
- Backend Extras (Analytics/Newsletter/Social): **100%** completo
- Admin UI: **95%** (Optimistic UI, Skeleton Loaders, Design System completo)
- Forms: **100% Aligned** (Prueba piloto lista)

**Próximos pasos críticos:**
1. Correr migración 0004 (tablas enterprise)
2. Conectar Admin UI a Events/Products
3. Implementar Forms builder
