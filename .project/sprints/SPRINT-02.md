# 🟠 Sprint 2: Backend Core

> **Estado:** ✅ Completado  
> **Dependencia:** Sprint 1 completado  
> **Inicio:** 2025-12-08  
> **Target:** 2025-12-14  
> **Progreso:** 7/7 (100%)

## 🎯 Objetivo

Completar las funcionalidades core del backend que están declaradas pero no implementadas.

---

## 📋 Tareas

### 1. [API] Post Revisions - Historial de cambios
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Implementar sistema de versiones para posts/pages.

**Acciones:**
- [x] Crear tabla `post_revisions` en D1
- [x] Añadir trigger en save para guardar versión
- [x] API endpoint `GET /api/posts/:id/revisions`
- [x] API endpoint `POST /api/posts/:id/revert/:revision_id`
- [x] Límite configurable de revisiones (default: 10)

---

### 2. [API] Post Scheduling - Publicación programada
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 6h

**Descripción:** Usar Cloudflare Queues para publicar posts programados.

**Acciones:**
- [x] Añadir campo `scheduled_at` a posts
- [x] Crear Queue worker para publicación (Implemented Cron Trigger as decided)
- [x] API para programar: `POST /api/posts/:id/schedule`
- [x] UI indicator de post programado (API support)
- [x] Cancelar programación: `DELETE /api/posts/:id/schedule`

---

### 3. [API] Media R2 Real - Upload/Serve### 3. [API] Media R2 Real
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Implementar subida y servido de archivos reales en R2.

**Acciones:**
- [x] Configurar bucket R2 en `wrangler.toml` (and binding)
- [x] API endpoint `POST /api/media/upload` (multipart)
- [x] Signed URLs para acceso privado
- [x] Public URLs para assets estáticos
- [x] Cleanup de archivos huérfanos (db delete also deletes R2)

---

### 4. [API] Media Thumbnails - Resize/optimización
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 3h

**Descripción:** Pipeline de procesamiento de imágenes con Cloudflare Images.

**Acciones:**
- [x] Integrar Cloudflare Image Resizing (via URL transforms)
- [x] Generar thumbnails en request (150x150, 300x300, 600x600)
- [x] WebP conversion automática (via CF Image Resizing)
- [x] Helper function getThumbnailUrl

---

### 5. [API] Pages Hierarchy - Parent/Child
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 3h

**Descripción:** Lógica de páginas jerárquicas (menú anidado).

**Acciones:**
- [x] Añadir `parent_id` a pages (CreatePageInput.parentId)
- [x] Query recursivo para árbol (buildPageTree function)
- [x] Reorder con drag & drop (API PUT /reorder)
- [x] Breadcrumbs automáticos (Breadcrumbs.svelte)

---

### 6. [API] File Type Validation
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 2h

**Descripción:** Validación de tipos de archivo en upload.

**Acciones:**
- [x] Allowlist de MIME types
- [x] Verificar magic bytes (no solo extension)
- [x] Límite de tamaño configurable por tenant
- [x] Error messages claros

---

### 7. [API] Email Notifications
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Sistema de notificaciones por email (comentarios, etc).

**Acciones:**
- [x] Integrar Brevo (EmailService)
- [x] Templates: welcome, password_reset, contact_form
- [x] Queue para envío async
- [x] Opt-out por usuario (settings)

---

## ✅ Criterios de Aceptación

1. Posts pueden revertirse a versión anterior
2. Post programado se publica automáticamente a la hora indicada
3. Upload de imagen devuelve URL de R2 funcional
4. Thumbnails se generan correctamente
5. Validación rechaza archivos maliciosos
6. Email de notificación llega al destinatario

---

*Sprint creado: 2025-12-08*
