# AKIRA - WordPress Importer

> **⚠️ DESIGN SPECIFICATION**: Current implementation at 30% completion. This document describes the target architecture, not current reality.

Last Updated: Dec 2024

> "Absorbe. Normaliza. Evoluciona."

## Concepto

AKIRA es un sistema de dos partes diseñado para **absorber completamente** un sitio WordPress y transformarlo en ZIRO, sin dejar rastros de la estructura original.

```
┌─────────────────────────────────────────────────────────────────┐
│                     WORDPRESS SITE                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │Elementor │ │Gutenberg │ │  Divi    │ │  ACF     │  ...      │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘           │
│       │            │            │            │                  │
│       └────────────┴────────────┴────────────┘                  │
│                         │                                       │
│                    ┌────▼────┐                                  │
│                    │ AKIRA   │  ← Plugin WordPress              │
│                    │ PLUGIN  │                                  │
│                    └────┬────┘                                  │
└─────────────────────────┼───────────────────────────────────────┘
                          │ JSON Normalizado
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE WORKERS                           │
│                    ┌────────────┐                               │
│                    │   AKIRA    │                               │
│                    │   WORKER   │                               │
│                    └─────┬──────┘                               │
│                          │                                      │
│    ┌─────────────────────┼─────────────────────┐               │
│    ▼                     ▼                     ▼               │
│ ┌──────┐           ┌──────────┐          ┌─────────┐          │
│ │  D1  │           │    R2    │          │Vectorize│          │
│ │ Data │           │  Media   │          │ Search  │          │
│ └──────┘           └──────────┘          └─────────┘          │
└─────────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      ZIRO CMS                                   │
│                                                                 │
│   Contenido 100% nativo, sin rastros de WordPress               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Componentes

### 1. AKIRA Plugin (WordPress)

Plugin PHP que se instala en el WordPress origen.

```php
<?php
/**
 * Plugin Name: AKIRA - ZIRO Migration
 * Description: Absorbe tu WordPress hacia ZIRO
 * Version: 1.0.0
 */

class Akira_Extractor {
    
    // Detectores de builders
    private $detectors = [
        'elementor'   => Akira_Elementor_Detector::class,
        'gutenberg'   => Akira_Gutenberg_Detector::class,
        'divi'        => Akira_Divi_Detector::class,
        'wpbakery'    => Akira_WPBakery_Detector::class,
        'beaver'      => Akira_Beaver_Detector::class,
        'oxygen'      => Akira_Oxygen_Detector::class,
        'bricks'      => Akira_Bricks_Detector::class,
    ];
    
    // Extractores de plugins
    private $extractors = [
        'yoast'       => Akira_Yoast_Extractor::class,
        'rankmath'    => Akira_RankMath_Extractor::class,
        'acf'         => Akira_ACF_Extractor::class,
        'cf7'         => Akira_CF7_Extractor::class,
        'wpforms'     => Akira_WPForms_Extractor::class,
        'gravityforms'=> Akira_GravityForms_Extractor::class,
        'wpml'        => Akira_WPML_Extractor::class,
        'polylang'    => Akira_Polylang_Extractor::class,
    ];
    
    public function extract_all() {
        return [
            'site'        => $this->extract_site_config(),
            'users'       => $this->extract_users(),
            'posts'       => $this->extract_posts(),
            'pages'       => $this->extract_pages(),
            'media'       => $this->extract_media(),
            'taxonomies'  => $this->extract_taxonomies(),
            'menus'       => $this->extract_menus(),
            'widgets'     => $this->extract_widgets(),
            'options'     => $this->extract_options(),
            'translations'=> $this->extract_translations(),
            'seo'         => $this->extract_seo(),
            'forms'       => $this->extract_forms(),
            'redirects'   => $this->extract_redirects(),
        ];
    }
    
