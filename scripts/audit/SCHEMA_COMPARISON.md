# 📊 Database Schema Comparison Report

**Fecha:** 2026-01-31  
**Fase:** 0.3 - Database Schema Analysis

---

## 📋 Tablas por Proyecto

### ZIRO (Nuestro) - 23 Tablas

| Categoría | Tablas |
|-----------|--------|
| **Core/Tenant** | `organizations`, `users`, `sites`, `organization_members` |
| **Content** | `posts`, `post_meta`, `revisions`, `terms`, `term_relationships` |
| **Media/Assets** | `media`, `options`, `menus` |
| **Specialized** | `event_data`, `product_data`, `property_data` |
| **Analytics** | `analytics_pageviews` |
| **Engagement** | `newsletter_subscribers`, `forms`, `form_submissions` |
| **Social** | `social_accounts`, `bio_links` |
| **System** | `sessions`, `content_translations` |

### ZIRO-B - 5 Tablas

| Categoría | Tablas |
|-----------|--------|
| **Core/Tenant** | `users`, `tenants`, `subdomains` |
| **Content** | `content_nodes`, `content_versions` |

---

## 🔄 Estrategia de Merge para DB

### Principio: Strangler Pattern

```
┌─────────────────────────────────────────────────────────────┐
│              DATABASE MERGE STRATEGY                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ZIRO-B (5 tablas) + ZIRO (features) = ZIRO 3.0            │
│                                                             │
│  • Base: Usar esquema de ZIRO-B (simple, genérico)         │
│  • Extender: Agregar tablas de ZIRO según necesidad        │
│  • Migración: Data migration con scripts reversibles       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Tablas a Mantener de ZIRO-B

| Tabla | Razón |
|-------|-------|
| `users` | Core de autenticación |
| `tenants` | Multi-tenancy bien diseñado |
| `subdomains` | DNS/Domain management |
| `content_nodes` | Sistema genérico de contenido |
| `content_versions` | Versionado de contenido |

### Tablas a Agregar de ZIRO

| Tabla | Feature | Prioridad |
|-------|---------|-----------|
| `organizations` | Multi-org support | P0 |
| `sites` | Sites management | P0 |
| `media` | Assets/Images | P1 |
| `posts`, `post_meta` | Blog posts | P1 |
| `products` | Marketplace | P1 |
| `event_data` | Calendario | P2 |
| `forms`, `form_submissions` | Forms Widget | P2 |
| `analytics_pageviews` | Analytics | P3 |
| `newsletter_subscribers` | Newsletter | P3 |
| `social_accounts` | Social posting | P3 |

---

## ⚠️ Consideraciones de Migración

### Breaking Changes Potenciales

| Cambio | Impacto | Solución |
|--------|---------|----------|
| `organizations` → `tenants` | Diferente naming | Alias en queries |
| `posts` → `content_nodes` | Estructura diferente | Vista/materialized table |
| Tipos de datos | SQLite nuances | Testear cada migration |

### Orden de Migración Sugerido

1. **Migrate core** → users, tenants, subdomains
2. **Migrate content** → content_nodes (mapear posts existentes)
3. **Migrate specialized** → products, events (si se usan)
4. **Migrate engagement** → forms, newsletter (opcional)

---

## 📝 Acciones Requeridas

- [ ] Escribir scripts de migración uno por uno
- [ ] Testear migración en staging con data dummy
- [ ] Crear script de rollback para cada migration
- [ ] Documentar data mapping (ZIRO → ZIRO-B)
- [ ] Verificar foreign keys y constraints

---

**Generado por:** ZIRO Merge Analysis
**Sources:**
- `packages/database/migrations/0001_initial_schema.sql`
- `ziro-b/packages/database/migrations/0000_init.sql`
