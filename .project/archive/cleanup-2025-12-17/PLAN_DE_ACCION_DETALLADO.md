# 🚨 PLAN DE ACCIÓN DETALLADO - ZIRO CMS

> **Fecha**: 2025-12-07  
> **Prioridad**: CRÍTICA - Seguridad y Estabilidad del Proyecto  
> **Tiempo Estimado Total**: 3-5 días de trabajo enfocado

---

## 📋 **ÍNDICE DE ACCIONES**

### 🚨 **FASE 1: EMERGENCIA DE SEGURIDAD (HOY - 2-4 horas)**
### 🔥 **FASE 2: DEUDA TÉCNICA CRÍTICA (ESTA SEMANA - 1-2 días)**  
### ⚡ **FASE 3: FEATURES FALTANTES (PRÓXIMO MES - 1-2 semanas)**
### 🎯 **FASE 4: ESTABILIZACIÓN Y PRODUCCIÓN (CONTINUO)**

---

## 🚨 **FASE 1: EMERGENCIA DE SEGURIDAD (HOY)**

### **1.1 ROTACIÓN INMEDIATA DE SECRETS**
**Tiempo**: 30 minutos | **Prioridad**: CRÍTICA

#### **Acciones:**
```bash
# 1.1.1 Cloudflare Dashboard - Rotar IDs
- Ir a Cloudflare Dashboard → Accounts → Overview
- Copiar nuevo ACCOUNT_ID
- Actualizar en todos los archivos de configuración

# 1.1.2 D1 Database - Crear nueva base
wrangler d1 create ziro-db-secure
# Copiar nuevo DATABASE_ID

# 1.1.3 KV Namespace - Crear nuevo namespace
wrangler kv:namespace create ZIRO_KV_SECURE
# Copiar nuevo KV_NAMESPACE_ID

# 1.1.4 Generar nuevo JWT_SECRET
openssl rand -base64 64
# Usar este nuevo secret
```

#### **Archivos a actualizar:**
- `.env` (temporal para desarrollo)
- `packages/api/wrangler.toml`
- `packages/api/.dev.vars`

#### **Comandos para producción:**
```bash
# Set secrets en producción
wrangler secret put JWT_SECRET --env production
wrangler secret put MELI_CLIENT_ID --env production
wrangler secret put MELI_CLIENT_SECRET --env production
wrangler secret put ENCRYPTION_KEY --env production
```

### **1.2 LIMPIEZA COMPLETA DE GIT HISTORY**
**Tiempo**: 1 hora | **Prioridad**: CRÍTICA

#### **Acciones:**
```bash
# 1.2.1 Remover .env de todo el historial
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env' \
  --prune-empty --tag-name-filter cat -- --all

# 1.2.2 Verificar que no hay más secrets
git grep "CLOUDFLARE_ACCOUNT_ID\|DATABASE_ID\|JWT_SECRET"
git grep "admin123\|dev-secret-key"

# 1.2.3 Forzar push (CUIDADO - afecta a colaboradores)
git push origin --force --all
git push origin --force --tags
```

#### **Verificación:**
```bash
# Asegurar que .gitignore incluye:
echo ".env" >> .gitignore
echo ".dev.vars" >> .gitignore
echo "*.local" >> .gitignore
```

### **1.3 REMOVER WORDPRESS COMPLETO**
**Tiempo**: 30 minutos | **Prioridad**: ALTA

#### **Acciones:**
```bash
# 1.3.1 Backup por si acaso
cp -r wordpress wordpress-backup

# 1.3.2 Remover completamente
rm -rf wordpress/

# 1.3.3 Actualizar documentación
# Editar README.md - remover referencias a WordPress
# Editar docs/TRANSLATOR.md - aclarar que AKIRA está separado
```

#### **Alternativa (si se necesita para importer):**
```bash
# Mover a repo separado
mkdir ../ziro-wordpress-importer
mv wordpress ../ziro-wordpress-importer/
# Crear nuevo repo dedicado
```

---

## 🔥 **FASE 2: DEUDA TÉCNICA CRÍTICA (ESTA SEMANA)**

### **2.1 FIX 182 ERRORES TYPESCRIPT**
**Tiempo**: 8-12 horas | **Prioridad**: ALTA

#### **Diagnóstico inicial:**
```bash
# 2.1.1 Ver errores actuales
cd packages/api
npx svelte-check --workspace src/routes

# 2.1.2 Categorizar errores por tipo
npx svelte-check --workspace src/routes | grep "error" | sort | uniq -c
```

