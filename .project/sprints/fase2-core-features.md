# FASE 2: Core Features Backend

> 🎯 Objetivo: Features de edición avanzada con Templates, Widgets, AI/MCP

## Dependencia
- Requiere: FASE 1 completada (ADECRA Golden)

---

## Sprint 2.1: Template System (3-4 días)

### Schema
```sql
CREATE TABLE templates (
  id TEXT PRIMARY KEY,
  organization_id TEXT,  -- NULL = global template
  vertical TEXT,         -- 'association', 'restaurant', 'clinic'
  name TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  content TEXT NOT NULL, -- JSON ZiroNode[]
  category TEXT,         -- 'landing', 'about', 'services', 'contact'
  is_premium BOOLEAN DEFAULT false,
  created_at TEXT,
  updated_at TEXT
);
```

### API Endpoints
- `GET /api/templates` - List (filter by vertical/category)
- `GET /api/templates/:id` - Single
- `POST /api/templates` - Create (admin)
- `POST /api/templates/:id/clone` - Clone to new page

### Tareas
- [ ] Crear migración `templates` table
- [ ] Crear `TemplatesRepository`
- [ ] Crear API routes
- [ ] Seed templates iniciales (10-15)

---

## Sprint 2.2: Widget Library (3-4 días)

### Widgets Core
| Widget | Props |
|--------|-------|
| Hero | title, subtitle, image, cta |
| Features | items[{icon, title, desc}] |
| FAQ | items[{question, answer}] |
| CTA | title, button, background |
| Gallery | images[], layout |
| Testimonials | items[{quote, author, image}] |
| Contact | title, fields[], submitTo |
| Pricing | plans[{name, price, features}] |

### Tareas
- [ ] Widget definitions JSON Schema
- [ ] Widget registry en API
- [ ] Widget renderer components (Svelte)
- [ ] Widget picker modal en Page Editor
- [ ] Prop editor panel

---

## Sprint 2.3: AI Page Editor + MCP (4-5 días)

### MCP Server
```typescript
// Herramientas MCP para ZIRO
- ziro_list_pages
- ziro_get_page
- ziro_update_section
- ziro_add_widget
- ziro_remove_widget
- ziro_generate_content
```

### AI Assistant Features
- [ ] "Agregar sección de servicios"
- [ ] "Cambiar el título del hero"
- [ ] "Generar contenido para FAQ de clínica"
- [ ] "Agregar testimonios"

### Tareas
- [ ] MCP Server standalone (`packages/mcp-server`)
- [ ] Integrar en Page Editor UI
- [ ] Prompt templates por acción
- [ ] Context awareness (vertical, page type)

---

## Sprint 2.4: Vertical Profiles (2-3 días)

### Config por Vertical
```typescript
interface VerticalProfile {
  id: string;                    // 'association', 'restaurant'
  name: string;
  defaultTemplates: string[];    // Template IDs
  recommendedWidgets: string[];  // Widget types
  colorPalettes: ColorPalette[];
  sampleContent: Record<string, string>;
}
```

### Verticales Iniciales
1. Association (ADECRA-like)
2. Restaurant
3. Clinic/Medical
4. Real Estate
5. Agency/Services

### Tareas
- [ ] Vertical profiles config file
- [ ] Vertical selector en onboarding
- [ ] Auto-apply templates on org creation
- [ ] Vertical-specific AI prompts

---

*Actualizado: 2025-12-30*