    // Extraer post con su builder específico
    public function extract_post($post_id) {
        $post = get_post($post_id);
        $builder = $this->detect_builder($post_id);
        
        return [
            'id'          => $post->ID,
            'type'        => $post->post_type,
            'slug'        => $post->post_name,
            'title'       => $post->post_title,
            'status'      => $this->map_status($post->post_status),
            'author'      => $this->extract_author($post->post_author),
            'created_at'  => $post->post_date_gmt,
            'updated_at'  => $post->post_modified_gmt,
            'excerpt'     => $post->post_excerpt,
            
            // Contenido normalizado (lo importante!)
            'content'     => $this->normalize_content($post_id, $builder),
            
            // Metadata
            'seo'         => $this->extract_post_seo($post_id),
            'featured'    => $this->extract_featured_image($post_id),
            'taxonomies'  => $this->extract_post_taxonomies($post_id),
            'custom_fields'=> $this->extract_custom_fields($post_id),
            'translations'=> $this->extract_post_translations($post_id),
            
            // Info de origen (para debugging, se borra después)
            '_source'     => [
                'builder'  => $builder,
                'plugins'  => $this->get_active_plugins(),
            ],
        ];
    }
    
    // Normalizar contenido de cualquier builder a ZiroNodes
    private function normalize_content($post_id, $builder) {
        $detector = $this->detectors[$builder] ?? null;
        
        if ($detector) {
            $instance = new $detector();
            return $instance->to_ziro_nodes($post_id);
        }
        
        // Fallback: HTML puro
        return $this->html_to_ziro_nodes(get_the_content(null, false, $post_id));
    }
}
```

### 2. Extractores de Builders

#### Elementor Extractor

```php
class Akira_Elementor_Detector {
    
    public function to_ziro_nodes($post_id) {
        $data = get_post_meta($post_id, '_elementor_data', true);
        $elements = json_decode($data, true);
        
        return $this->convert_elements($elements);
    }
    
    private function convert_elements($elements) {
        $nodes = [];
        
        foreach ($elements as $element) {
            $node = $this->convert_element($element);
            if ($node) {
                $nodes[] = $node;
            }
        }
        
        return $nodes;
    }
    
    private function convert_element($el) {
        $type = $el['elType'] ?? 'widget';
        $widget = $el['widgetType'] ?? null;
        
        // Mapeo de widgets Elementor → ZIRO
        $map = [
            'heading'     => 'heading',
            'text-editor' => 'richtext',
            'image'       => 'image',
            'video'       => 'video',
            'button'      => 'button',
            'icon'        => 'icon',
            'divider'     => 'divider',
            'spacer'      => 'spacer',
            'image-box'   => 'card',
            'icon-box'    => 'card',
            'image-gallery'=> 'gallery',
            'testimonial' => 'testimonial',
            'accordion'   => 'accordion',
            'tabs'        => 'tabs',
            'form'        => 'form',
            'nav-menu'    => 'navigation',
            'posts'       => 'postGrid',
            'call-to-action'=> 'cta',
            'price-table' => 'pricingTable',
            'counter'     => 'counter',
            'progress'    => 'progress',
            'google-maps' => 'map',
            'social-icons'=> 'socialLinks',
        ];
        
        if ($type === 'section' || $type === 'container') {
            return [
                'type' => 'section',
                'props' => $this->extract_section_props($el),
                'children' => $this->convert_elements($el['elements'] ?? []),
            ];
        }
        
        if ($type === 'column') {
            return [
                'type' => 'column',
                'props' => $this->extract_column_props($el),
                'children' => $this->convert_elements($el['elements'] ?? []),
            ];
        }
        
        // Widget específico
        $ziroType = $map[$widget] ?? 'html';
        $settings = $el['settings'] ?? [];
        
        return [
            'type' => $ziroType,
            'props' => $this->extract_widget_props($widget, $settings),
            'children' => [],
        ];
    }
    