#### **Estrategia de fix por categoría:**

**A) Errores de tipos implícitos `any`:**
```typescript
// ANTES (error):
const data = await response.json();

// DESPUÉS (fix):
interface ApiResponse {
  success: boolean;
  data: unknown;
}
const data: ApiResponse = await response.json();
```

**B) Missing imports:**
```typescript
// ANTES:
export async function POST(c: Context) {
  // Context no importado
}

// DESPUÉS:
import { Context } from 'hono';
export async function POST(c: Context) {
  // Context disponible
}
```

**C) Props no tipadas en Svelte:**
```svelte
<!-- ANTES -->
<script>
  export let data;
</script>

<!-- DESPUÉS -->
<script lang="ts">
  export let data: {
    id: string;
    title: string;
    content: string;
  };
</script>
```

#### **Plan de ataque:**
```bash
# 2.1.3 Fix por directorio en orden:
1. packages/api/src/routes/auth.ts
2. packages/api/src/routes/posts.ts
3. packages/api/src/routes/users.ts
4. apps/admin/src/routes/posts/
5. apps/admin/src/routes/settings/
6. Resto de archivos
```

### **2.2 LIMPIEZA DE 118+ CONSOLE.LOG STATEMENTS**
**Tiempo**: 2-3 horas | **Prioridad**: ALTA

#### **Acciones:**
```bash
# 2.2.1 Encontrar todos los console.log
find packages/api/src -name "*.ts" -exec grep -l "console\." {} \;

# 2.2.2 Reemplazar con logger estructurado
# ANTES:
console.log('User logged in:', userId);
console.error('Database error:', error);

# DESPUÉS:
logger.info('User logged in', { userId });
logger.error('Database error', { error: error.message, stack: error.stack });
```

#### **Implementar logger:**
```typescript
// packages/api/src/lib/logger.ts
export const logger = {
  info: (message: string, meta?: object) => {
    if (c.env.ENVIRONMENT === 'development') {
      console.log(`[INFO] ${message}`, meta || '');
    }
  },
  error: (message: string, meta?: object) => {
    console.error(`[ERROR] ${message}`, meta || '');
  },
  warn: (message: string, meta?: object) => {
    console.warn(`[WARN] ${message}`, meta || '');
  }
};
```

### **2.3 CONSOLIDAR AUDITORÍAS Y DOCUMENTACIÓN**
**Tiempo**: 2 horas | **Prioridad**: MEDIA

#### **Acciones:**
```bash
# 2.3.1 Crear archivo consolidado
touch ISSUES.md

# 2.3.2 Mover información de múltiples archivos:
cat QA-AUDIT.md >> ISSUES.md
cat AUDIT-E2E.md >> ISSUES.md
cat FUNCTIONALITY-REPORT.md >> ISSUES.md

# 2.3.3 Organizar por categorías:
- Security Issues
- TypeScript Errors
- Missing Features
- Test Results
```

#### **Estructura de ISSUES.md:**
```markdown
# 🚨 ZIRO CMS - Issues Tracker

## 🔴 Critical (Fix Today)
- [ ] Security: Secrets exposed in .env
- [ ] Security: WordPress directory bloat

## 🟠 High Priority (This Week)
- [ ] Fix 182 TypeScript errors
- [ ] Remove 118 console.log statements
- [ ] Implement proper error handling

## 🟡 Medium Priority (This Month)
- [ ] Email system implementation
- [ ] Complete OAuth flows
- [ ] Multi-tenant control plane
```

---

## ⚡ **FASE 3: FEATURES FALTANTES (PRÓXIMO MES)**

### **3.1 EMAIL SYSTEM IMPLEMENTATION**
**Tiempo**: 1 semana | **Prioridad**: ALTA

#### **Opciones técnicas:**
```bash
# Opción 1: Cloudflare Email Workers
- Configurar Email Workers en dashboard
- Crear endpoint para enviar emails
- Integrar con routes existentes

# Opción 2: Resend API
npm install resend
- Configurar API key en secrets
- Crear servicio de email
- Templates para cada tipo de notificación

# Opción 3: SendGrid
npm install @sendgrid/mail
- Similar a Resend pero más establecido
```

