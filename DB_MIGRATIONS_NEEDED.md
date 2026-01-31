# 📋 ZIRO 3.0 - DB Migrations Requeridas

**Fecha:** 2026-01-31  
**Status:** Bloqueado - Faltan tablas en producción

---

## 🔴 Tablas Faltantes

Las siguientes tablas no existen en la DB de producción (`ziro-db-prod`):

| Tabla | Necesaria para | Estado |
|-------|----------------|--------|
| `auth_sessions` | Magic Link auth | ❌ Falta |
| `users` | ✅ Existe | OK |
| `organizations` | ✅ Existe | OK |

---

## 📝 Migration SQL

```sql
-- Auth Sessions (para Magic Link)
CREATE TABLE IF NOT EXISTS auth_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_token ON auth_sessions(token);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id);
```

---

## 🚀 Commands para Ejecutar

### Opción 1: Wrangler (desde tu terminal)

```bash
cd /home/dev/Desktop/ziro/packages/api

# Deploy migrations
npx wrangler d1 execute ziro-db-prod --file=./database/migrations/000X_auth_sessions.sql --env production

# O interactivo
npx wrangler d1 execute ziro-db-prod --env production
```

### Opción 2: D1 Console

1. Ir a https://dash.cloudflare.com/workers/d1/ziro-db-prod
2. Abrir Query Editor
3. Ejecutar el SQL arriba

---

## 📦 Migrations Existentes

Ver migraciones existentes en:
```
packages/database/migrations/
```

---

## ✅ Verificación

Después de ejecutar la migration:

```bash
# Test Magic Link
curl -X POST https://api.ziro.click/api/auth/magic-link \
  -H "Content-Type: application/json" \
  -d '{"email":"test@ziro.click"}'

# Expected: { "success": true, "message": "Magic link sent" }
```

---

**Owner:** Dev  
**Priority:** Alta (bloquea auth)  
**ETA:** 5 minutos (si se ejecutan las queries)
