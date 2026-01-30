# ZIRO CMS - WordPress Translator

## Visión General

El Translator es el corazón de la migración WordPress → ZIRO. Convierte cualquier sitio WordPress en un site ZIRO nativo, preservando contenido, estructura y diseño.

## Arquitectura del Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                    TRANSLATION PIPELINE                          │
└─────────────────────────────────────────────────────────────────┘

WordPress Site
      │
      ▼
┌─────────────┐
│ WP Export   │  Plugin ZIRO en WordPress genera export
│ Plugin      │  completo con toda la metadata
└─────────────┘
      │
      ▼
┌─────────────┐
│ Upload      │  Usuario sube archivo o conecta via API
└─────────────┘
      │
      ▼
┌─────────────┐
│ Parser      │  Parsea XML/JSON del export
│ Core        │  Extrae posts, meta, options, media URLs
└─────────────┘
      │
      ▼
┌─────────────┐
│ Builder     │  Detecta qué builder usa cada post
│ Detector    │  (Gutenberg, Elementor, Divi, etc.)
└─────────────┘
      │
      ▼
┌─────────────┐
│ Builder     │  Parser específico por builder
│ Parsers     │  Convierte a AST intermedio
└─────────────┘
      │
      ▼
┌─────────────┐
│ AST         │  Normaliza y valida el AST
│ Processor   │  Resuelve referencias, limpia datos
└─────────────┘
      │
      ▼
┌─────────────┐
│ ZIRO        │  Genera componentes ZIRO finales
│ Emitter     │  
└─────────────┘
      │
      ▼
┌─────────────┐
│ Media       │  Descarga imágenes/archivos
│ Processor   │  Sube a R2, actualiza URLs
└─────────────┘
      │
      ▼
┌─────────────┐
│ DB Writer   │  Inserta en D1
└─────────────┘
```

## Formatos de Entrada Soportados

### 1. WordPress Export XML (WXR)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>My Site</title>
    <item>
      <title>Hello World</title>
      <wp:post_type>post</wp:post_type>
      <content:encoded><![CDATA[...]]></content:encoded>
      <wp:postmeta>
        <wp:meta_key>_elementor_data</wp:meta_key>
        <wp:meta_value><![CDATA[...]]></wp:meta_value>
      </wp:postmeta>
    </item>
  </channel>
</rss>
```

### 2. ZIRO Export JSON (nuestro plugin)
```json
{
  "version": "1.0",
  "site": {
    "name": "My Site",
    "url": "https://example.com"
  },
  "posts": [...],
  "media": [...],
  "options": {...},
  "menus": [...],
  "users": [...]
}
```

## Builder Parsers

### Gutenberg (WordPress 5+)

**Input**:
```html
<!-- wp:heading {"level":2} -->
<h2 class="wp-block-heading">Welcome</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Hello world</p>
<!-- /wp:paragraph -->

<!-- wp:image {"id":123,"sizeSlug":"large"} -->
<figure class="wp-block-image size-large">
  <img src="https://example.com/image.jpg" alt=""/>
</figure>
<!-- /wp:image -->
```

**Output AST**:
```json
{
  "type": "ziro:container",
  "children": [
    {
      "type": "ziro:heading",
      "props": { "level": 2, "content": "Welcome" }
    },
    {
      "type": "ziro:paragraph",
      "props": { "content": "Hello world" }
    },
    {
      "type": "ziro:image",
      "props": {
        "src": "r2://media/image.jpg",
        "alt": "",
        "size": "large"
      }
    }
  ]
}
```

### Elementor

**Input** (de `_elementor_data` meta):
```json
[
  {
    "elType": "section",
    "settings": {
      "layout": "boxed",
      "gap": "default"
    },
    "elements": [
      {
        "elType": "column",
        "settings": { "width": "50" },
        "elements": [
          {
            "elType": "widget",
            "widgetType": "heading",
            "settings": {
              "title": "Hello",
              "header_size": "h2"
            }
          }
        ]
      }
    ]
  }
]
```

**Output AST**:
```json
{
  "type": "ziro:section",
  "props": { "layout": "boxed", "gap": "default" },
  "children": [
    {
      "type": "ziro:column",
      "props": { "width": "50%" },
      "children": [
        {
          "type": "ziro:heading",
          "props": { "level": 2, "content": "Hello" }
        }
      ]
    }
  ]
}
```

### Divi

**Input** (shortcodes):
```
[et_pb_section fb_built="1"]
  [et_pb_row]
    [et_pb_column type="4_4"]
      [et_pb_text]
        <h2>Hello</h2>
        <p>World</p>
      [/et_pb_text]
    [/et_pb_column]
  [/et_pb_row]
[/et_pb_section]
```

**Output AST**:
```json
{
  "type": "ziro:section",
  "children": [
    {
      "type": "ziro:row",
      "children": [
        {
          "type": "ziro:column",
          "props": { "width": "100%" },
          "children": [
            {
              "type": "ziro:richtext",
              "props": {
                "content": "<h2>Hello</h2><p>World</p>"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

### WPBakery (Visual Composer)

**Input**:
```
[vc_row][vc_column width="1/2"]
  [vc_column_text]Hello[/vc_column_text]