#### **Implementación con Resend:**
```typescript
// packages/api/src/services/email.ts
import { Resend } from 'resend';

const resend = new Resend(c.env.RESEND_API_KEY);

export const emailService = {
  sendWelcomeEmail: async (email: string, name: string) => {
    await resend.emails.send({
      from: 'noreply@ziro.app',
      to: email,
      subject: 'Welcome to ZIRO CMS',
      html: `<h1>Welcome ${name}!</h1>`
    });
  },
  
  sendPasswordReset: async (email: string, resetLink: string) => {
    await resend.emails.send({
      from: 'noreply@ziro.app',
      to: email,
      subject: 'Reset your password',
      html: `<a href="${resetLink}">Reset password</a>`
    });
  }
};
```

#### **Integración en routes existentes:**
```typescript
// packages/api/src/routes/auth.ts
import { emailService } from '../services/email';

// En registro
await emailService.sendWelcomeEmail(email, name);

// En reset password
await emailService.sendPasswordReset(email, resetLink);
```

### **3.2 COMPLETAR OAUTH FLOWS**
**Tiempo**: 3-5 días | **Prioridad**: MEDIA

#### **Estado actual vs requerido:**
| Plataforma | Estado Actual | Acciones Requeridas |
|------------|---------------|---------------------|
| Twitter/X | ✅ Funcional | Nada |
| Bluesky | ✅ Funcional | Nada |
| LinkedIn | ⚠️ Incompleto | App approval + callback fix |
| Instagram | ⚠️ Incompleto | Meta Business API setup |
| Facebook | ⚠️ Incompleto | App approval + permissions |
| TikTok | ⚠️ Incompleto | App approval + API keys |

#### **Acciones por plataforma:**

**LinkedIn:**
```bash
# 1. App approval en LinkedIn Developer Portal
# 2. Actualizar callback URL
# 3. Fix scopes y permissions
# 4. Test completo del flow
```

**Instagram/Facebook (Meta):**
```bash
# 1. Crear Meta Business Account
# 2. Setup Instagram Basic Display API
# 3. Configurar WhatsApp Business API (opcional)
# 4. Implementar OAuth 2.0 flow completo
```

**TikTok:**
```bash
# 1. Registrar app en TikTok Developer Portal
# 2. Obtener client credentials
# 3. Implementar PKCE flow
# 4. Test posting capabilities
```

### **3.3 MULTI-TENANT CONTROL PLANE**
**Tiempo**: 1-2 semanas | **Prioridad**: MEDIA

#### **Componentes requeridos:**
```typescript
// 3.3.1 Tenant provisioning API
interface TenantProvisioning {
  createTenant: (domain: string, plan: string) => Promise<Tenant>;
  updateTenant: (tenantId: string, updates: Partial<Tenant>) => Promise<Tenant>;
  deleteTenant: (tenantId: string) => Promise<void>;
  listTenants: (adminId: string) => Promise<Tenant[]>;
}

// 3.3.2 Resource management
interface ResourceManager {
  provisionDatabase: (tenantId: string) => Promise<DatabaseConfig>;
  provisionStorage: (tenantId: string) => Promise<StorageConfig>;
  provisionCDN: (tenantId: string, domain: string) => Promise<CDNConfig>;
}

// 3.3.3 Billing integration
interface BillingService {
  createSubscription: (tenantId: string, planId: string) => Promise<Subscription>;
  updateSubscription: (subscriptionId: string, updates: Partial<Subscription>) => Promise<Subscription>;
  cancelSubscription: (subscriptionId: string) => Promise<void>;
}
```

#### **Implementación steps:**
```bash
# 1. Database schema para tenant management
# 2. API endpoints para admin super-user
# 3. Integration con Stripe para billing
# 4. Automated provisioning scripts
# 5. Monitoring y alerts por tenant
```

---

## 🎯 **FASE 4: ESTABILIZACIÓN Y PRODUCCIÓN**

### **4.1 TESTING COMPLETO**
**Tiempo**: 2-3 días | **Prioridad**: ALTA

#### **E2E Tests existentes - Verificación:**
```bash
# 4.1.1 Correr todos los tests existentes
npx playwright test

# 4.1.2 Identificar tests rotos
npx playwright test --reporter=list

# 4.1.3 Fix tests críticos
- auth.setup.ts
- admin-posts.spec.ts
- api-endpoints.spec.ts
```

#### **Tests faltantes - Crear:**
```typescript
// 4.1.4 Security tests
describe('Security', () => {
  test('JWT secret validation', async () => {
    // Verificar que JWT_SECRET no está hardcoded
  });
  
  test('Rate limiting', async () => {
    // Test rate limiting en login endpoint
  });
  
  test('Multi-tenant isolation', async () => {
    // Verificar que tenants no acceden a datos de otros
  });
});

// 4.1.5 Performance tests
describe('Performance', () => {
  test('API response times', async () => {
    // Verificar que endpoints responden <200ms
  });
  
  test('Database query optimization', async () => {
    // Verificar queries eficientes
  });
});
```

