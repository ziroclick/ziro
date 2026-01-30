# ZIRO CMS - Roadmap Detallado

## Fase 1: Fundación (Semanas 1-2) ✅

### 1.1 Setup del Proyecto
- [x] Definir arquitectura
- [x] Configurar monorepo (pnpm workspaces)
- [x] Setup TypeScript strict
- [x] Configurar ESLint + Prettier
- [x] Setup testing (Vitest + Playwright)
- [ ] CI/CD con GitHub Actions

### 1.2 Database Schema (D1)
- [x] Schema de usuarios y autenticación
- [x] Schema de contenido (posts, pages, media)
- [x] Schema de configuración del sitio
- [x] Schema de traducciones (i18n)
- [x] Sistema de migraciones (4 archivos)
- [x] Schema enterprise (events, products)

### 1.3 Workers API Base
- [x] Router y middleware base (Hono)
- [x] Sistema de autenticación (JWT + Sessions)
- [x] CRUD básico de contenido
- [x] Upload de media a R2
- [x] Rate limiting

## Fase 2: Admin UI (Semanas 3-4)

### 2.1 Panel de Administración
- [ ] Login/Logout con Turnstile
- [ ] Dashboard principal
- [ ] Gestión de posts/páginas
- [ ] Media library (R2)
- [ ] Configuración del sitio
- [ ] Gestión de usuarios

### 2.2 Editor Visual
- [ ] Editor de bloques básico
- [ ] Componentes drag & drop
- [ ] Preview en tiempo real
- [ ] Versionado de contenido
- [ ] Autosave

## Fase 3: WordPress Translator (Semanas 5-7) 🔶

### 3.1 Core del Traductor
- [x] Parser de WordPress Export (XML) - Básico
- [x] Parser de wp_postmeta serializado - Básico
- [x] AST (Abstract Syntax Tree) intermedio - Estructura
- [ ] Sistema de plugins de traducción - ❌ NO implementado

### 3.2 Parsers de Builders
- [ ] Parser de Gutenberg blocks → ZIRO - ❌ NO implementado
- [ ] Parser de Elementor JSON → ZIRO - ❌ NO implementado
- [ ] Parser de Divi shortcodes → ZIRO - ❌ NO implementado
- [ ] Parser de WPBakery → ZIRO - ❌ NO implementado
- [ ] Parser de ACF fields → ZIRO - ❌ NO implementado
- [ ] Fallback HTML para desconocidos - ❌ NO implementado

### 3.3 Migración de Media
- [ ] Descarga paralela de imágenes - ❌ NO implementado
- [ ] Subida a R2 - ❌ NO implementado
- [ ] Reemplazo de URLs - ❌ NO implementado
- [ ] Optimización automática - ❌ NO implementado

## Fase 4: Componentes ZIRO (Semanas 8-9)

### 4.1 Sistema de Componentes
- [ ] Base component class
- [ ] Registro de componentes
- [ ] Serialización/deserialización
- [ ] Theming system

### 4.2 Componentes Core
- [ ] Layout (section, container, grid, flex)
- [ ] Typography (heading, paragraph, list)
- [ ] Media (image, video, gallery, carousel)
- [ ] Forms (input, select, textarea, button)
- [ ] Navigation (menu, breadcrumb, pagination)
- [ ] Interactive (tabs, accordion, modal)

## Fase 5: Plugins Nativos (Semanas 10-12)

### 5.1 SEO + GEO
- [ ] Meta tags automáticos
- [ ] Sitemap XML
- [ ] Schema.org markup
- [ ] GEO markup para LLMs
- [ ] OpenGraph + Twitter Cards
- [ ] Canonical URLs

### 5.2 Forms (ALIGNED & READY) ✅
- [x] Form builder visual (Drag & Drop)
- [x] Field types: Text, Email, Select, File, Date
- [x] Validation logic
- [x] Spam protection (Turnstile)
- [x] Email notifications
- [x] Submissions storage (D1) Aligned
- [x] Upsell: SMS/WhatsApp/Webhooks ✅ (WhatsApp Cloud API Integrated)

### 5.3 Events & Products (Enterprise) ✅
> Implementado con arquitectura unificada posts + tablas especializadas

- [x] Event Data Table (columnas tipadas)
- [x] Product Data Table (columnas tipadas)
- [x] EventDataRepository con queries avanzadas
- [x] ProductDataRepository con queries avanzadas
- [x] PostMetaRepository enterprise
- [x] API endpoints `/api/events` completo
- [x] API endpoints `/api/products` completo
- [x] Índices optimizados para queries comunes
- [ ] Admin UI para Events
- [ ] Admin UI para Products
- [ ] Embed SDK para websites externos

### 5.4 Analytics
- [ ] Cloudflare Analytics integration
- [ ] Custom events
- [ ] Dashboard de stats

### 5.5 i18n Nativo (Mejor que WPML)
- [ ] Multi-idioma nativo en core
- [ ] Detección automática de idioma
- [ ] URL strategies (subdirectory, subdomain)
- [ ] Traducciones post/page lado a lado
- [ ] String translations built-in
- [ ] Media translations (alt, caption)
- [ ] AI-assisted translation (Workers AI)
- [ ] SEO automático (hreflang, sitemaps)
- [ ] RTL support completo
- [ ] Migrador WPML/Polylang en AKIRA

## Fase 6: LLM Integration (Semana 13)

