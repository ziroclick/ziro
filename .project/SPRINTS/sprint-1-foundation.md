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
| Día 3 | Port Auth System | ✅ Completado |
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
| Dom 2 | Feature Flags done | Auth System | ✅ Ninguno |
| Lun 3 | | | |
| Mar 4 | | | |
| Mié 5 | | | |
| Jue 6 | | | |
| Vie 7 | | | |

## Progress

```
Week 1: ██████████░░░░░░░░░░░░░░░░░░░░░  60% (3/5 días)
Week 2: ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  0%
Overall: ████████░░░░░░░░░░░░░░░░░░░░░░░░  30%
```

## Archivos Modificados (Día 3)

| Archivo | Cambio |
|---------|--------|
| `packages/api/src/routes/auth.ts` | Sistema Magic Link completo |
| `packages/database/src/repositories/auth.ts` | AuthRepository nuevo |
| `packages/api/src/middleware/auth.ts` | +signJWT, +verifyJWT exports |

## API Endpoints Auth

```
POST /api/auth/magic-link   → Enviar magic link
POST /api/auth/verify       → Verificar y obtener JWT
GET  /api/auth/me           → Usuario actual
POST /api/auth/logout       → Cerrar sesión
```

## 🎯 Próxima Tarea (Día 4)

**Port Users + Roles**

```
- Verificar UsersRepository existente
- Simplificar si es necesario
- Tests
```
