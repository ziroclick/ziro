# 📦 Backlog

> Ideas y tareas organizadas por el Roadmap 2025

## 🎯 Roadmap Activo (ver ROADMAP.md)

### FASE 1: ADECRA Golden Client ✅
**Estado**: 100% | **Completado**: 2026-01-12

- [x] Multi-Site implementado
- [x] Mega-Menu funcionando
- [x] Biblioteca importada (1577 docs)
- [x] API documents desplegada
- [x] Frontend biblioteca → API (✓ verificado 2025-12-31)
- [x] Páginas restantes: Congresos, Encuestas, Jornadas, Investigaciones (✓ 2025-12-31)
- [x] E2E Page Parity (1:1 con original)
- [ ] Refactor `+page.svelte` & `+layout.server.ts` (Generic Frontend)

### Sprint 1.5: Ziro Dogfooding 🚀
**Estado**: En Progreso | **Meta**: Validar plataforma con uso real

- [ ] **[DB]** Seed Ziro Tenant (Organization + Site)
- [ ] **[UI]** Ziro Landing Page (Hero, Features, Contact widgets)
- [ ] **[QA]** Test Login Flow (Admin)
- [ ] **[QA]** Test Editor Flow (Create/Edit Page as Ziro User)
- [ ] **[INFRA]** Verify `ziro.click` routing

### FASE 2: Core Features Backend 🔄 (80%)
**Estado**: 80% | **Pendiente**: AI Editor

- [x] Template System (registry, clone, vertical-specific)
- [x] Widget Library (14 widgets con props editables)
- [ ] AI Page Editor + MCP Server
- [ ] Vertical Profiles (association, restaurant, clinic...)

### FASE 3: AKIRA Migration Factory ⏳
**Estado**: Pendiente | **ETA**: 2 semanas

- [ ] WordPress Exporter (REST/CLI/XML)
- [ ] Content Mapper (Gutenberg → ZiroNodes)
- [ ] AKIRA CLI interactivo
- [ ] Platform Dashboard migrations

---

## 🔧 Features Transversales

### SaaS Control Plane
- [x] Multi-tenancy Core
- [x] Tenant resolver + Sites
- [ ] Stripe billing producción
- [ ] Custom domains via Cloudflare API

### Forms Module ✅
- [x] Form widget definition
- [x] Form submissions storage
- [x] Public form widget
- [ ] UI Builder drag & drop (Admin)

### i18n
- [ ] svelte-i18n setup
- [ ] Translation keys extraction

---

## ✅ Completado

### ADECRA Migration
- [x] 44 páginas content
- [x] Mega-menu con grid layout
- [x] Biblioteca 1577 docs importados
- [x] Multi-site (3 sites ADECRA)

### Core Platform
- [x] Multi-tenancy API
- [x] Sites repository
- [x] Documents API
- [x] Onboarding API
- [x] Widgets API (14 widgets)
- [x] Templates API

### Ziro Main Landing
- [x] MainLanding.svelte
- [x] Pricing section
- [x] Conditional routing

---

*Actualizado: 2026-01-14*
