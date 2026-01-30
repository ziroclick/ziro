# ZIRO CMS

> CMS 100% Cloudflare Free Tier - La evolución post-WordPress

## 🎯 Visión

ZIRO es un CMS moderno que aprovecha al 100% el ecosistema gratuito de Cloudflare para ofrecer una alternativa superior a WordPress, con migración "1-click" desde sitios existentes.

## 📊 Estado del Proyecto (v0.9.0-beta)

> 🔴 **Estado actual (fuente de verdad):** [.project/STATE.md](.project/STATE.md)

Detalle de features y matriz:

- [FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md)

## 🚀 Quick Start

```bash
# 1. Clonar e instalar
git clone https://github.com/youruser/ziro.git
cd ziro && pnpm install

# 2. Configurar entorno
cp .env.example .env

# 3. Iniciar desarrollo
pnpm dev
```

**Puertos:**
| Servicio | URL |
|----------|-----|
| API | http://localhost:8787 |
| Admin | http://localhost:3000 |
| Frontend | http://localhost:3001 |

**Entornos en Cloudflare (deploy actual):**
| Servicio | URL |
|----------|-----|
| API | https://ziro-api.miclusty.workers.dev/api |
| Admin | https://c916628d.ziro-admin.pages.dev |
| Frontend | https://e89c804d.ziro-web.pages.dev |

## 📚 Documentación

### Core
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) - Arquitectura técnica
- [CLOUDFLARE.md](docs/CLOUDFLARE.md) - Servicios Cloudflare
- [FEATURE_MATRIX.md](docs/FEATURE_MATRIX.md) - Estado de funcionalidades
- [ZIRO_VS_WORDPRESS.md](docs/ZIRO_VS_WORDPRESS.md) - **ZIRO vs WordPress comparación**

### Desarrollo
- [CONTRIBUTING.md](CONTRIBUTING.md) - Guía de contribución y código
- [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) - Diseño GLASS (macOS style)
- [ADMIN_STRUCTURE.md](docs/ADMIN_STRUCTURE.md) - Estructura del Admin

### Features
- [I18N.md](docs/I18N.md) - Sistema multi-idioma
- [AKIRA.md](docs/AKIRA.md) - WordPress Importer
- [NATIVE_PLUGINS.md](docs/NATIVE_PLUGINS.md) - Plugins nativos

### Testing
- [TESTING.md](docs/TESTING.md) - Guía de E2E tests
- [packages/qa-framework/README.md](packages/qa-framework/README.md) - **QA Framework** (YAML tests + video + docs)

### Roadmap
- [ROADMAP.md](docs/ROADMAP.md) - Plan de desarrollo

### 📋 Gestión de Proyecto
- [.project/STATE.md](.project/STATE.md) - **Estado actual** (fuente de verdad)
- [.project/sprints/](.project/sprints/) - Sprints activos (6 planificados)
- [.project/BACKLOG.md](.project/BACKLOG.md) - Ideas y futuro

## 🏗️ Arquitectura Cloudflare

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

## 📁 Estructura del Proyecto

```
ziro/
├── apps/
│   ├── admin/            # Admin UI (SvelteKit)
│   └── web/              # Frontend público (SvelteKit)
├── packages/
│   ├── api/              # Cloudflare Workers API (Hono)
│   ├── database/         # D1 repositories + migrations
│   ├── qa-framework/     # 🧪 QA Framework (YAML E2E tests)
│   └── types/            # Tipos TypeScript compartidos
├── qa-suites/            # Test suites YAML (38 tests)
├── docs/                 # Documentación
└── wordpress/            # WP reference (para AKIRA)
```

## 📜 Licencia

MIT License - ZIRO CMS
