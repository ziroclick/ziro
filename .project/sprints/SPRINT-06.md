# 🟢 Sprint 6: Nice to Have & Polish

> **Estado:** ⚪ Pendiente  
> **Dependencia:** Sprints 1-5 completados  
> **Target:** 2025-01-25  
> **Progreso:** 5/9 (56%)

## 🎯 Objetivo

Features deseables y pulido final para v1.0.

---

## 📋 Tareas

### 0. [UI] Import Tool (AKIRA)
**Prioridad:** 🟢 P3  
**Estado:** `[ ]` Pendiente  
**Estimación:** 6h

**Descripción:** WordPress importer.

**Acciones:**
- [ ] Upload de WXR file
- [ ] Parsing de posts, pages, media
- [ ] Preview antes de import
- [ ] Progress indicator

---

### 0b. [UI] Export Tool
**Prioridad:** 🟢 P3  
**Estado:** `[ ]` Pendiente  
**Estimación:** 4h

**Descripción:** Exportar contenido del sitio.

**Acciones:**
- [ ] Formato: JSON, ZIP con media
- [ ] Selección de contenido
- [ ] Download seguro

---

### 1. [API] Super Admin Role
**Prioridad:** 🟢 P3  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Rol de administración multi-tenant central.

**Acciones:**
- [x] Role `platform_admin` en users (types + migration 0008)
- [x] Middleware `requirePlatformAdmin()`
- [x] API `/api/platform/*` para gestión de orgs
- [x] Dashboard de tenants (UI completo)
- [x] Platform store con CRUD organizations

---

### 2. [API] Redirects Manager
**Prioridad:** 🟢 P3  
**Estado:** `[ ]` Pendiente  
**Estimación:** 3h

**Descripción:** Gestión de redirecciones 301/302.

**Acciones:**
- [ ] Tabla `redirects` en D1
- [ ] UI CRUD simple
- [ ] Regex support opcional
- [ ] Import desde CSV
- [ ] Middleware de redirección

---

### 3. [API] Schema.org Markup
**Prioridad:** 🟢 P3  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Datos estructurados automáticos.

**Acciones:**
- [x] Organization schema
- [x] Article schema para posts
- [x] Product schema para products
- [x] Event schema para events
- [x] Breadcrumb schema
- [x] FAQ schema
- [x] Integrado en GET /api/seo/meta/:type/:slug

---

### 4. [UI] Site Health Dashboard
**Prioridad:** 🟢 P3  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Dashboard de salud del sitio.

**Acciones:**
- [x] API /api/health/* (check, seo, performance, security, overview)
- [x] Dashboard UI en /tools/health
- [x] SEO health checks (URL, OG image, excerpts, images)
- [x] Performance metrics (DB response time)
- [x] Security checks (SSL, weak passwords)
- [x] Recommendations system

---

### 5. [UI] Mobile Responsive Admin
**Prioridad:** 🟢 P3  
**Estado:** `[x]` Completado  
**Estimación:** 6h

**Descripción:** Mejorar responsivo del panel admin.

**Acciones:**
- [x] Mobile breakpoints CSS (mobile.css)
- [x] Touch-friendly buttons (min 44px)
- [x] Table horizontal scroll
- [x] Full-width modals on mobile
- [x] Responsive grids and forms
- [x] Landscape orientation support

---

### 6. [API] Recurring Events (iCal)
**Prioridad:** 🟢 P3  
**Estado:** `[ ]` Pendiente  
**Estimación:** 4h

**Descripción:** Soporte para eventos recurrentes.

**Acciones:**
- [ ] RRULE parsing (ical.js)
- [ ] Generate occurrences
- [ ] Exception dates
- [ ] iCal export

---

### 7. [API] Product Attributes
**Prioridad:** 🟢 P3  
**Estado:** `[ ]` Pendiente  
**Estimación:** 3h

**Descripción:** Atributos dinámicos para productos.

**Acciones:**
- [ ] Tabla `product_attributes`
- [ ] Tipos: text, number, select, color
- [ ] Filtrado por atributos
- [ ] UI de configuración

---

## ✅ Criterios de Aceptación

1. Super admin puede ver todos los tenants
2. Redirects funcionan sin errores
3. Schema.org valida en Google Rich Results Test
4. Site Health muestra score
5. Admin usable en móvil
6. Eventos recurrentes se generan correctamente
7. Productos filtran por atributos

---

## 📝 Notas Post-Sprint

> Una vez completado Sprint 6, el proyecto está listo para:
> - Tag v1.0.0
> - Deploy a producción
> - Documentación final
> - Security audit externo

---

*Sprint creado: 2025-12-08*
