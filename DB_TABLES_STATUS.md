# 📋 ZIRO 3.0 - DB Tables Status

**Fecha:** 2026-01-31  
**Status:** Production deployment activo

---

## ✅ Tablas Existentes (funcionando)

| Tabla | Endpoint | Status |
|-------|----------|--------|
| `users` | `/api/users` | ✅ OK |
| `posts` | `/api/posts`, `/api/content` | ✅ OK |
| `products` | `/api/products` | ✅ OK (vacío) |
| `organizations` | `/api/tenant` | ✅ OK |

---

## ❌ Tablas Faltantes (bloquean features)

| Tabla | Feature | Endpoint | Acción |
|-------|---------|----------|--------|
| `auth_sessions` | Magic Link Auth | `/api/auth/*` | ⚠️ Pending migration |
| `catalog_items` | Catalog | `/api/catalog/*` | ❌ No existe |
| `forms` | Forms Widget | `/api/forms` | ❌ No existe |
| `form_submissions` | Form Submissions | `/api/forms/*` | ❌ No existe |

---

## 📝 Migration SQL Needed

```sql
-- Catalog Items
CREATE TABLE IF NOT EXISTS catalog_items (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('service', 'product')),
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  price REAL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'published',
  metadata TEXT DEFAULT '{}',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(organization_id, slug)
);

-- Forms
CREATE TABLE IF NOT EXISTS forms (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  fields TEXT NOT NULL,
  settings TEXT DEFAULT '{}',
  status TEXT DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(organization_id, slug)
);

CREATE TABLE IF NOT EXISTS form_submissions (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  data TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_forms_org ON forms(organization_id);
CREATE INDEX IF NOT EXISTS idx_submissions_form ON form_submissions(form_id);
```

---

## 🎯 Plan de Acción

1. **Auth:** Ejecutar migration de `auth_sessions` (prioridad alta)
2. **Catalog:** Crear tabla `catalog_items` + seed de productos
3. **Forms:** Crear tabla `forms` + `form_submissions`

---

**Owner:** ZIRO (requiere permisos de D1 para ejecutar)  
**Priority:** Alta (bloquea features de negocio)
