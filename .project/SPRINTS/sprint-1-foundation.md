# Sprint: sprint-1-foundation

**Inicio:** 2026-01-31  
**Duración:** 2 semanas (Semanas 1-2)

## Goal
Configurar ambiente y mergear core systems (Auth, Users, Sites, Content, Media)

## Tasks

### Week 1
| Día | Focus | Status |
|-----|-------|--------|
| Día 1 | Setup (package.json, tsconfig, turbo, wrangler) | ✅ Completado |
| Día 2 | Feature Flags en KV | ✅ Completado |
| Día 3 | Port Auth System | ⏳ Pending |
| Día 4 | Port Users + Roles | ⏳ Pending |
| Día 5 | Port Tenant/Sites | ⏳ Pending |

### Week 2
| Día | Focus | Status |
|-----|-------|--------|
| Día 6 | Port Content (Posts/Pages) | ⏳ Pending |
| Día 7 | Port Media Management | ⏳ Pending |
| Día 8 | Tests y Feature Flags enable | ⏳ Pending |
| Día 9 | Code Review y Polish | ⏳ Pending |
| Día 10 | Sprint Review | ⏳ Pending |

## Definition of Done
- [ ] Todos los tests unitarios pasando (>90% coverage)
- [ ] Feature flags enabled: auth, users, sites, content, media
- [ ] API health check pasando
- [ ] Code review completado
- [ ] Documentación actualizada

## Daily Standup

| Día | Yesterday | Today | Blockers |
|-----|-----------|-------|----------|
| Vie 31 | FASE 0 completa | Setup configs | ✅ Ninguno |
| Sáb 1 | Setup completo | Feature Flags KV | ✅ Ninguno |
| Dom 2 | | | |
| Lun 3 | | | |
| Mar 4 | | | |
| Mié 5 | | | |
| Jue 6 | | | |
| Vie 7 | | | |

## Progress

```
Week 1: ████████░░░░░░░░░░░░░░░░░░░░░░  40% (2/5 días)
Week 2: ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  0%
Overall: ████░░░░░░░░░░░░░░░░░░░░░░░░░░░  20%
```

## Retrospective

### What went well
- Feature Flags system completo y funcional
- API endpoint /api/features creado

### What could improve
- 

### Action items
- 

## Archivos Modificados (Día 2)

| Archivo | Cambio |
|---------|--------|
| `packages/api/src/lib/features/index.ts` | +KV support, +enable/disable functions |
| `packages/api/src/routes/features.ts` | ✅ Nuevo endpoint /api/features |
| `packages/api/wrangler.toml` | +FEATURES_KV binding |

## API Endpoints Creados

```
GET  /api/features              → Lista todos los features
GET  /api/features/:name        → Status de un feature
POST /api/features/:name/enable → Habilita feature (admin)
DELETE /api/features/:name/enable → Deshabilita feature (admin)
```

## 🎯 Próxima Tarea (Día 3)

**Port Auth System**

```
- Revisar auth de ZIRO vs ZIRO-B
- Adaptar a estructura ZIRO-B
- Tests
```
