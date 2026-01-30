# ZIRO CMS - Arquitectura Técnica

## Principios de Diseño

1. **Edge-Native**: Todo ejecuta en Cloudflare edge, cerca del usuario
2. **Serverless**: Sin servidores que mantener
3. **Type-Safe**: TypeScript estricto en todo el stack
4. **Modular**: Cada pieza es independiente y reemplazable
5. **KISS**: Keep It Simple, Stupid

## Stack Tecnológico

### Backend (Cloudflare Workers)
- **Runtime**: Cloudflare Workers (V8 isolates)
- **Framework**: Hono.js (ultraligero, edge-native)
- **Database**: D1 (SQLite distribuido)
- **Cache**: KV (key-value global)
- **Storage**: R2 (S3-compatible)
- **Queue**: Cloudflare Queues
- **Search**: Vectorize (embeddings)
- **AI**: Workers AI + AI Gateway
- **Domains**: Cloudflare for SaaS (SSL for SaaS)

### Frontend (Cloudflare Pages)
- **Framework**: SvelteKit (SSG + CSR)
- **Styling**: TailwindCSS
- **Components**: Web Components nativos
- **Icons**: Lucide
- **State**: Svelte stores

### Tooling
- **Monorepo**: pnpm workspaces
- **Build**: Vite + esbuild
- **Testing**: Vitest + Playwright
- **Linting**: ESLint + Prettier
- **CI/CD**: GitHub Actions

## Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                        REQUEST FLOW                              │
└─────────────────────────────────────────────────────────────────┘

Usuario → Cloudflare CDN → Cache Hit? → Sí → Return cached
                              ↓ No
                         Workers API
                              ↓
              ┌───────────────┼───────────────┐
              ↓               ↓               ↓
           Auth (KV)    Business Logic    Rate Limit
              ↓               ↓               ↓
              └───────────────┼───────────────┘
                              ↓
              ┌───────────────┼───────────────┐
              ↓               ↓               ↓
           D1 (SQL)      R2 (Files)      Vectorize
              ↓               ↓               ↓
              └───────────────┼───────────────┘
                              ↓
                         Response
                              ↓
                      Cache → CDN → Usuario
```

## Estructura de la Base de Datos (D1)

### Core Tables

```sql
-- Usuarios
users (id, tenant_id, email, password_hash, role, created_at, updated_at)

-- Contenido (polimórfico: post, page, event, product)
posts (id, tenant_id, type, slug, title, content, status, author_id, created_at, updated_at, published_at)

-- Metadatos (flexible key-value)
post_meta (id, tenant_id, post_id, key, value)

-- Media
media (id, tenant_id, filename, mime_type, size, r2_key, alt, created_at)

-- Taxonomías
terms (id, tenant_id, taxonomy, name, slug, parent_id)
term_relationships (post_id, term_id)

-- Configuración
options (key, tenant_id, value, autoload)

-- Sesiones
sessions (id, user_id, token_hash, expires_at, created_at)

-- Organizaciones (Tenants)
organizations (id, name, slug, plan, status, custom_domain, created_at)
```

### Multi-Tenancy Strategy (Logical Isolation)

We use a **Single D1 Database** approach with logical isolation via `tenant_id`.
- **Why?**: Cloudflare limits the number of D1 databases. Maintenance of thousands of DBs is unfeasible.
- **Security**: Repository pattern enforces `WHERE tenant_id = ?` query filtering.
- **Custom Domains**: Managed via Cloudflare for SaaS.


### Enterprise Tables (Specialized Post Types)

```sql
-- Datos de Eventos (extiende posts type='event')
event_data (
  id, post_id,
  start_date, end_date, all_day, timezone, recurrence_rule,
  location_type, location_name, location_address, location_city, location_country,
  location_lat, location_lng, location_url,
  registration_required, registration_url, capacity, registered_count,
  is_paid, price_min, price_max, currency, ticket_types,
  organizer_name, organizer_email
)

