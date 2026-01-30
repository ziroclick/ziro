# 🚨 ZIRO CMS - TODO LIST DE FIXES CRÍTICOS

## 📊 Resumen de Impacto
- **🔴 Críticos**: 6 fixes (Data leaks, Schema, Security)
- **🟠 Altos**: 3 fixes (Validation, Monitoring)
- **🟡 Medios**: 2 fixes (Performance, Documentation)

**Tiempo Total Estimado**: ~8-12 horas de trabajo

---

## 🏗️ FASE 1: CONSOLIDACIÓN DE SCHEMA (Base para todo)

### ✅ 1. Migrar site_id → organization_id en todas las tablas
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 30 min | **Dependencias**: Ninguna

**Archivos afectados**:
- `packages/database/migrations/` (crear nueva migración)
- `packages/api/src/routes/calendar.ts`
- `packages/api/src/routes/newsletter.ts` 
- `packages/api/src/routes/bio-links.ts`
- `packages/api/src/routes/analytics.ts`
- `packages/api/src/routes/forms.ts`

**Comandos**:
```sql
-- Nueva migración: 0009_fix_tenant_isolation.sql
UPDATE scheduled_posts SET organization_id = site_id WHERE organization_id IS NULL;
UPDATE newsletter_subscribers SET organization_id = site_id WHERE organization_id IS NULL;
UPDATE bio_links SET organization_id = site_id WHERE organization_id IS NULL;
-- ... etc para todas las tablas con site_id
```

**Verificación**:
```bash
pnpm exec wrangler d1 execute ziro-db-dev --local --command="
SELECT COUNT(*) as orphaned FROM scheduled_posts WHERE organization_id IS NULL"
```

---

## 🔒 FASE 2: REMOVER BYPASS DE TENANT (Seguridad de datos)