    private function extract_widget_props($widget, $settings) {
        // Extrae y normaliza las props según el tipo
        switch ($widget) {
            case 'heading':
                return [
                    'text' => $settings['title'] ?? '',
                    'level' => (int)str_replace('h', '', $settings['header_size'] ?? 'h2'),
                    'alignment' => $settings['align'] ?? 'left',
                ];
                
            case 'text-editor':
                return [
                    'content' => $settings['editor'] ?? '',
                ];
                
            case 'image':
                return [
                    'src' => $settings['image']['url'] ?? '',
                    'alt' => $settings['image']['alt'] ?? '',
                    'size' => $settings['image_size'] ?? 'full',
                    'link' => $settings['link']['url'] ?? null,
                ];
                
            case 'button':
                return [
                    'text' => $settings['text'] ?? 'Click',
                    'url' => $settings['link']['url'] ?? '#',
                    'variant' => $this->map_button_variant($settings),
                    'size' => $settings['size'] ?? 'md',
                    'icon' => $settings['selected_icon']['value'] ?? null,
                ];
                
            // ... más widgets
            
            default:
                return $settings;
        }
    }
}
```

### 3. AKIRA Worker (Cloudflare)

```typescript
// packages/akira/src/worker.ts

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { PostsRepository, MediaRepository, TermsRepository } from '@ziro/database';

const akira = new Hono<{ Bindings: Env }>();

/**
 * POST /api/akira/absorb
 * Receive and process WordPress export
 */
akira.post('/absorb', async (c) => {
  const auth = c.req.header('X-Akira-Key');
  if (!auth || !(await verifyAkiraKey(auth, c.env))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const data = await c.req.json<WordPressExport>();
  const jobId = generateId('akira');

  // Queue absorption job
  await c.env.QUEUE.send({
    type: 'akira:absorb',
    jobId,
    data,
  });

  return c.json({
    success: true,
    jobId,
    message: 'Absorption started',
  });
});

/**
 * POST /api/akira/absorb/media
 * Stream media files from WordPress
 */
akira.post('/absorb/media', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File;
  const wpId = formData.get('wp_id') as string;
  const wpUrl = formData.get('wp_url') as string;

  // Upload to R2
  const r2Key = `media/${generateId()}${getExtension(file.name)}`;
  await c.env.R2.put(r2Key, file.stream(), {
    httpMetadata: { contentType: file.type },
    customMetadata: { wpId, wpUrl },
  });

  // Create media record
  const mediaRepo = new MediaRepository(c.env.DB);
  const media = await mediaRepo.create({
    filename: file.name,
    mimeType: file.type,
    size: file.size,
    r2Key,
  });

  return c.json({
    success: true,
    mediaId: media.id,
    url: `/media/${r2Key}`,
    // Map for content replacement
    mapping: { wpId, wpUrl, ziroId: media.id, ziroUrl: `/media/${r2Key}` },
  });
});

/**
 * Queue handler for absorption
 */
export async function processAbsorption(data: WordPressExport, env: Env) {
  const postsRepo = new PostsRepository(env.DB);
  const termsRepo = new TermsRepository(env.DB);
  
  // 1. Import taxonomies first
  const termMap = new Map<number, string>(); // WP ID → ZIRO ID
  for (const term of data.taxonomies) {
    const ziroTerm = await termsRepo.create({
      taxonomy: mapTaxonomy(term.taxonomy),
      name: term.name,
      slug: term.slug,
      description: term.description,
    });
    termMap.set(term.id, ziroTerm.id);
  }

  // 2. Import posts
  const postMap = new Map<number, string>();
  for (const post of data.posts) {
    // Clean content - remove all builder traces
    const cleanContent = cleanZiroNodes(post.content);
    
    const ziroPost = await postsRepo.create({
      type: mapPostType(post.type),
      slug: post.slug,
      title: post.title,
      content: cleanContent,
      excerpt: post.excerpt,
      status: post.status,
      authorId: 'default', // Map users separately
    });
    
    postMap.set(post.id, ziroPost.id);
    
    // Assign terms
    for (const termId of post.taxonomies) {
      const ziroTermId = termMap.get(termId);
      if (ziroTermId) {
        await termsRepo.assignToPost(ziroPost.id, ziroTermId);
      }
    }
  }

  // 3. Import translations
  for (const translation of data.translations) {
    const ziroPostId = postMap.get(translation.sourceId);
    if (ziroPostId) {
      await importTranslation(env, ziroPostId, translation);
    }
  }

  // 4. Clean up - remove any WordPress traces
  await cleanupWordPressTraces(env);
}