-- Datos de Productos (extiende posts type='product')
product_data (
  id, post_id,
  price, sale_price, cost_price, currency,
  sku, barcode, manage_stock, stock_quantity, stock_status,
  product_type, virtual, downloadable,
  weight, length, width, height,
  average_rating, review_count, total_sales
)

-- Registro de tipos de post personalizados
post_type_registry (id, slug, name, singular_name, supports, taxonomies)

-- Atributos de productos (talla, color, etc.)
product_attributes (id, slug, name, type, options, filterable)
product_attribute_values (id, post_id, attribute_id, value)

-- Registros de eventos
event_registrations (id, event_post_id, user_id, name, email, status, ticket_type_id)
```

### Índices Críticos

```sql
-- Core
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_type_status ON posts(type, status);
CREATE INDEX idx_post_meta_post_key ON post_meta(post_id, key);
CREATE INDEX idx_terms_taxonomy ON terms(taxonomy);

-- Events (queries: "eventos próxima semana", "eventos en Madrid")
CREATE INDEX idx_event_data_start ON event_data(start_date);
CREATE INDEX idx_event_data_date_range ON event_data(start_date, end_date);
CREATE INDEX idx_event_data_city ON event_data(location_city);
CREATE INDEX idx_event_data_upcoming ON event_data(start_date) WHERE start_date >= datetime('now');

-- Products (queries: "productos < $50", "productos en oferta")
CREATE INDEX idx_product_data_price ON product_data(price);
CREATE INDEX idx_product_data_sale ON product_data(sale_price) WHERE sale_price IS NOT NULL;
CREATE INDEX idx_product_data_stock ON product_data(stock_status);
CREATE INDEX idx_product_data_rating ON product_data(average_rating DESC);
```

## API Design

### Endpoints Principales

```
Authentication
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me

Content
GET    /api/posts
POST   /api/posts
GET    /api/posts/:id
PUT    /api/posts/:id
DELETE /api/posts/:id

Events (Enterprise)
GET    /api/events                    # List with filters (upcoming, city, etc.)
GET    /api/events/upcoming           # Convenience endpoint
GET    /api/events/calendar           # Calendar view by month
GET    /api/events/nearby             # Geo search
GET    /api/events/:id                # Single event
POST   /api/events                    # Create event
PUT    /api/events/:id                # Update event
DELETE /api/events/:id                # Delete event
POST   /api/events/:id/register       # Event registration

Products (Enterprise)
GET    /api/products                  # List with filters (price, stock, etc.)
GET    /api/products/on-sale          # Products on sale
GET    /api/products/top-rated        # Top rated products
GET    /api/products/best-sellers     # Best sellers
GET    /api/products/price-range/:min/:max
GET    /api/products/:id              # Single product
POST   /api/products                  # Create product
PUT    /api/products/:id              # Update product
DELETE /api/products/:id              # Delete product
POST   /api/products/:id/stock        # Update stock

Media
GET    /api/media
POST   /api/media/upload
DELETE /api/media/:id

Site
GET    /api/site/options
PUT    /api/site/options

Import
POST   /api/import/wordpress
GET    /api/import/status/:jobId

Search
GET    /api/search?q=query

Analytics
GET    /api/analytics/overview
GET    /api/analytics/pageviews
GET    /api/analytics/events

Newsletter
GET    /api/newsletter/subscribers
POST   /api/newsletter/subscribe
POST   /api/newsletter/campaigns

Social Publishing
GET    /api/social-posts
POST   /api/social-posts
GET    /api/social-posts/:id/preview

MCP (LLM)
POST   /api/mcp/tools
GET    /api/mcp/resources
```

### Response Format

```typescript
// Success
{
  "success": true,
  "data": { ... }
}

// Error
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}

