# ZIRO CMS

> 🚀 CMS 100% Cloudflare Free Tier - La evolución post-WordPress

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare)](https://workers.cloudflare.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🎯 ¿Qué es ZIRO?

ZIRO es un CMS moderno que aprovecha **al 100%** el ecosistema gratuito de Cloudflare:

- **Pages** → Admin UI + Sites generados
- **Workers** → API REST
- **D1** → Base de datos SQLite distribuida
- **R2** → Almacenamiento de media
- **KV** → Cache y sesiones
- **Vectorize** → Búsqueda semántica con AI
- **Queues** → Jobs en background
- **AI Gateway** → Integración LLM

### 🔄 Migración WordPress "1-Click"

> **⚠️ ESTADO ACTUAL**: AKIRA importer está en desarrollo (30% completado)

ZIRO está diseñado para importar sitios WordPress existentes, traduciendo automáticamente:
- ~~Gutenberg blocks~~ - Planeado
- ~~Elementor~~ - Planeado  
- ~~Divi~~ - Planeado
- ~~WPBakery~~ - Planeado
- ~~ACF fields~~ - Planeado

## 📋 Gestión del Proyecto

> 🔴 **Estado actual (fuente de verdad):** [.project/STATE.md](.project/STATE.md)

Para roadmap e ideas:

- **Roadmap:** [docs/ROADMAP.md](docs/ROADMAP.md)
- **Backlog:** [.project/BACKLOG.md](.project/BACKLOG.md)

Para estado y detalle de features (evita que el README se desactualice):

- **Estado + pendientes:** [.project/STATE.md](.project/STATE.md)
- **Matriz de funcionalidades:** [docs/FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md)

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                 CLOUDFLARE FREE TIER                        │
├─────────────────────────────────────────────────────────────┤
│  Pages (Admin+Sites) → Workers (API) → D1 (Database)       │
│           ↓                  ↓              ↓               │
│        R2 (Media)      KV (Cache)    Queues (Jobs)         │
│           ↓                  ↓              ↓               │
│     Vectorize (Search)  AI Gateway    Durable Objects      │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerrequisitos

- Node.js 20+
- pnpm 8+
- Cuenta de Cloudflare (gratis)

### Instalación

```bash
# Clonar repositorio
git clone https://github.com/your-org/ziro.git
cd ziro

# Instalar dependencias
pnpm install

# Configurar Cloudflare
# Configura secrets con wrangler, y para local crea un .dev.vars (gitignored)
# Nota: packages/api/wrangler.toml ya existe en este repo.

# Crear base de datos D1
wrangler d1 create ziro-main
wrangler d1 execute ziro-main --file=packages/database/migrations/0001_initial_schema.sql

# Crear KV namespace
wrangler kv:namespace create ZIRO_KV

# Crear R2 bucket
wrangler r2 bucket create ziro-media

# Iniciar desarrollo
pnpm dev
```

### Desarrollo Local

```bash
# API (Workers)
pnpm --filter @ziro/api dev

# Admin UI (cuando esté listo)
pnpm --filter @ziro/admin dev
```

### Deploy a Producción

```bash
# Deploy API
pnpm --filter @ziro/api deploy

# Deploy Admin
pnpm --filter @ziro/admin deploy
```

## 📁 Estructura del Proyecto

```
ziro/
├── docs/                    # Documentación
│   ├── ROADMAP.md          # Roadmap detallado
│   ├── ARCHITECTURE.md     # Arquitectura técnica
│   ├── CLOUDFLARE.md       # Servicios de Cloudflare
│   └── TRANSLATOR.md       # WordPress Translator
│
├── packages/
│   ├── types/              # Tipos TypeScript compartidos
│   ├── database/           # Schemas D1 + Repositorios
│   ├── api/                # Workers API (Hono)
│   ├── translator/         # WP → ZIRO converter (próximo)
│   ├── components/         # Web Components (próximo)
│   └── mcp/                # LLM interface (próximo)
│
├── apps/
│   ├── admin/              # Admin UI (SvelteKit) (próximo)
│   └── site/               # Site generator (próximo)
│
└── tools/
    └── cli/                # CLI tools (próximo)
```

## 🔌 API Endpoints

### Autenticación
```
POST /api/auth/login        # Login
POST /api/auth/logout       # Logout
POST /api/auth/refresh      # Refresh token
GET  /api/auth/me           # Current user
```

### Contenido
```
GET    /api/posts           # Listar posts
POST   /api/posts           # Crear post
GET    /api/posts/:id       # Obtener post
PUT    /api/posts/:id       # Actualizar post
DELETE /api/posts/:id       # Eliminar post
```

### Media
```
GET    /api/media           # Listar media
POST   /api/media/upload    # Subir archivo
DELETE /api/media/:id       # Eliminar media
```

### Búsqueda (Vectorize)
```
GET /api/search?q=query     # Búsqueda semántica
```

### MCP (LLM Integration)
```
GET  /api/mcp/tools         # Listar herramientas disponibles
POST /api/mcp/execute       # Ejecutar herramienta
GET  /api/mcp/resources     # Listar recursos
```

## 🤖 Integración LLM (MCP)

ZIRO expone un servidor MCP nativo que permite a los LLMs:

```typescript
// Ejemplo de herramientas disponibles
{
  "tools": [
    "list_posts",      // Listar posts
    "get_post",        // Obtener post
    "create_post",     // Crear post
    "update_post",     // Actualizar post
    "update_theme",    // Cambiar colores/fuentes
    "get_site_config"  // Obtener configuración
  ]
}
```

El usuario puede decir: *"Hazme la página de contacto más oscura y añade un formulario"* y el LLM ejecuta las herramientas apropiadas.

## 📊 Free Tier Limits

| Servicio | Límite Gratis | Uso Típico |
|----------|---------------|------------|
| Workers | 100K req/día | API calls |
| D1 | 5GB, 5M reads/día | Database |
| R2 | 10GB, 10M reads/mes | Media |
| KV | 100K reads/día | Cache |
| Vectorize | 30M queries/mes | Search |

Un site mediano usa ~5% del free tier. Puedes manejar ~20 sites medianos gratis.

## 🛣️ Roadmap

- [x] **v0.1** - Core API + Database
- [ ] **v0.2** - Admin UI básico
- [ ] **v0.3** - WordPress Translator (Gutenberg + Elementor)
- [ ] **v0.4** - Visual Builder
- [ ] **v0.5** - Plugins nativos (SEO, Forms)
- [ ] **v1.0** - Production ready

Ver [ROADMAP.md](docs/ROADMAP.md) para detalles.

## 🤝 Contribuir

1. Fork el repositorio
2. Crea tu branch (`git checkout -b feature/amazing-feature`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push al branch (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## 📜 Licencia

MIT License - ver [LICENSE](LICENSE) para detalles.

---

**ZIRO** - El CMS del futuro, hoy. 🚀