### ✅ 2. Fix queries condicionales en ContentService
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 15 min | **Dependencias**: [#1]

**Archivo**: `packages/api/src/services/content.ts`

**Problema**: Líneas 128, 129, 143, 144
```typescript
// ❌ ACTUAL - Vulnerable
const query = this.tenantId
  ? 'SELECT * FROM posts WHERE id = ? AND organization_id = ?'
  : 'SELECT * FROM posts WHERE id = ?';  // BYPASS!
```

**Fix**:
```typescript
// ✅ NUEVO - Siempre valida tenant
if (!this.tenantId) {
  throw new Error('Tenant context required');
}
const query = 'SELECT * FROM posts WHERE id = ? AND organization_id = ?';
```

### ✅ 3. Fix middleware tenant.ts
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 10 min | **Dependencias**: [#2]

**Archivo**: `packages/api/src/middleware/tenant.ts`

**Problema**: Línea 183 - retorna '1=1' si no hay tenant
```typescript
// ❌ ACTUAL
whereClause: tenantId ? 'organization_id = ?' : '1=1'
```

**Fix**:
```typescript
// ✅ NUEVO
if (!tenantId) {
  throw new Error('Tenant context required');
}
whereClause: 'organization_id = ?'
```

### ✅ 4. Actualizar todos los routes que usan site_id
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 45 min | **Dependencias**: [#1, #3]

**Archivos**:
- `packages/api/src/routes/calendar.ts` (6 queries)
- `packages/api/src/routes/newsletter.ts` (12 queries)
- `packages/api/src/routes/bio-links.ts` (8 queries)
- `packages/api/src/routes/analytics.ts` (20+ queries)
- `packages/api/src/routes/forms.ts` (4 queries)

**Patrón de fix**:
```typescript
// ❌ ANTES
let query = 'SELECT * FROM scheduled_posts WHERE site_id = ?';

// ✅ DESPUÉS
if (!c.get('tenantId')) throw new Error('Tenant required');
let query = 'SELECT * FROM scheduled_posts WHERE organization_id = ?';
```

---

## 🛡️ FASE 3: SECURITY HARDENING

### ✅ 5. Mover JWT_SECRET a Wrangler secrets
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 5 min | **Dependencias**: Ninguna

**Comandos**:
```bash
# Production
npx wrangler secret put JWT_SECRET --env production

# Development - cambiar placeholder
sed -i 's/JWT_SECRET = ".*/JWT_SECRET = "dev-secret-change-me"/' packages/api/wrangler.toml
```

### ✅ 6. Implementar rate limiting en auth endpoints
**Prioridad**: 🟠 ALTO | **Tiempo**: 20 min | **Dependencias**: Ninguna

**Archivo**: `packages/api/src/routes/auth.ts`

**Fix**:
```typescript
import { rateLimit } from 'hono/rate-limit';

app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5, // max 5 intentos
  message: { error: 'Too many attempts' }
}));
```

### ✅ 7. Update admin password hash
**Prioridad**: 🟠 ALTO | **Tiempo**: 10 min | **Dependencias**: Ninguna

**Comandos**:
```sql
-- Generar nuevo hash seguro
UPDATE users SET password_hash = '$2a$10$NEW_SECURE_HASH_HERE' 
WHERE id = 'usr_admin_001';
```

---

## 🔍 FASE 4: VALIDACIÓN Y TESTING

### ✅ 8. Agregar health checks
**Prioridad**: 🟡 MEDIO | **Tiempo**: 15 min | **Dependencias**: [#4]

**Archivo**: `packages/api/src/index.ts`

**Fix**:
```typescript
app.get('/api/health', (c) => c.json({
  status: 'ok',
  timestamp: new Date().toISOString(),
  tenant: c.get('tenantId') ? 'resolved' : 'missing'
}));
```

### ✅ 9. Tests de tenant isolation
**Prioridad**: 🟠 ALTO | **Tiempo**: 30 min | **Dependencias**: [#4]

**Crear**: `tests/tenant-isolation.test.ts`

**Tests**:
- Tenant A no puede ver datos de Tenant B
- Sin tenant context retorna 401
- Invalid tenant ID retorna 404

### ✅ 10. Verificación final de seguridad
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 15 min | **Dependencias**: Todos

**Comandos de verificación**:
```bash
# 1. Verificar que no hay datos orphaned
pnpm exec wrangler d1 execute ziro-db-prod --remote --command="
SELECT COUNT(*) as orphaned FROM users WHERE role = 'admin' AND organization_id IS NULL"

# 2. Verificar JWT_SECRET no esté hardcoded
grep -r "JWT_SECRET" packages/api/wrangler.toml | grep -v "dev-secret"

# 3. Testear rate limiting
for i in {1..10}; do 
  curl -X POST http://localhost:8787/api/auth/login \
    -d '{"email":"test@test.com","password":"wrong"}' \
    -H "Content-Type: application/json"; 
done

# 4. Testear tenant bypass
curl -H "X-Tenant-ID: invalid" http://localhost:8787/api/calendar
# Debe retornar 404, no datos
```

---

## 📈 FASE 5: MONITORING Y BACKUPS

### ✅ 11. Configurar backups automáticos de D1
**Prioridad**: 🟡 MEDIO | **Tiempo**: 20 min | **Dependencias**: Ninguna

**Agregar a package.json**:
```json
{
  "scripts": {
    "backup:d1": "wrangler d1 export ziro-db-prod --remote --output=backup-$(date +%Y%m%d).sql",
    "backup:schedule": "echo '0 2 * * * cd /path/to/ziro && pnpm backup:d1' | crontab -"
  }
}
```

### ✅ 12. Agregar logging estructurado
**Prioridad**: 🟡 MEDIO | **Tiempo**: 25 min | **Dependencias**: [#8]

**Crear**: `packages/api/src/utils/logger.ts`

**Implementar**: Logs para auth, tenant resolution, errors críticos

---

## 🧪 FASE 6: TESTING COMPLETO

### ✅ 13. Ejecutar suite completa de tests
**Prioridad**: 🔴 CRÍTICO | **Tiempo**: 30 min | **Dependencias**: [#12]

**Comandos**:
```bash
# Tests unitarios
pnpm test

# Tests E2E
pnpm test:e2e

# Tests de tenant isolation (nuevos)
pnpm test:tenant

# Verificar API endpoints
curl http://localhost:8787/api/health
curl -H "Authorization: Bearer $TOKEN" http://localhost:8787/api/posts
```

---

## ✅ CHECKLIST DE VALIDACIÓN FINAL

### Antes de Production Deploy:
- [ ] **Schema consolidado**: No hay columnas site_id sin migrar
- [ ] **Tenant isolation**: Todos los queries requieren organization_id
- [ ] **Middleware robusto**: Sin bypass '1=1'
- [ ] **JWT_SECRET**: En secrets, no en código
- [ ] **Rate limiting**: Activado en auth endpoints
- [ ] **Password admin**: Hash seguro, no 'admin123'
- [ ] **Health checks**: Responden correctamente
- [ ] **Tests tenant**: Pasan 100%
- [ ] **Backups**: Configurados y testeados
- [ ] **Monitoring**: Logs básicos funcionando

---

## 🚀 COMANDOS DE EJECUCIÓN

```bash
# 1. Aplicar fixes en orden
echo "🏗️ FASE 1: Schema..."
pnpm exec wrangler d1 migrations apply ziro-db-dev --local

echo "🔒 FASE 2: Tenant fixes..."
# Editar archivos manualmente

echo "🛡️ FASE 3: Security..."
npx wrangler secret put JWT_SECRET --env production

echo "🔍 FASE 4: Testing..."
pnpm test:tenant
pnpm test:e2e

echo "📈 FASE 5: Monitoring..."
pnpm backup:d1

echo "🧪 FASE 6: Validación final..."
pnpm run verify:production
```

---

## ⏰ Timeline Sugerido

| Día | Tasks | Tiempo |
|-----|-------|--------|
| **HOY** | Fases 1-3 (Schema, Tenant, Security) | 3-4 horas |
| **MAÑANA** | Fases 4-5 (Validation, Monitoring) | 2-3 horas |
| **ESTA SEMANA** | Fase 6 (Testing completo) | 2 horas |

**Total**: ~8 horas de trabajo concentrado

---

## 🎯 OBJETIVO FINAL

**Estado deseado**: Sistema multi-tenant 100% aislado, con seguridad robusta, listo para producción con clientes reales.

**Success criteria**: 
- ✅ Cero data leaks entre tenants
- ✅ Seguridad enterprise-ready  
- ✅ Monitoring y backups activos
- ✅ Tests automatizados pasando

---

## 📝 Notas de Implementación

1. **Backups**: Hacer backup ANTES de aplicar cualquier migration
2. **Testing**: Validar cada fase antes de continuar
3. **Rollback**: Tener comandos de rollback listos
4. **Documentación**: Actualizar docs después de cada fix

---

**Última actualización**: 2025-12-07  
**Estado**: 🔄 Ready para ejecutar