### **4.2 MONITORING Y LOGGING**
**Tiempo**: 1-2 días | **Prioridad**: MEDIA

#### **Implementación:**
```typescript
// 4.2.1 Structured logging
export const structuredLogger = {
  info: (message: string, context: object) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'info',
      message,
      context,
      requestId: c.get('requestId'),
      tenantId: c.get('tenantId')
    };
    
    // Enviar a Cloudflare Analytics o external service
    console.log(JSON.stringify(logEntry));
  }
};

// 4.2.2 Error tracking
export const errorTracker = {
  trackError: (error: Error, context: object) => {
    // Enviar a Sentry o similar
    // Include stack trace, user info, request details
  }
};

// 4.2.3 Performance monitoring
export const perfMonitor = {
  trackDuration: (operation: string, duration: number) => {
    // Track operation performance
  }
};
```

### **4.3 DEPLOYMENT Y PRODUCTION READINESS**
**Tiempo**: 1 día | **Prioridad**: ALTA

#### **Checklist final:**
```bash
# 4.3.1 Security checklist
□ JWT_SECRET configurado via secrets
□ Todos los secrets rotados
□ .env removido de git
□ WordPress removido del repo
□ Rate limiting activo
□ HTTPS forzado en producción

# 4.3.2 Performance checklist
□ TypeScript errors = 0
□ Console logs removidos
□ Database optimizada
□ CDN configurado
□ Cache headers apropiados

# 4.3.3 Features checklist
□ Email system funcional
□ OAuth flows completos
□ Multi-tenant aislado
□ Todos los tests pasando
□ Documentación actualizada

# 4.3.4 Production deployment
□ Environment variables configuradas
□ Database migraciones aplicadas
□ Dominios personalizados configurados
□ Monitoring activo
□ Backup strategy implementada
```

---

## 📊 **MÉTRICAS DE ÉXITO**

### **Antes vs Después Esperado:**
| Métrica | Antes | Después (Meta) | Mejora |
|---------|-------|----------------|--------|
| **Secrets Expuestos** | 4 críticos | 0 | ✅ 100% |
| **Errores TypeScript** | 182 | 0 | ✅ 100% |
| **Console Logs** | 118+ | 0 | ✅ 100% |
| **OAuth Funcionales** | 2/6 | 6/6 | ✅ 100% |
| **Tests Pasando** | Desconocido | 14/14 | ✅ 100% |
| **Coverage** | 0% | 80%+ | ✅ 80%+ |

### **Timeline Detallado:**
- **Día 1**: Emergencia seguridad (4 horas)
- **Día 2-3**: TypeScript errors (12 horas)
- **Día 4**: Console logs + documentación (5 horas)
- **Semana 2**: Email system + OAuth fixes
- **Semana 3-4**: Multi-tenant + testing
- **Continuo**: Monitoring y mejoras

---

## 🎯 **COMANDOS RÁPIDOS DE EJECUCIÓN**

### **Para empezar inmediatamente:**
```bash
# 1. Backup del estado actual
cp -r . ../ziro-backup-$(date +%Y%m%d)

# 2. Crear nuevo branch para fixes
git checkout -b security-and-cleanup

# 3. Empezar con seguridad
cd /home/dev/Desktop/ziro
# Ver este archivo y seguir FASE 1 paso a paso
```

### **Para monitorear progreso:**
```bash
# Check TypeScript errors
npx svelte-check --workspace packages/api/src/routes

# Check console logs
find packages/api/src -name "*.ts" -exec grep -c "console\." {} \; | wc -l

# Check secrets expuestos
git grep "CLOUDFLARE_ACCOUNT_ID\|DATABASE_ID\|JWT_SECRET" || echo "✅ No secrets found"
```

---

## 🚨 **NOTAS CRÍTICAS**

1. **NO hacer push de nuevos secrets** a GitHub
2. **Comunicar cambios** a equipo si hay colaboradores
3. **Testing en staging** antes de producción
4. **Backup completo** antes de cualquier cambio masivo
5. **Documentar cambios** para futuro mantenimiento

---

**Última actualización**: 2025-12-07  
**Estado**: LISTO PARA EJECUCIÓN  
**Prioridad**: CRÍTICA - Empezar por FASE 1 inmediatamente

🚨 **EMPEZAR AHORA - La seguridad no puede esperar** 🚨
