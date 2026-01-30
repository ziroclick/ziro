# E2E Test Matrix - ZIRO Admin

## Test Configuration
- **API**: https://ziro-api.miclusty.workers.dev/api
- **Admin**: http://localhost:5173 (local dev)
- **Credentials**: admin@ziro.local / admin123

## Legend
- ✅ Passed
- ❌ Failed
- 🔄 In Progress
- ⏳ Pending

---

## 1. Authentication

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 1.1 | Login válido | Ingresar credenciales correctas | Redirect a dashboard | ✅ |
| 1.2 | Login inválido | Credenciales incorrectas | Mostrar error | ⏳ |
| 1.3 | Logout | Click en logout | Redirect a login | ⏳ |
| 1.4 | Sesión persistente | Refrescar página autenticado | Mantener sesión | ⏳ |

## 2. Dashboard

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 2.1 | Mostrar estadísticas | Cargar dashboard | Ver posts, pages, media count | ✅ |
| 2.2 | Posts recientes | Cargar dashboard | Listar últimos posts | ✅ |
| 2.3 | Drafts del usuario | Cargar dashboard | Mostrar borradores | ✅ |

## 3. Posts

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 3.1 | Listar posts | Navegar a Posts | Ver lista de posts | 🔶 (parsing bug) |
| 3.2 | Crear post | Click "New Post", llenar form, guardar | Post creado | ✅ (API OK, redirect bug) |
| 3.3 | Editar título | Abrir post, cambiar título, guardar | Título actualizado | ⏳ |
| 3.4 | Editar contenido | Abrir post, cambiar contenido, guardar | Contenido actualizado | ⏳ |
| 3.5 | Cambiar status | Cambiar de draft a published | Status actualizado | ⏳ |
| 3.6 | Eliminar post | Click delete, confirmar | Post eliminado | ⏳ |
| 3.7 | Filtrar por status | Seleccionar "Published" | Solo ver published | ⏳ |
| 3.8 | Buscar post | Escribir en búsqueda | Filtrar resultados | ⏳ |
| 3.9 | Paginación | Navegar páginas | Cambiar página | ⏳ |

## 4. Pages

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 4.1 | Listar pages | Navegar a Pages | Ver lista de páginas | ⏳ |
| 4.2 | Crear page | Click "New Page", llenar form | Page creada | ⏳ |
| 4.3 | Editar page | Abrir page, modificar, guardar | Page actualizada | ⏳ |
| 4.4 | Eliminar page | Click delete, confirmar | Page eliminada | ⏳ |

## 5. Media

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 5.1 | Listar media | Navegar a Media | Ver grid de archivos | ⏳ |
| 5.2 | Filtrar por tipo | Seleccionar "Images" | Solo ver imágenes | ⏳ |
| 5.3 | Buscar media | Escribir en búsqueda | Filtrar resultados | ⏳ |
| 5.4 | Ver detalles | Click en archivo | Abrir modal detalles | ⏳ |

## 6. Comments

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 6.1 | Listar comments | Navegar a Comments | Ver lista | ⏳ |
| 6.2 | Filtrar por status | Seleccionar "Pending" | Solo pendientes | ⏳ |
| 6.3 | Aprobar comment | Click aprobar | Status cambia a approved | ⏳ |
| 6.4 | Marcar spam | Click spam | Status cambia a spam | ⏳ |
| 6.5 | Eliminar comment | Click eliminar | Comment eliminado | ⏳ |

## 7. Categories

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 7.1 | Listar categories | Navegar a Categories | Ver lista | ⏳ |
| 7.2 | Crear category | Click "Add", llenar form | Category creada | ⏳ |
| 7.3 | Editar category | Click edit, modificar | Category actualizada | ⏳ |
| 7.4 | Eliminar category | Click delete | Category eliminada | ⏳ |

## 8. Tags

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 8.1 | Listar tags | Navegar a Tags | Ver lista | ⏳ |
| 8.2 | Crear tag | Click "Add", llenar form | Tag creado | ⏳ |
| 8.3 | Eliminar tag | Click delete | Tag eliminado | ⏳ |

## 9. Users

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 9.1 | Listar users | Navegar a Users | Ver lista | ⏳ |
| 9.2 | Filtrar por rol | Seleccionar "Admin" | Solo admins | ⏳ |
| 9.3 | Ver detalles | Click en usuario | Ver información | ⏳ |

## 10. Settings

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 10.1 | Ver settings | Navegar a Settings | Ver configuración | ⏳ |
| 10.2 | Cambiar título | Modificar site title, guardar | Título actualizado | ⏳ |
| 10.3 | Cambiar descripción | Modificar description, guardar | Descripción actualizada | ⏳ |

## 11. Navigation

| # | Test Case | Steps | Expected | Status |
|---|-----------|-------|----------|--------|
| 11.1 | Sidebar toggle | Click hamburger | Sidebar colapsa/expande | ⏳ |
| 11.2 | Navegación a cada sección | Click cada item del menu | Navegar correctamente | ⏳ |
| 11.3 | Breadcrumbs | Navegar en profundidad | Mostrar ruta | ⏳ |

---

## Summary

| Category | Total | Passed | Failed | Pending |
|----------|-------|--------|--------|---------|
| Authentication | 4 | 0 | 0 | 4 |
| Dashboard | 3 | 0 | 0 | 3 |
| Posts | 9 | 0 | 0 | 9 |
| Pages | 4 | 0 | 0 | 4 |
| Media | 4 | 0 | 0 | 4 |
| Comments | 5 | 0 | 0 | 5 |
| Categories | 4 | 0 | 0 | 4 |
| Tags | 3 | 0 | 0 | 3 |
| Users | 3 | 0 | 0 | 3 |
| Settings | 3 | 0 | 0 | 3 |
| Navigation | 3 | 0 | 0 | 3 |
| **TOTAL** | **45** | **0** | **0** | **45** |