### 6.1 MCP Server
- [ ] Tools para edición de contenido
- [ ] Tools para cambios de diseño
- [ ] Tools para SEO/GEO
- [ ] Tools para analytics

### 6.2 AI Features
- [ ] Generación de contenido
- [ ] Optimización de SEO
- [ ] Sugerencias de mejora
- [ ] Voice commands

## Fase 7: Polish & Launch (Semanas 14-16)

### 7.1 Performance
- [ ] Edge caching optimizado
- [ ] Image optimization
- [ ] Code splitting
- [ ] Lazy loading

### 7.2 Documentación
- [ ] Guía de usuario
- [ ] Documentación de API
- [ ] Guía de migración WP
- [ ] Video tutorials

### 7.3 Testing & QA
- [ ] Unit tests (>80% coverage)
- [ ] E2E tests
- [ ] Migration tests con sitios reales
- [ ] Security audit

---

## Milestones

| Milestone | Estado | Entregable |
|-----------|--------|------------|
| M1: Core API | ✅ Completo | API funcional con auth |
| M2: Admin MVP | ✅ Completo | Panel básico funcional |
| M3: WP Import | 🔶 Parcial | Migración Gutenberg+Elementor |
| M4: Enterprise | ✅ Completo | Events + Products API |
| M5: Extras | ✅ Completo | Analytics + Newsletter + Social |
| M6: Beta | [/] Progreso | Producto usable |
| M7: Launch | ⏳ Pendiente | v1.0.0 |

## Fase 8: Sistema de Páginas Modulares ✅

### 8.1 Arquitectura de Páginas
- [x] Separación Header / Body / Footer
- [x] Bloques embebibles (ZiroNode)
- [x] Bloques dinámicos (events-list, products-grid, contact-form, services-cards)
- [x] Templates de Header (main, minimal, transparent, centered)
- [x] Templates de Footer (main, minimal, newsletter)
- [x] API `/api/pages` con resolución de bloques dinámicos
- [x] Renderizado HTML server-side

### 8.2 Páginas Starter
- [x] Home (Hero + Features + CTA)
- [x] About (Historia + Team)
- [x] Contact (Form + Map)
- [x] Services (Grid de servicios)
- [x] Events (Calendario + Lista)
- [x] Products (Catálogo + Filtros)

## Fase 9: Content Generation (PLANAZO) ✅

### 9.1 Onboarding con AI
- [x] Selector de verticales (9 categorías)
- [x] API `/api/onboarding/generate` para iniciar generación
- [x] API `/api/onboarding/generate/:id` para status
- [x] Sistema de cola con créditos
- [x] API `/api/onboarding/drafts` para borradores
- [ ] Worker de generación real con AI (pendiente Queue)

### 9.2 Verticales Pre-configuradas
- [ ] Restaurante / Cafetería
- [ ] Gimnasio / Fitness
- [ ] Salón de belleza
- [ ] Consultora / Agencia
- [ ] E-commerce / Tienda
- [ ] Educación / Cursos
- [ ] Salud / Clínica
- [ ] Inmobiliaria
- [ ] Eventos / Entretenimiento

### 9.3 Calendario de Contenido
- [ ] Vista calendario visual
- [ ] Drag & drop para reprogramar
- [ ] Preview por plataforma
- [ ] Publicación programada
- [ ] Regeneración de posts con AI

## Fase 10: Social Publishing Real - NUEVO

### 10.1 OAuth Integration
- [ ] Instagram (Meta Graph API)
- [ ] Facebook (Meta Graph API)
- [ ] Twitter/X (API v2)
- [ ] LinkedIn (Marketing API)
- [ ] TikTok (Content Posting API)

### 10.2 Publicación
- [ ] Publicación inmediata
- [ ] Programación con Cloudflare Queue
- [ ] Preview específico por plataforma
- [ ] Métricas de engagement

## Fase 11: Control Plane (SaaS) - STRATEGY 2025
> Architecture: Cloudflare for Platforms + Single D1

### 11.1 Provisioning (Frictionless) ✅
- [x] Signup flow automatizado (Aligned)
- [ ] **Cloudflare for SaaS integration** (SSL for SaaS)
- [ ] Custom domain CNAME verification
- [x] Tenant creation with Logical Isolation (`organization_id`)

### 11.2 Billing (Upsell Engine)
- [ ] Integración Stripe (Subscriptions)
- [ ] Planes: Starter $19, Pro $49, Business $69, Agency $108
- [ ] Usage Barriers (Hard/Soft Limits):
    - [ ] Social accounts limit
    - [ ] Email sending limit
    - [ ] Members limit

### 11.3 Backups
- [ ] Backup automático a R2 (Tenant export)
- [ ] Retención por plan
- [ ] Restauración 1-click

## Fase 12: OpenCrawl Integration - NUEVO

### 12.1 LLM Discovery
- [ ] Actualización automática de llms.txt
- [ ] Structured data para AI crawlers
- [ ] Category matching con verticales

### 12.2 AI-Ready Content
- [ ] Schema.org markup automático
- [ ] FAQ estructurado
- [ ] Datos de negocio indexables

---

## Prioridades Técnicas

1. **Type Safety** - TypeScript strict en todo
2. **Edge First** - Todo corre en el edge
3. **Zero Dependencies** - Mínimas dependencias externas
4. **KISS** - Simplicidad sobre complejidad
5. **DX** - Developer Experience excelente
6. **Adopción Fácil** - Una línea de código para integrar
