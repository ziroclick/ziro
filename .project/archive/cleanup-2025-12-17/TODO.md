# ZIRO CMS - TODO List

> Funcionalidades pendientes y mejoras necesarias (auditoría 2025-12-08)

---

## 🔴 Incidencias críticas (nuevas de la auditoría)
- [ ] **Secretos expuestos en repo** – Elimina `.env`, agrega `.env.example`, rota Account/D1/KV/JWT. (`/.env`)
- [ ] **CORS demasiado permisivo** – Reemplazar `origin?.includes('.ziro.')` por allowlist explícita de dominios y tenants. (`packages/api/src/index.ts`)
- [ ] **Rate limiting inefectivo** – Persistir contador en KV en cada request y añadir identidad (IP+tenant+usuario). (`packages/api/src/middleware/rate-limit.ts`)
- [ ] **Resolución de tenant costosa y sin validación de origen** – Evitar lookups para rutas públicas y validar headers confiables de Cloudflare. (`packages/api/src/middleware/tenant.ts`)
- [ ] **Reposición de artefactos en git** – Remover `node_modules/`, `.turbo/`, `package-lock.json` versionados y reforzar `.gitignore`/CI.
- [ ] **Rutas duplicadas de onboarding** – Consolidar en un único router para evitar solapamientos. (`packages/api/src/index.ts`)

---

## 🔴 Prioridad Alta (Funcionalidad Core)

### Backend
- [ ] **Post Revisions** – Historial de cambios (no encontrado en API).
- [ ] **Post Scheduling** – Publicación programada con Queues (no implementado).
- [ ] **Media R2 Real** – Integración completa con R2 (actualmente declarativa, sin código real de upload/serve).
- [ ] **Media Thumbnails** – Resize/optimización con Cloudflare Images (sin pipeline).
- [ ] **Pages Hierarchy** – Lógica parent/child (no se observa en rutas/pages).
- [ ] **File Type Validation** – Validar tipos de archivo en upload (no presente en `media`).
- [ ] **Email Notifications** – Notificaciones (comments, etc.) no implementadas.

### Admin UI
- [ ] **Dashboard Stats Reales** – Conectar a API (UI mockeada).
- [ ] **Profile Edit** – Edición de perfil (no encontrada).
- [ ] **Password Change** – Cambio de contraseña desde admin (no encontrada).
- [ ] **Reply Inline Comments** – Responder inline (no implementado).
- [ ] **Drag & Drop Page Reorder** – Ordenar páginas (sin D&D).
- [ ] **Media Details Modal** – Modal mejorado (falta).
- [ ] **Breadcrumbs** – Navegación con migas (falta).
- [ ] **Activity Log** – Log de actividad (no implementado).

### Frontend Público
- [ ] **404 Page** – Página de error personalizada (no localizada).
- [ ] **Search Results** – Página de búsqueda funcional (no implementada).
- [ ] **Contact Form** – Envío real de emails (no implementado).
- [ ] **Sitemap dinámico** – Generado desde API (redirige a endpoints estáticos).
- [ ] **RSS Feed público** – Feed desde API (no implementado).

---

## 🟠 Prioridad Media (Mejoras)

### Tools (Admin)
- [ ] **SEO Settings Funcional** – UI existe, backend devuelve valores fijos. Conectar a persistencia multi-tenant.
- [ ] **Forms Builder** – Constructor de formularios (0%).
- [ ] **Import Tool Funcional** – WordPress importer incompleto (AKIRA 30%).
- [ ] **Export Tool** – Exportar contenido (sin desarrollo).
- [ ] **Analytics Dashboard** – Datos reales; hoy alias redirige a dashboard estático.

### i18n
- [ ] **Languages Manager** – Gestión de idiomas (UI mockeada).
- [ ] **Translation Editor** – Editor de traducciones.
- [ ] **String Translations** – Traducciones de strings del sistema.
- [ ] **AI Translation** – Automatización con AI (no conectada end-to-end).

### Events & Products
- [ ] **Recurring Events** – Eventos recurrentes (iCal).
- [ ] **Product Attributes** – Atributos de producto (schema existe, falta API/UI).

---

## 🟡 Prioridad Baja (Nice to Have)
- [ ] **Super Admin Role** – Gestión multi-tenant central.
- [ ] **Redirects Manager** – Gestión de redirecciones.
- [ ] **Schema.org** – Datos estructurados.
- [ ] **Site Health** – Dashboard de salud del sitio.
- [ ] **Mobile Responsive Admin** – Mejorar responsivo del admin.

---

## ✅ Completado Recientemente
- [x] Homepage modularizada (8 componentes)
- [x] Interactive Demo con typing animation
- [x] CSS extraído a `home.css`
- [x] Footer alignment fix
- [x] E2E tests `auth.setup.ts` fix
- [x] `turbo.json` fix para v1.x

---

## 📊 Resumen

| Categoría | Pendientes |
|-----------|------------|
| Incidencias críticas | 6 |
| Backend Core | 7 |
| Admin UI | 8 |
| Frontend Público | 5 |
| Tools | 5 |
| i18n | 4 |
| Enterprise (Events & Products) | 2 |
| Nice to Have | 5 |
| **TOTAL** | **42** |

---

*Última actualización: 2025-12-08*
