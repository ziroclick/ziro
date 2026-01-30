# ZIRO CMS - Servicios de Cloudflare

## Free Tier Completo (Aprovechado al 100%)

### 1. Cloudflare Pages
**Uso**: Admin UI + Sites generados

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Sites | Ilimitados | 1 admin + N sites |
| Builds | 500/mes | Suficiente |
| Bandwidth | Ilimitado | ✅ |
| Requests | Ilimitado | ✅ |

**Configuración**:
```toml
# wrangler.toml para Pages
name = "ziro-admin"
pages_build_output_dir = "./build"
compatibility_date = "2024-01-01"

[[pages.bindings]]
binding = "DB"
database_id = "xxx"

[[pages.bindings]]
binding = "KV"
namespace_id = "xxx"

[[pages.bindings]]
binding = "R2"
bucket_name = "ziro-media"
```

### 2. Cloudflare Workers
**Uso**: API REST + Background Jobs

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Requests | 100,000/día | API calls |
| CPU time | 10ms/request | Suficiente |
| Memory | 128MB | Suficiente |

**Optimizaciones**:
- Cache agresivo para reducir requests
- Batch operations donde sea posible
- Lazy loading de módulos

### 3. D1 (SQLite Database)
**Uso**: Base de datos principal

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Storage | 5GB | DB principal |
| Rows read | 5M/día | Queries |
| Rows written | 100K/día | Writes |

**Optimizaciones**:
```sql
-- Índices estratégicos para minimizar rows read
CREATE INDEX idx_posts_list ON posts(type, status, published_at DESC);

-- Queries eficientes
SELECT id, title, slug, published_at 
FROM posts 
WHERE type = ? AND status = 'published'
ORDER BY published_at DESC
LIMIT 20;
-- En lugar de SELECT * que lee todas las columnas
```

### 4. KV (Key-Value Store)
**Uso**: Cache + Sessions

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Reads | 100,000/día | Cache hits |
| Writes | 1,000/día | Cache invalidation |
| Storage | 1GB | Sessions + Cache |

**Estrategia**:
```typescript
// Sessions (write frecuente) - Usar D1 si excedemos writes
// Cache (read frecuente) - Perfecto para KV

const cacheKey = `posts:${type}:${page}`;
let posts = await KV.get(cacheKey, 'json');

if (!posts) {
  posts = await DB.prepare('SELECT ...').all();
  // TTL de 5 minutos
  await KV.put(cacheKey, JSON.stringify(posts), { expirationTtl: 300 });
}
```

### 5. R2 (Object Storage)
**Uso**: Media files + Backups

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Storage | 10GB | Media library |
| Class A ops | 1M/mes | Writes |
| Class B ops | 10M/mes | Reads |

**Estructura**:
```
ziro-media/
├── sites/{siteId}/
│   ├── media/
│   │   ├── images/
│   │   ├── videos/
│   │   └── files/
│   └── backups/
└── system/
    └── temp/
```

### 6. Queues
**Uso**: Background jobs

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Messages | 1M/mes | Jobs |
| Batches | 100 msgs | Bulk ops |

**Jobs**:
- WordPress import processing
- Media optimization
- Sitemap generation
- Email sending
- Cache warming

```typescript
// Producer
await QUEUE.send({
  type: 'import:wordpress',
  data: { jobId, siteId, fileKey }
});

// Consumer
export default {
  async queue(batch, env) {
    for (const msg of batch.messages) {
      await processJob(msg.body, env);
    }
  }
};
```

### 7. Vectorize
**Uso**: Búsqueda semántica

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Queries | 30M/mes | Search |
| Indexes | 5 | Por site |
| Vectors | 200K/index | Posts + Media |

**Implementación**:
```typescript
// Indexar post
const embedding = await AI.run('@cf/baai/bge-base-en-v1.5', {
  text: `${post.title} ${post.excerpt} ${post.content}`
});

await VECTORIZE.insert([{
  id: post.id,
  values: embedding.data[0],
  metadata: { type: post.type, status: post.status }
}]);

// Buscar
const results = await VECTORIZE.query(queryEmbedding, {
  topK: 10,
  filter: { status: 'published' }
});
```

### 8. Workers AI
**Uso**: Generación de contenido + embeddings

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Neurons | 10K/día | AI features |

**Modelos útiles**:
- `@cf/baai/bge-base-en-v1.5` - Embeddings
- `@cf/meta/llama-2-7b-chat-int8` - Generación
- `@cf/microsoft/resnet-50` - Clasificación imágenes

### 9. Durable Objects
**Uso**: Collaborative editing (futuro)

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Requests | 1M/mes | Realtime |
| Storage | 1GB | State |

### 10. Turnstile
**Uso**: Protección anti-bot

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Verifications | Ilimitadas | Forms + Login |

### 11. Email Routing
**Uso**: Recibir emails (forms)

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Addresses | 200 | contact@site.com |

### 12. Web Analytics
**Uso**: Analytics sin cookies

| Límite | Free Tier | Nuestro Uso |
|--------|-----------|-------------|
| Sites | Ilimitados | Todos los sites |

---

## Configuración Wrangler Completa

```toml
# wrangler.toml
name = "ziro-api"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# D1 Database
[[d1_databases]]
binding = "DB"
database_name = "ziro-main"
database_id = "your-db-id"

# KV Namespace
[[kv_namespaces]]
binding = "KV"
id = "your-kv-id"

# R2 Bucket
[[r2_buckets]]
binding = "R2"
bucket_name = "ziro-media"

# Queue
[[queues.producers]]
binding = "QUEUE"
queue = "ziro-jobs"

[[queues.consumers]]
queue = "ziro-jobs"
max_batch_size = 10
max_retries = 3

# Vectorize
[[vectorize]]
binding = "VECTORIZE"
index_name = "ziro-search"

# AI
[ai]
binding = "AI"

# Vars
[vars]
ENVIRONMENT = "production"

# Secrets (via wrangler secret put)
# JWT_SECRET
# TURNSTILE_SECRET
```

---

## Límites Combinados y Estrategias

### Escenario: Site con 1000 visitas/día

| Servicio | Consumo Estimado | % Free Tier |
|----------|------------------|-------------|
| Workers | ~3000 req | 3% |
| D1 reads | ~15000 rows | 0.3% |
| KV reads | ~2000 | 2% |
| R2 reads | ~5000 | 0.05% |

**Conclusión**: Un site mediano usa ~5% del free tier. Podemos manejar ~20 sites medianos gratis.

### Estrategias de Optimización

1. **Cache Everything**
   - HTML en CDN (1 hora TTL)
   - API responses en KV (5 min TTL)
   - Static assets (1 año)

2. **Batch Operations**
   - Bulk inserts en D1
   - Batch messages en Queue
   - Parallel R2 uploads

3. **Smart Querying**
   - Solo columnas necesarias
   - Índices optimizados
   - Paginación con cursores

4. **Edge Processing**
   - Transformar datos en edge
   - Evitar round-trips innecesarios
