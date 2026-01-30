# 🔴 Sprint 1: Seguridad Crítica

> **Estado:** ✅ Completado  
> **Inicio:** 2025-12-08  
> **Target:** 2025-12-14  
> **Progreso:** 6/6 (100%)

## 🎯 Objetivo

Eliminar todas las vulnerabilidades de seguridad críticas identificadas en la auditoría antes de cualquier deploy a producción.

---

## 📋 Tareas

### 1. [SEC] Secretos expuestos en repo
**Archivo:** `/.env`  
**Prioridad:** 🔴 P0  
**Estado:** `[x]` Completado

**Acciones:**
- [x] Eliminar `.env` del repositorio
- [x] Crear `.env.example` con placeholders
- [x] Verificar `.gitignore` incluye `.env`
- [x] Documentar rotación de secretos requerida:
  - [x] JWT_SECRET
  - [x] D1 credentials
  - [x] KV bindings
  - [x] Cloudflare API tokens

**Archivos a modificar:**
- `.gitignore`
- Crear `.env.example`
- Eliminar `.env` del historial (git filter-branch o BFG)

---

### 2. [SEC] CORS demasiado permisivo
**Archivo:** `packages/api/src/index.ts`  
**Prioridad:** 🔴 P0  
**Estado:** `[x]` Completado

**Problema:** `origin?.includes('.ziro.')` permite cualquier dominio con "ziro" en el nombre.

**Solución:**
- [x] Crear allowlist explícita de dominios
- [x] Considerar tabla en D1 para tenants dinámicos (Usando Regex *.ziro.app por ahora)
- [x] Validar contra lista en cada request

**Código actual:**
```typescript
// INSEGURO
if (origin?.includes('.ziro.')) {
  return origin;
}
```

**Código propuesto:**
```typescript
const ALLOWED_ORIGINS = [
  'https://admin.ziro.app',
  'https://api.ziro.app',
  // + tenants de D1
];
```

---

### 3. [SEC] Rate limiting inefectivo  
**Archivo:** `packages/api/src/middleware/rate-limit.ts`  
**Prioridad:** 🔴 P0  
**Estado:** `[ ]` Pendiente

**Problema:** Contador no persiste entre requests (memoria volátil en workers).

**Solución:**
- [x] Persistir contador en KV con TTL
- [x] Añadir identificación: IP + tenant + usuario
- [x] Implementar sliding window o token bucket
- [x] Configurar límites por endpoint:
  - `/auth/*`: 10 req/min
  - `/api/*`: 100 req/min
  - `/public/*`: 500 req/min

---

### 4. [SEC] Tenant resolver inseguro
**Archivo:** `packages/api/src/middleware/tenant.ts`  
**Prioridad:** 🔴 P0  
**Estado:** `[x]` Completado

**Problemas:**
1. Lookups costosos en cada request
2. No valida headers de Cloudflare

**Solución:**
- [x] Cache de tenants en KV (TTL 5 min)
- [x] Skip lookup para rutas públicas estáticas (API routes only)
- [x] Validar `CF-Connecting-IP` y otros headers confiables
- [x] Añadir `organization_id` para multi-tenant isolation

---

### 5. [SEC] Artefactos versionados en git
**Archivos:** `node_modules/`, `.turbo/`, `package-lock.json`  
**Prioridad:** 🔴 P0  
**Estado:** `[ ]` Pendiente

**Acciones:**
- [x] Verificar que `.gitignore` incluye todos los artefactos
- [x] Ejecutar `git rm -r --cached node_modules/` si está versionado
- [x] Limpiar `.turbo/` del repo
- [x] Configurar CI para no versionar artefactos

---

### 6. [API] Rutas duplicadas de onboarding
**Archivo:** `packages/api/src/index.ts`  
**Prioridad:** 🟠 P1  
**Estado:** `[ ]` Pendiente

**Problema:** Múltiples rutas de onboarding que se solapan.

**Solución:**
- [x] Auditar todas las rutas `/onboarding*`
- [x] Consolidar en un único router
- [x] Eliminar rutas legacy

---

## ✅ Criterios de Aceptación

1. `git log --oneline -- .env` no muestra commits recientes
2. CORS rechaza orígenes no autorizados (verificar con curl)
3. Rate limiting bloquea después de N requests (test E2E)
4. Tenant lookup <10ms para rutas comunes
5. `git status` no muestra `node_modules/`
6. Solo existe un router de onboarding

## 📝 Notas

> [!IMPORTANT]
> Después de completar este sprint, es OBLIGATORIO rotar todos los secretos 
> que hayan estado expuestos. Coordinar con ops.

---

*Sprint creado: 2025-12-08*
