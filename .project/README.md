# 📋 ZIRO Project Management

> Sistema de gestión de proyecto para seguimiento de sprints, tareas y estado en tiempo real.

## 📁 Estructura

```
.project/
├── README.md           # Este archivo - guía del sistema
├── STATE.md            # 🔴 Estado actual del proyecto (fuente de verdad)
├── ROADMAP.md          # Roadmap de alto nivel con milestones
├── BACKLOG.md          # Ideas y tareas sin asignar a sprint
├── sprints/
│   ├── SPRINT-01.md    # Sprint actual: Seguridad Crítica
│   ├── SPRINT-02.md    # Sprint 2: Backend Core
│   └── ...
└── archive/
    └── (sprints completados)
```

## 🚦 Cómo Usar Este Sistema

### Para el AI (Claude/Gemini):
1. **SIEMPRE** lee `STATE.md` primero para entender el contexto actual
2. Actualiza `STATE.md` después de cada cambio significativo
3. Marca tareas como `[x]` cuando se completen
4. Mueve tareas entre sprints según prioridad

### Para el Desarrollador:
1. Revisa `STATE.md` para ver el progreso
2. Los sprints están en `sprints/SPRINT-XX.md`
3. Añade ideas a `BACKLOG.md`

## 📊 Convenciones

### Estados de Tareas
- `[ ]` - Pendiente
- `[/]` - En progreso
- `[x]` - Completado
- `[!]` - Bloqueado (requiere acción externa)

### Prioridades
- 🔴 **P0** - Crítico (seguridad, bloquea todo)
- 🟠 **P1** - Alta (funcionalidad core)
- 🟡 **P2** - Media (mejoras importantes)
- 🟢 **P3** - Baja (nice to have)

### Etiquetas
- `[SEC]` - Seguridad
- `[API]` - Backend/API
- `[UI]` - Frontend/Admin
- `[DB]` - Base de datos
- `[QA]` - Testing
- `[DOCS]` - Documentación

## 📈 Métricas

Para métricas y progreso actual, ver **STATE.md** (fuente de verdad).

---

*Última actualización: ver `STATE.md`*
