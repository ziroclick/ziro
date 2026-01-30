# FASE 1: ADECRA Golden Client

> 🎯 Objetivo: ADECRA 100% funcional como modelo de referencia

## Estado Actual
- [x] Multi-Site implementado (3 sites)
- [x] Mega-Menu funcionando
- [x] Biblioteca importada (1577 docs, 35 categorías)
- [x] API `/api/documents` desplegada

---

## Sprint 1.1: Biblioteca Frontend (2-3 días)

### Tareas
- [ ] Actualizar `/biblioteca/+page.server.ts` → consumir API
- [ ] Actualizar `/biblioteca/categoria/[slug]/+page.server.ts`
- [ ] Actualizar `/biblioteca/doc/[slug]/+page.server.ts`
- [ ] Actualizar `/biblioteca/buscar/+page.server.ts`
- [ ] Eliminar dependencia de JSON estáticos
- [ ] Deploy web app
- [ ] Verificar en producción

### Archivos a Modificar
```
apps/web/src/routes/biblioteca/
├── +page.server.ts        # Lista principal
├── +page.svelte           # UI (ya existe)
├── categoria/[slug]/
│   └── +page.server.ts    # Por categoría
├── doc/[slug]/
│   └── +page.server.ts    # Documento individual
└── buscar/
    └── +page.server.ts    # Búsqueda
```

---

## Sprint 1.2: Contenido Restante (2-3 días)

### Páginas Pendientes

| Sección | Páginas | Estado |
|---------|---------|--------|
| Congresos | 6 | ⏳ |
| Encuestas | 2 | ⏳ |
| Investigaciones | 6+ | ⏳ |
| Jornadas | 3 | ⏳ |

### Tareas
- [ ] Crear SQL seeds para cada sección
- [ ] Ejecutar seeds en producción
- [ ] Verificar rutas funcionando
- [ ] Actualizar menú de navegación

---

## Sprint 1.3: Producción Final (1-2 días)

### Custom Domains
- [ ] Configurar `adecra.org.ar` → site principal
- [ ] Configurar `biblioteca.adecra.org.ar` → site biblioteca
- [ ] SSL via Cloudflare
- [ ] Verificar DNS propagación

### Cutover
- [ ] Redirect WordPress → ZIRO
- [ ] Monitor errores 24h
- [ ] Backup WordPress final

---

## Criterios de Éxito

- [ ] `adecra.org.ar` carga < 2s
- [ ] Biblioteca searchable con 1577 docs
- [ ] 0 errores 404 en rutas principales
- [ ] Mega-menu funcional mobile + desktop

---

*Actualizado: 2025-12-30*
