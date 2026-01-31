# 🚀 Deploy Instructions - ZIRO 3.0 Merge

**Fecha:** 2026-01-31  
**Status:** Listo para deploy

---

## 📋 Cambios Pendientes de Deploy

| Archivo | Cambio |
|---------|--------|
| `packages/api/src/routes/auth.ts` | Sistema Magic Link simplificado |
| `packages/api/src/routes/features.ts` | API de feature flags |
| `packages/api/src/lib/features/index.ts` | Sistema de feature flags |
| `packages/database/src/repositories/auth.ts` | AuthRepository |
| `packages/api/src/middleware/auth.ts` | +signJWT, +verifyJWT |

---

## 🔑 Permisos de Token Requeridos

El token actual necesita estos permisos adicionales para deployar:

```
✅ Account > Workers Scripts:Edit
✅ Account > Workers Routes:Edit
✅ User > User Details:Read
✅ User > Memberships:Read
```

**Si el deploy falla, actualizar el token en:**
https://dash.cloudflare.com/profile/api-tokens

---

## 📦 Deploy Commands

### Opción 1: Deploy desde tu terminal

```bash
cd /home/dev/Desktop/ziro

# 1. Install wrangler v4 (recomendado)
npm install wrangler@latest

# 2. Login (si no estás logueado)
npx wrangler login

# 3. Deploy
npx wrangler deploy

# 4. Verificar
curl https://api.ziro.click/health
curl https://api.ziro.click/api/features
```

### Opción 2: Usar token actual (si agregas permisos)

```bash
cd /home/dev/Desktop/ziro/packages/api

# Setear token
export CLOUDFLARE_API_TOKEN="tu-token-con-permisos"
export CLOUDFLARE_ACCOUNT_ID="27dc3768237a4c1f4dd30415cfdae060"

# Deploy
npx wrangler deploy
```

---

## ✅ Verificaciones Post-Deploy

```bash
# 1. Health check
curl https://api.ziro.click/health
# Expected: { "status": "ok", ... }

# 2. Feature flags
curl https://api.ziro.click/api/features
# Expected: JSON con todos los features

# 3. Auth endpoints
curl -X POST https://api.ziro.click/api/auth/magic-link \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
# Expected: { "success": true, "message": "Magic link sent" }
```

---

## 🔄 Si Hay Problemas

### Error: "Authentication error"
→ El token no tiene permisos suficientes. Actualizar en Cloudflare Dashboard.

### Error: "Module not found"
→ Ejecutar `pnpm install` primero.

### Error: "KV not found"
→ Verificar que el namespace FEATURES_KV exista en wrangler.toml.

---

## 📊 Estado del Merge

```
Week 1: ██████████░░░░░░░░░░░░░░░░░░░░░░  60% (3/5 días) + deploy pendiente
Overall: ████████░░░░░░░░░░░░░░░░░░░░░░░░  30% + deploy
```

---

**¿Necesitas ayuda con el deploy?** 🐺