[/vc_column][/vc_row]
```

### Classic (HTML puro)

**Input**:
```html
<h2>Hello</h2>
<p>This is <strong>bold</strong> text.</p>
<img src="image.jpg" alt="test">
```

**Output**: Preservado como `ziro:richtext` con HTML sanitizado.

## Mapeo de Widgets

### Elementor → ZIRO

| Elementor Widget | ZIRO Component |
|------------------|----------------|
| heading | ziro:heading |
| text-editor | ziro:richtext |
| image | ziro:image |
| video | ziro:video |
| button | ziro:button |
| icon | ziro:icon |
| divider | ziro:divider |
| spacer | ziro:spacer |
| google-maps | ziro:map |
| icon-box | ziro:card |
| image-box | ziro:card |
| testimonial | ziro:testimonial |
| accordion | ziro:accordion |
| tabs | ziro:tabs |
| toggle | ziro:accordion |
| social-icons | ziro:social |
| counter | ziro:counter |
| progress | ziro:progress |
| form | ziro:form |
| posts | ziro:posts-grid |
| portfolio | ziro:gallery |

### Gutenberg Blocks → ZIRO

| Gutenberg Block | ZIRO Component |
|-----------------|----------------|
| core/paragraph | ziro:paragraph |
| core/heading | ziro:heading |
| core/image | ziro:image |
| core/gallery | ziro:gallery |
| core/list | ziro:list |
| core/quote | ziro:quote |
| core/code | ziro:code |
| core/table | ziro:table |
| core/buttons | ziro:buttons |
| core/columns | ziro:columns |
| core/group | ziro:group |
| core/cover | ziro:cover |
| core/media-text | ziro:media-text |
| core/embed | ziro:embed |

## Manejo de Estilos

### Inline Styles
Los estilos inline se convierten a props del componente:

```json
// Input: style="color: red; font-size: 24px;"
// Output:
{
  "props": {
    "styles": {
      "color": "#ff0000",
      "fontSize": "24px"
    }
  }
}
```

### CSS Classes
Las clases de utilidad se mapean a props:

```json
// Input: class="text-center mt-5 has-large-font-size"
// Output:
{
  "props": {
    "align": "center",
    "marginTop": "5",
    "size": "large"
  }
}
```

### Custom CSS
El CSS custom se preserva en un campo especial:

```json
{
  "props": {
    "customCSS": ".my-class { background: blue; }"
  }
}
```

## Manejo de Media

### Pipeline de Media

```
1. Extraer URLs de media del contenido
2. Crear cola de descargas
3. Descargar en paralelo (5 concurrentes)
4. Optimizar si es imagen (resize, compress)
5. Subir a R2
6. Actualizar referencias en AST
7. Crear registros en tabla media
```

### Transformación de URLs

```typescript
// Original
"https://example.com/wp-content/uploads/2024/01/image.jpg"

// Después
"r2://ziro-media/sites/abc123/media/images/image-123456.jpg"

// URL pública
"https://media.ziro.dev/sites/abc123/media/images/image-123456.jpg"
```

## Validación y Errores

### Niveles de Severidad

```typescript
enum Severity {
  INFO = 'info',       // Informativo
  WARNING = 'warning', // Degradación menor
  ERROR = 'error',     // Requiere atención
  CRITICAL = 'critical' // Bloquea importación
}
```

### Tipos de Validación

1. **Estructura**: AST bien formado
2. **Referencias**: IDs y URLs válidos
3. **Seguridad**: HTML sanitizado
4. **Completitud**: Campos requeridos

### Reporte de Importación

```json
{
  "status": "completed_with_warnings",
  "stats": {
    "posts": { "total": 50, "imported": 48, "failed": 2 },
    "media": { "total": 200, "imported": 195, "failed": 5 },
    "duration": "2m 34s"
  },
  "issues": [
    {
      "severity": "warning",
      "type": "unsupported_widget",
      "message": "Widget 'custom-addon' no tiene equivalente, convertido a HTML",
      "context": { "postId": 123, "widgetType": "custom-addon" }
    }
  ]
}
```

## Extensibilidad

### Custom Parser

```typescript
// packages/translator/parsers/custom.ts
import { Parser, BuilderType, ASTNode } from '../types';

export const customParser: Parser = {
  name: 'my-custom-builder',
  
  detect(content: string, meta: Record<string, string>): boolean {
    return !!meta['_my_builder_data'];
  },
  
  parse(content: string, meta: Record<string, string>): ASTNode {
    const data = JSON.parse(meta['_my_builder_data']);
    // ... conversión a AST
    return ast;
  }
};

// Registrar
translator.registerParser(customParser);
```

### Custom Widget Mapper

```typescript
// Mapear widget custom a componente ZIRO
translator.registerWidgetMapper('my-widget', (widget) => {
  return {
    type: 'ziro:card',
    props: {
      title: widget.settings.title,
      content: widget.settings.description
    }
  };
});
```

## Fallback Strategy

Cuando no podemos traducir algo:

1. **Widget desconocido** → Renderizar como HTML en `ziro:richtext`
2. **Estilo no soportado** → Preservar en `customCSS`
3. **Media inaccesible** → Marcar como warning, usar placeholder
4. **Estructura corrupta** → Intentar recovery, o skip con error

```typescript
// Fallback genérico
function fallbackToHTML(node: unknown): ASTNode {
  return {
    type: 'ziro:richtext',
    props: {
      content: renderToHTML(node)
    },
    meta: {
      source: 'fallback',
      original: node
    }
  };
}
```