// Paginated
{
  "success": true,
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "perPage": 20,
    "totalPages": 5
  }
}
```

## Sistema de Componentes ZIRO

### AST Format (Formato Intermedio)

```typescript
interface ZiroNode {
  id: string;
  type: string;           // 'ziro:section', 'ziro:heading', etc.
  props: Record<string, unknown>;
  children?: ZiroNode[];
  meta?: {
    source?: string;      // 'gutenberg', 'elementor', etc.
    original?: unknown;   // Datos originales para debug
  };
}

// Ejemplo
{
  "id": "abc123",
  "type": "ziro:section",
  "props": {
    "layout": "flex",
    "direction": "column",
    "gap": "20px",
    "padding": "40px"
  },
  "children": [
    {
      "id": "def456",
      "type": "ziro:heading",
      "props": {
        "level": 1,
        "content": "Welcome to ZIRO"
      }
    }
  ]
}
```

### Component Registry

```typescript
interface ComponentDefinition {
  type: string;
  name: string;
  category: 'layout' | 'content' | 'media' | 'forms' | 'interactive';
  props: PropDefinition[];
  render: (node: ZiroNode) => string;
  editor: ComponentType;  // Svelte component for admin
}
```

## WordPress Translator

### Pipeline de Traducción

```
WordPress Export
      ↓
[1] Parse XML/JSON
      ↓
[2] Extract content + meta
      ↓
[3] Detect builder (Gutenberg/Elementor/etc)
      ↓
[4] Builder-specific parser
      ↓
[5] Generate AST intermedio
      ↓
[6] Validate & sanitize
      ↓
[7] Emit ZIRO components
      ↓
[8] Process media (download → R2)
      ↓
[9] Store in D1
```

### Detección de Builder

```typescript
function detectBuilder(content: string, meta: Record<string, string>): string {
  // Gutenberg
  if (content.includes('<!-- wp:')) return 'gutenberg';
  
  // Elementor
  if (meta['_elementor_data']) return 'elementor';
  
  // Divi
  if (content.includes('[et_pb_')) return 'divi';
  
  // WPBakery
  if (content.includes('[vc_')) return 'wpbakery';
  
  // Classic (HTML puro)
  return 'classic';
}
```

## Security Model

### Authentication Flow

```
1. Login con email/password + Turnstile
2. Genera JWT (access token, 15min) + Refresh token (KV, 7 días)
3. Access token en header: Authorization: Bearer <token>
4. Refresh automático cuando expira
5. Logout invalida refresh token en KV
```

### Authorization

```typescript
enum Role {
  ADMIN = 'admin',       // Todo
  EDITOR = 'editor',     // Contenido
  AUTHOR = 'author',     // Solo su contenido
  VIEWER = 'viewer'      // Solo lectura
}

// Middleware
const requireRole = (roles: Role[]) => async (c, next) => {
  const user = c.get('user');
  if (!roles.includes(user.role)) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  await next();
};
```

### Rate Limiting

```typescript
// Por IP + endpoint
const limits = {
  'POST /api/auth/login': { requests: 5, window: '1m' },
  'POST /api/media/upload': { requests: 20, window: '1h' },
  'default': { requests: 100, window: '1m' }
};
```

## Caching Strategy

### Layers

1. **Browser Cache**: Static assets (1 year)
2. **CDN Cache**: HTML pages (configurable TTL)
3. **KV Cache**: API responses frecuentes
4. **D1**: Source of truth

### Cache Invalidation

```typescript
// Al actualizar contenido
async function invalidateCache(postId: string) {
  // Invalidar KV
  await kv.delete(`post:${postId}`);
  await kv.delete(`posts:list`);
  
  // Purge CDN (Cloudflare API)
  await purgeCDNCache([`/posts/${slug}`, '/']);
}
```

## Observability

### Logging

```typescript
// Structured logging
logger.info('Post created', {
  postId: post.id,
  userId: user.id,
  duration: Date.now() - start
});
```

### Metrics

- Request count by endpoint
- Error rate
- Response time p50, p95, p99
- D1 query time
- R2 operations

### Alerting

- Error rate > 1%
- p99 latency > 2s
- Failed jobs in queue
