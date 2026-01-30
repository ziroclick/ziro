# 🚀 ZIRO Roadmap 2025

> **Meta**: 150 clientes migrados con AKIRA

## Fases

```
┌─────────────────────────────────────────────────────────────────┐
│  FASE 1: ADECRA Golden Client         │  1-2 semanas          │
│  → Modelo de referencia 100% funcional                         │
├─────────────────────────────────────────────────────────────────┤
│  FASE 2: Core Features Backend         │  2-3 semanas          │
│  → Templates, Widgets, AI/MCP, Verticales                      │
├─────────────────────────────────────────────────────────────────┤
│  FASE 3: AKIRA Migration Factory       │  2 semanas            │
│  → CLI automatizado para 150 clientes                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## FASE 1: ADECRA Golden Client

**Objetivo**: ADECRA funcionando al 100% en producción como template de validación.

### Sprint 1.1: Biblioteca Frontend ✅
- [x] Conectar `/biblioteca` routes al API `/api/documents`
- [x] Conectar `/biblioteca/categoria/[slug]` al API
- [x] Conectar `/biblioteca/doc/[slug]` al API
- [x] Deploy y verificar en producción

### Sprint 1.2: Contenido Restante ✅
- [x] Páginas de Congresos históricos (6)
- [x] Páginas de Encuestas (2)
- [x] Páginas de Investigaciones Económicas (6+)
- [x] Páginas de Jornadas (3)

### Sprint 1.3: Producción Para ADECRA ✅
- [x] Custom domain `adecra.org.ar` configurado
- [x] SSL certificates
- [x] E2E Page Parity 1:1
- [ ] Redirect desde WordPress old

### Sprint 1.5: Ziro Dogfooding 🚀 (Sprint Actual)
- [ ] Crear Tenant "Ziro" (Org + Site)
- [ ] Landing Temporal `ziro.click` (usando widgets existentes)
- [ ] Validar flujo Admin (Login -> Edit -> Publish)
- [ ] User Case Validation (Dogfooding)

---

## FASE 2: Core Features Backend

**Objetivo**: Features de edición avanzada para que clientes editen sus sites.

### Sprint 2.1: Template System ✅
- [x] Template registry (`templates` table)
- [x] Template categories por vertical
- [x] API endpoints CRUD templates
- [x] Clone template → new page

### Sprint 2.2: Widget Library ✅
- [x] Widget definitions (Hero, Features, FAQ, CTA, Gallery, etc.)
- [x] Widget props schema (JSON Schema)
- [x] Widget renderer en frontend
- [x] Widget picker en Page Editor

### Sprint 2.3: AI Page Editor + MCP (4-5 días)
- [ ] MCP Server para ZIRO Pages
- [ ] AI Assistant en Page Editor
- [ ] Natural language → Widget edits
- [ ] Content suggestions

### Sprint 2.4: Vertical Profiles (2-3 días)
- [ ] Vertical config schema
- [ ] Default templates por vertical
- [ ] Default widgets por vertical
- [ ] Onboarding por vertical

---

## FASE 3: AKIRA Migration Factory

**Objetivo**: CLI automatizado para migrar 150 clientes de WordPress a ZIRO.

### Sprint 3.1: WordPress Exporter (3-4 días)
- [ ] WP-CLI integration o REST API
- [ ] Export pages/posts
- [ ] Export media (images, PDFs)
- [ ] Export menus

### Sprint 3.2: Content Mapper (3-4 días)
- [ ] Gutenberg → ZIRO blocks
- [ ] Elementor → ZIRO blocks
- [ ] Shortcodes → Widgets
- [ ] ACF fields → Custom fields

### Sprint 3.3: AKIRA CLI (3-4 días)
- [ ] Interactive prompts
- [ ] Progress indicators
- [ ] Error recovery
- [ ] Dry-run mode

### Sprint 3.4: Platform Dashboard (2-3 días)
- [ ] Migration queue UI
- [ ] Status per client
- [ ] Bulk operations
- [ ] Health monitoring

---

## Métricas de Éxito

| Métrica | Target |
|---------|--------|
| ADECRA uptime | 99.9% |
| Time per migration | < 30 min |
| Clientes migrados/semana | 15-20 |
| Total tiempo 150 clientes | 8-10 semanas |

---

*Actualizado: 2026-01-14*
