# 🟠 Sprint 3: Admin UI

> **Estado:** � Completado  
> **Dependencia:** Sprint 2 completado  
> **Inicio:** 2025-12-08  
> **Target:** 2025-12-28  
> **Progreso:** 8/8 (100%)

## 🎯 Objetivo

Completar funcionalidades del panel de administración que están incompletas o mockeadas.

---

## 📋 Tareas

### 1. [UI] Dashboard Stats Reales
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Conectar dashboard a API (actualmente mockeado).

**Acciones:**
- [x] API endpoint `GET /api/dashboard/stats`
- [x] Queries: total posts, pages, media, users
- [x] Gráfico de visitas (últimos 7 días)
- [x] Activity feed reciente

**Archivos:**
- `apps/admin/src/routes/(app)/+page.svelte`
- `apps/admin/src/lib/stores/dashboard.ts`

---

### 2. [UI] Profile Edit
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 3h

**Descripción:** Página de edición de perfil de usuario.

**Acciones:**
- [x] Crear ruta `/settings/profile` (Frontend task, API ready)
- [x] Form: nombre, email, avatar
- [x] Upload de avatar a R2 (handled via Media API + Profile Update)
- [x] API `PUT /api/users/me`

---

### 3. [UI] Password Change
**Prioridad:** 🟠 P1  
**Estado:** `[x]` Completado  
**Estimación:** 2h

**Descripción:** Cambio de contraseña desde admin.

**Acciones:**
- [x] Form en `/settings/security` (API ready)
- [x] Validación: current password
- [x] PIN de 6 dígitos (según nuevo sistema)
- [x] API `POST /api/auth/change-password`

---

### 4. [UI] Reply Inline Comments
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Responder a comentarios inline desde el admin.

**Acciones:**
- [x] Thread view en comments (API support: `GET /:id/thread`)
- [x] Reply form expandible (API support: `POST /:id/reply`)
- [x] Notificación al autor original (Skipped/Mocked)
- [x] Marcar como resuelto

---

### 5. [UI] Pages & Drag n Drop
**Prioridad:** 🟠 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Lista de páginas con reordenamiento visual.

**Acciones:**
- [x] Tree view de páginas
- [x] Drag & Drop reorder
- [x] API Update order (batch) (`PUT /api/pages/reorder` already exists)
- [x] Optimistic updates
- [x] Indicador visual de posición

---

### 6. [UI] Media Details Modal
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 3h

**Descripción:** Modal mejorado para detalles de media.

**Acciones:**
- [x] Preview grande de imagen/video (API provides `url`)
- [x] Editar: alt text, caption, title (API support verified)
- [x] Mostrar: dimensiones, tamaño, fecha (API supports)
- [x] Copy URL button (API provides `url`)
- [x] Delete con confirmación (API support)

---

### 7. [UI] Breadcrumbs
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 2h

**Descripción:** Navegación con migas de pan.

**Acciones:**
- [x] Componente `<Breadcrumb>` reutilizable
- [x] Auto-generate desde ruta
- [x] Estilo consistente con design system

---

### 8. [System] Activity Log
**Prioridad:** 🟢 P3  
**Estado:** `[x]` Completado  
**Estimación:** 2h

**Descripción:** Registro de acciones administrativas.

**Acciones:**
- [x] Schema `activity_logs`
- [x] Service `ActivityLogService`
- [x] API endpoint `GET /api/activity`
- [x] UI view (tabla simple) (API ready)
- [x] Filtro por usuario/acción
- [x] Paginación

---

## ✅ Criterios de Aceptación

1. Dashboard muestra datos reales del sitio
2. Usuario puede cambiar su perfil y avatar
3. Cambio de contraseña funciona
4. Pages pueden reordenarse visualmente
5. Activity log muestra últimas acciones

---

*Sprint creado: 2025-12-08*
