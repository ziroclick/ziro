# 🟡 Sprint 5: Tools & i18n

> **Estado:** 🔵 Activo  
> **Dependencia:** Sprints 3, 4 completados  
> **Target:** 2025-01-18  
> **Progreso:** 7/7 (100%)

## 🎯 Objetivo

Completar herramientas del admin y sistema de internacionalización.

---

## 📋 Tareas - Tools

### 1. [API] SEO Settings
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** API para configuración SEO.

**Acciones:**
- [x] API `GET/PUT /api/options/seo`
- [x] Campos: titleTemplate, description, keywords, robots.txt
- [x] updateSeoConfig() en OptionsRepository
- [x] Tipos actualizados en @ziro/types

---

### 2. [UI] Forms Builder
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 8h

**Descripción:** Constructor visual de formularios.

**Acciones:**
- [x] Drag & drop de campos
- [x] Tipos: text, email, textarea, select, checkbox, radio, file
- [x] Validación configurable
- [x] Submissions viewer
- [x] Export a CSV

---

### 3. [UI] SEO Settings Funcional  
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** UI conectada a SEO API.

**Acciones:**
- [x] SeoPanel component
- [x] GooglePreview component
- [x] AI auto-optimize integration
- [x] Integrated in post editor

---

> **Nota:** Import/Export Tools movidos a Sprint 6 (Nice to Have)

### 5. [API] Analytics Dashboard Real
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Dashboard con datos reales de analytics.

**Acciones:**
- [x] API propia (analytics_pageviews, analytics_events)
- [x] Métricas: pageviews, visitors, countries, devices
- [x] Gráficos de tendencia (chart endpoint)
- [x] Date range picker (24h, 7d, 30d, 90d)
- [x] Realtime analytics endpoint

---

## 📋 Tareas - i18n

### 6. [UI] Languages Manager
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 3h

**Descripción:** Gestión de idiomas del sitio.

**Acciones:**
- [x] Lista de idiomas activos
- [x] Añadir/remover idiomas (toggle)
- [x] Default language
- [x] Auto-translate queue

---

### 7. [UI] Translation Editor
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Editor de traducciones de contenido.

**Acciones:**
- [x] AI auto-translate
- [x] Manual override possible
- [x] Quality score tracking
- [x] Re-translate button

---

### 8. [API] String Translations
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 3h

**Descripción:** API de traducciones de strings del sistema.

**Acciones:**
- [x] API CRUD `/api/translations`
- [x] Import/export JSON
- [x] Búsqueda de strings
- [x] Missing translations endpoint

---

### 9. [API] AI Translation
**Prioridad:** 🟡 P2  
**Estado:** `[x]` Completado  
**Estimación:** 4h

**Descripción:** Traducción automática con Workers AI.

**Acciones:**
- [x] Integrar Workers AI M2M100
- [x] Queue processing
- [x] Auto-translate on enable
- [x] API endpoints

---

## ✅ Criterios de Aceptación

1. SEO settings persisten cambios
2. Forms builder crea formulario funcional
3. Import procesa WXR básico sin errores
4. Export genera ZIP descargable
5. Analytics muestra datos reales
6. i18n permite gestionar traducciones

---

*Sprint creado: 2025-12-08*