/**
 * Remove all WordPress traces from content
 */
function cleanZiroNodes(nodes: ZiroNode[]): ZiroNode[] {
  return nodes.map(node => {
    // Remove any wp-* classes
    if (node.props?.className) {
      node.props.className = node.props.className
        .split(' ')
        .filter(c => !c.startsWith('wp-') && !c.startsWith('elementor-'))
        .join(' ');
    }
    
    // Remove data-* attributes from WordPress
    const cleanProps = { ...node.props };
    Object.keys(cleanProps).forEach(key => {
      if (key.startsWith('data-elementor') || 
          key.startsWith('data-wp') ||
          key.startsWith('data-id')) {
        delete cleanProps[key];
      }
    });
    
    // Recursively clean children
    const cleanChildren = node.children ? cleanZiroNodes(node.children) : [];
    
    return {
      type: node.type,
      props: cleanProps,
      children: cleanChildren,
    };
  });
}
```

## Plugins Soportados

### Builders Visuales (Traducción Completa)
| Plugin | Status | Cobertura |
|--------|--------|-----------|
| Gutenberg | ✅ | 100% |
| Elementor | ✅ | 95% |
| Elementor Pro | ✅ | 90% |
| Divi | ✅ | 90% |
| WPBakery | ✅ | 85% |
| Beaver Builder | ✅ | 85% |
| Oxygen | ⏳ | 80% |
| Bricks | ⏳ | 80% |

### SEO (Migración de Datos)
| Plugin | Status | Datos |
|--------|--------|-------|
| Yoast SEO | ✅ | Meta, OG, Schema |
| RankMath | ✅ | Meta, OG, Schema |
| All in One SEO | ✅ | Meta, OG |
| SEOPress | ⏳ | Meta, OG |

### Forms (Traducción a ZIRO Forms)
| Plugin | Status |
|--------|--------|
| Contact Form 7 | ✅ |
| WPForms | ✅ |
| Gravity Forms | ⏳ |
| Ninja Forms | ⏳ |
| Formidable | ⏳ |

### Traducciones
| Plugin | Status |
|--------|--------|
| WPML | ✅ |
| Polylang | ✅ |
| TranslatePress | ⏳ |

### Custom Fields
| Plugin | Status |
|--------|--------|
| ACF | ✅ |
| Meta Box | ⏳ |
| Pods | ⏳ |
| Toolset | ⏳ |

## Flujo de Migración

```
1. Usuario instala AKIRA Plugin en WordPress
                    ↓
2. Plugin escanea el sitio y muestra preview
                    ↓
3. Usuario conecta con su cuenta ZIRO
                    ↓
4. AKIRA extrae y normaliza todo el contenido
                    ↓
5. Streaming de media hacia R2
                    ↓
6. Worker procesa y limpia datos
                    ↓
7. Contenido aparece en ZIRO Admin
                    ↓
8. Usuario revisa y ajusta
                    ↓
9. Redirecciones 301 automáticas
                    ↓
10. Sitio ZIRO en producción
```

## Principios de Diseño

1. **Zero Traces** - No queda rastro de WordPress en el output
2. **Semantic Translation** - No copiar HTML, traducir semánticamente
3. **Progressive Enhancement** - Mejorar mientras se migra
4. **Data Integrity** - Preservar 100% del contenido
5. **Reversible** - Siempre se puede volver atrás

## Timeline

- **Semana 1-2**: Core extraction (Posts, Pages, Media)
- **Semana 3-4**: Builder parsers (Elementor, Gutenberg, Divi)
- **Semana 5-6**: Plugin extractors (SEO, Forms, ACF)
- **Semana 7-8**: Translation import (WPML, Polylang)
- **Semana 9-10**: Polish, edge cases, testing
