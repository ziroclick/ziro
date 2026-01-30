# ZIRO Page System - Arquitectura de Páginas Modulares

## Concepto

Cada página se compone de 3 partes separadas:
- **Header**: Navegación, logo, CTA
- **Body**: Contenido principal con bloques embebibles
- **Footer**: Links, contacto, legal

## Estructura de Datos

```typescript
interface Page {
  id: string;
  slug: string;
  title: string;
  
  // Layout
  layout: 'default' | 'landing' | 'minimal' | 'custom';
  headerVariant: string;  // Ref a header template
  footerVariant: string;  // Ref a footer template
  
  // Body content (ZiroNode blocks)
  content: ZiroNode[];
  
  // SEO
  seo: PageSEO;
}

interface ZiroNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children?: ZiroNode[];
}
```

## Bloques Embebibles

### Bloques Estáticos
| Tipo | Descripción | Props |
|------|-------------|-------|
| `ziro:heading` | Título | level, content |
| `ziro:paragraph` | Párrafo | content |
| `ziro:image` | Imagen | src, alt, size |
| `ziro:video` | Video | src, poster |
| `ziro:cta` | Call to action | text, url, style |

### Bloques Dinámicos (conectan con datos)
| Tipo | Descripción | Props |
|------|-------------|-------|
| `ziro:contact-form` | Formulario contacto | formId, fields |
| `ziro:events-list` | Lista de eventos | filter, limit, layout |
| `ziro:products-grid` | Grid de productos | filter, limit, columns |
| `ziro:services-cards` | Cards de servicios | serviceIds, layout |
| `ziro:testimonials` | Testimonios | limit, style |
| `ziro:newsletter` | Suscripción | title, cta |
| `ziro:social-feed` | Feed redes sociales | platforms, limit |

## Ejemplo: Página de Contacto

```json
{
  "id": "contact-page",
  "slug": "contacto",
  "title": "Contáctanos",
  "layout": "default",
  "headerVariant": "main",
  "footerVariant": "main",
  "content": [
    {
      "type": "ziro:section",
      "props": { "padding": "lg", "background": "light" },
      "children": [
        {
          "type": "ziro:heading",
          "props": { "level": 1, "content": "¿Cómo podemos ayudarte?" }
        },
        {
          "type": "ziro:contact-form",
          "props": { 
            "formId": "contact-main",
            "fields": ["name", "email", "phone", "message"],
            "submitText": "Enviar mensaje"
          }
        }
      ]
    },
    {
      "type": "ziro:section",
      "props": { "padding": "lg", "background": "gray" },
      "children": [
        {
          "type": "ziro:heading",
          "props": { "level": 2, "content": "Nuestros Servicios" }
        },
        {
          "type": "ziro:services-cards",
          "props": { 
            "filter": { "featured": true },
            "limit": 3,
            "layout": "grid-3"
          }
        }
      ]
    }
  ]
}
```

## Renderizado

### Server-Side (SEO)
```typescript
// packages/api/src/routes/render.ts
app.get('/render/:slug', async (c) => {
  const page = await pagesRepo.findBySlug(slug);
  const html = await renderPage(page, {
    header: await getHeader(page.headerVariant),
    footer: await getFooter(page.footerVariant),
  });
  return c.html(html);
});
```

### Client-Side (SvelteKit)
```svelte
<!-- apps/web/src/routes/[slug]/+page.svelte -->
<script>
  import { renderBlock } from '$lib/blocks';
  export let data;
</script>

<Header variant={data.page.headerVariant} />

<main>
  {#each data.page.content as block}
    <svelte:component this={renderBlock(block.type)} {...block.props} />
  {/each}
</main>

<Footer variant={data.page.footerVariant} />
```

## Templates Pre-diseñados

### Headers
- `main`: Logo + Nav + CTA
- `minimal`: Solo logo
- `transparent`: Transparente sobre hero
- `centered`: Logo centrado

### Footers
- `main`: 4 columnas + social + legal
- `minimal`: Copyright + links básicos
- `newsletter`: Con form de suscripción

### Páginas Starter
- `home`: Hero + Features + CTA
- `about`: Historia + Team + Values
- `contact`: Form + Map + Info
- `services`: Grid de servicios
- `events`: Calendario + Lista
- `products`: Catálogo + Filtros

## Flujo de Creación

1. Usuario crea página → Elige template
2. Sistema pre-llena con bloques
3. Usuario puede:
   - Reordenar bloques (drag & drop)
   - Añadir nuevos bloques
   - Editar props de cada bloque
   - Conectar bloques dinámicos a datos
4. Preview en tiempo real
5. Publicar
