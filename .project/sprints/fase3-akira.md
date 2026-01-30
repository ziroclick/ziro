# FASE 3: AKIRA Migration Factory

> 🎯 Objetivo: CLI automatizado para migrar 150 clientes WordPress → ZIRO

## Dependencia
- Requiere: FASE 1 + FASE 2 completadas

---

## Sprint 3.1: WordPress Exporter (3-4 días)

### Métodos de Export
1. **WP REST API** (preferido si está habilitado)
2. **WP-CLI** (via SSH si tiene acceso)
3. **XML Export** (fallback manual)

### Datos a Exportar
```
├── pages/
│   ├── content (HTML → ZiroNodes)
│   ├── meta (SEO, featured image)
│   └── hierarchy (parent/child)
├── posts/
│   ├── content
│   ├── categories
│   └── tags
├── media/
│   ├── images → R2
│   └── documents → R2
├── menus/
│   └── navigation structure
└── options/
    ├── site_title
    ├── site_description
    └── theme colors (si detectables)
```

### Tareas
- [ ] WP REST client module
- [ ] XML parser fallback
- [ ] Media downloader + R2 uploader
- [ ] Progress tracking

---

## Sprint 3.2: Content Mapper (3-4 días)

### Parsers

| Source | Target | Complexity |
|--------|--------|------------|
| Gutenberg blocks | ZiroNodes | Medium |
| Classic Editor | ZiroNodes | Low |
| Elementor | ZiroNodes | High |
| Shortcodes | Widgets | Medium |
| ACF fields | Post meta | Medium |

### Tareas
- [ ] Gutenberg → ZiroNodes mapper
- [ ] Shortcode registry + handlers
- [ ] Elementor basic support
- [ ] Image URL rewriter (old → R2)
- [ ] Link rewriter (old domain → new)

---

## Sprint 3.3: AKIRA CLI (3-4 días)

### Interface
```bash
$ npx akira migrate

? WordPress URL: https://old-client.com
? Admin credentials: admin / ****
? Target subdomain: new-client
? Vertical: [association]

📥 Exporting from WordPress...
  ✓ Pages: 45 exported
  ✓ Posts: 120 exported
  ✓ Media: 89 files (45.2 MB)
  ✓ Menus: 3 locations

🔄 Converting content...
  ✓ Pages converted: 45/45
  ✓ Posts converted: 120/120
  ✓ Media uploaded: 89/89

🚀 Creating ZIRO site...
  ✓ Organization created: org_newclient
  ✓ Site created: new-client.ziro.app
  ✓ Content imported
  ✓ Menus configured

✅ Migration complete!
   Site: https://new-client.ziro.app
   Admin: https://new-client.ziro.app/admin
   Time: 4m 32s
```

### Tareas
- [ ] CLI framework (Commander.js / Inquirer)
- [ ] Step-by-step flow
- [ ] Error handling + resume
- [ ] Dry-run mode
- [ ] Verbose logging

---

## Sprint 3.4: Platform Dashboard (2-3 días)

### UI `/admin/platform/migrations`

| Client | Status | Progress | Actions |
|--------|--------|----------|---------|
| cliente-1 | ✅ Live | 100% | View |
| cliente-2 | 🔄 Migrating | 67% | Pause |
| cliente-3 | ⏳ Queued | 0% | Start |

### Features
- [ ] Migration queue
- [ ] Real-time progress
- [ ] Error logs
- [ ] Retry failed
- [ ] Bulk queue

---

## Métricas Target

| Métrica | Objetivo |
|---------|----------|
| Tiempo promedio/cliente | < 30 min |
| Tasa de éxito automático | > 80% |
| Intervención manual | < 20% casos |
| Clientes/semana | 15-20 |

---

*Actualizado: 2025-12-30*
