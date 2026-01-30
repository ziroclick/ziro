# Implementación Sprint 2: Backend Core _(histórico)_

> ⚠️ **Documento histórico de planificación**. El estado vigente vive en [.project/STATE.md](../STATE.md). Para roadmap/backlog, ver [.project/ROADMAP.md](../ROADMAP.md) y [.project/BACKLOG.md](../BACKLOG.md).

## Objetivo
Implementar funcionalidades críticas del backend: control de versiones, programación de posts, y gestión de medios con R2.

## Cambios Propuestos

### 1. Base de Datos (D1)
#### [NEW] `schema_updates.sql`
- Crear tabla `post_revisions` para versionado.
- Añadir campo `scheduled_at` y `scheduled_status` a `posts`.
- Crear tabla `media_files` para metadatos de R2 (si no existe).

### 2. Post Revisions (@ziro/api)
#### [MODIFY] `packages/api/src/routes/posts.ts`
- Modificar `PUT /posts/:id`:
  - Detectar cambios.
  - Crear registro en `post_revisions`.
  - Trigger automático o explícito? -> Trigger en código.

#### [NEW] `packages/api/src/routes/revisions.ts`
- `GET /posts/:id/revisions`: Listar versiones.
- `POST /posts/:id/revert/:revisionId`: Revertir contenido.

### 3. Post Scheduling (@ziro/api)
#### [MODIFY] `packages/api/src/index.ts`
- Configurar `queue` consumer para `QUEUE_POST_PUBLISH`.

#### [NEW] `packages/api/src/queue/publisher.ts`
- Worker que procesa mensajes de publicación.
- Cambia status `scheduled` -> `published`.

#### [MODIFY] `packages/api/src/routes/posts.ts`
- `POST /posts/:id/schedule`: Encolar mensaje con `delaySeconds` (si CF Queues soporta delay largo) o usar Cron Triggers?
- **Nota**: CF Queues delay max es ~15min. Para scheduling a largo plazo, se necesita **Cron Trigger** que busque posts `scheduled` vencidos cada minuto.
- **Decisión**: Usar CRON Trigger (`scheduled` event) + D1 query. Es más robusto para "publicar mañana".

### 4. R2 & Media Pipeline
#### [MODIFY] `packages/api/src/routes/media.ts`
- Implementar `POST /upload` real con `PutObjectCommand`.
- Generar Signed URLs para private access (si aplica) o Public URL.

#### [NEW] `packages/api/src/services/images.ts`
- Wrapper para Cloudflare Images (o Resizing API).

## Plan de Verificación

### Automated Tests
- [ ] Unit Test: `RevisionsService` crea entradas correctamente.
- [ ] Integration: `revert` restaura el contenido correcto.
- [ ] Integration: Upload sube archivo a bucket R2 mock.

### Manual Verification
- [ ] Crear post, editar 3 veces, verificar 3 revisiones.
- [ ] Programar post para dentro de 2 min, esperar Cron, verificar publicación.
- [ ] Subir imagen PNG, verificar que devuelve URL y thumbnail.
