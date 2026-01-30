# ZIRO Native Plugins - Top 40-50 WordPress Equivalents

> Built-in, no plugins necesarios.

## Filosofía

En WordPress necesitas plugins para todo. En ZIRO, las funcionalidades más comunes son **nativas**.

**Regla de inclusión:**
- ¿Lo usa el 30%+ de sitios WordPress? → Nativo
- ¿Es esencial para un sitio moderno? → Nativo
- ¿Es complejo de implementar bien? → Nativo

## Matriz de Plugins

### 1. SEO & Analytics

| WordPress Plugin | Installs | ZIRO Equivalent | Status |
|-----------------|----------|-----------------|--------|
| Yoast SEO | 5M+ | `@ziro/seo` | ✅ Nativo |
| RankMath | 2M+ | `@ziro/seo` | ✅ Nativo |
| Google Analytics | 3M+ | `@ziro/analytics` | ✅ Nativo |
| MonsterInsights | 3M+ | `@ziro/analytics` | ✅ Nativo |
| All in One SEO | 2M+ | `@ziro/seo` | ✅ Nativo |
| Redirection | 2M+ | `@ziro/redirects` | ✅ Nativo |
| Schema Pro | 500K | `@ziro/seo` | ✅ Nativo |

### 2. Performance & Cache

| WordPress Plugin | ZIRO Equivalent | Notas |
|-----------------|-----------------|-------|
| WP Rocket | N/A | Cloudflare Cache nativo |
| W3 Total Cache | N/A | No necesario (edge) |
| LiteSpeed Cache | N/A | No necesario |
| Autoptimize | N/A | Build optimizado |
| WP Super Cache | N/A | Cloudflare |
| Smush | `@ziro/media` | Image optimization incluido |
| ShortPixel | `@ziro/media` | Image optimization incluido |
| Imagify | `@ziro/media` | Image optimization incluido |

### 3. Security

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| Wordfence | N/A | Cloudflare WAF nativo |
| Sucuri | N/A | Cloudflare protección |
| iThemes Security | N/A | Auth nativo + Turnstile |
| Limit Login Attempts | `@ziro/auth` | Rate limiting nativo |
| Akismet | `@ziro/forms` | Turnstile spam protection |
| reCAPTCHA | `@ziro/forms` | Turnstile (mejor) |

### 4. Forms & Contact

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| Contact Form 7 | `@ziro/forms` | ✅ Nativo |
| WPForms | `@ziro/forms` | ✅ Nativo |
| Gravity Forms | `@ziro/forms` | ✅ Nativo |
| Ninja Forms | `@ziro/forms` | ✅ Nativo |
| Formidable | `@ziro/forms` | ✅ Nativo |

### 5. Content & Media

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| ACF | `@ziro/fields` | ✅ Nativo |
| Elementor | `@ziro/builder` | ✅ Nativo |
| Gutenberg | `@ziro/builder` | ✅ Nativo |
| Classic Editor | N/A | Builder moderno |
| WP Media Folders | `@ziro/media` | ✅ Nativo |
| FileBird | `@ziro/media` | ✅ Nativo |
| Enable Media Replace | `@ziro/media` | ✅ Nativo |
| Regenerate Thumbnails | `@ziro/media` | Automático |

### 6. Multilingual

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| WPML | `@ziro/i18n` | ✅ Nativo (mejor) |
| Polylang | `@ziro/i18n` | ✅ Nativo |
| TranslatePress | `@ziro/i18n` | ✅ Nativo |
| Weglot | `@ziro/i18n` | ✅ Nativo + AI |

### 7. Social & Sharing

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| Social Warfare | `@ziro/social` | ✅ Nativo |
| AddToAny | `@ziro/social` | ✅ Nativo |
| Monarch | `@ziro/social` | ✅ Nativo |
| Jetpack Social | `@ziro/social` | ✅ Nativo |

### 8. Backup & Maintenance

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| UpdraftPlus | N/A | D1 + R2 backups automáticos |
| BackupBuddy | N/A | Cloudflare managed |
| Duplicator | N/A | Git-based deployments |
| WP Migrate | N/A | AKIRA migración |

### 9. Navigation & Structure

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| Max Mega Menu | `@ziro/navigation` | ✅ Nativo |
| Yoast Breadcrumbs | `@ziro/seo` | ✅ Nativo |
| Table of Contents | `@ziro/content` | ✅ Nativo |
| Yoast Duplicate Post | `@ziro/posts` | ✅ Nativo |

### 10. Admin & UX

| WordPress Plugin | ZIRO Equivalent | Status |
|-----------------|-----------------|--------|
| User Role Editor | `@ziro/users` | ✅ Nativo |
| Admin Columns | `@ziro/admin` | ✅ Nativo |
| Disable Comments | `@ziro/settings` | ✅ Nativo |
| PublishPress | `@ziro/workflow` | ✅ Nativo |

---

## Detalle de Módulos Nativos

### @ziro/seo
```typescript
// Configuración automática de SEO
interface SeoConfig {
  // Meta tags
  titleTemplate: string;      // '%s | Mi Sitio'
  defaultDescription: string;
  
  // Social
  openGraph: {
    defaultImage: string;
    siteName: string;
  };
  twitter: {
    handle: string;
    cardType: 'summary' | 'summary_large_image';
  };
  
  // Technical
  robots: {
    index: boolean;
    follow: boolean;
  };
  canonical: boolean;
  hreflang: boolean;
  
  // Schema
  organization: {
    name: string;
    logo: string;
    sameAs: string[];  // Social profiles
  };
  
  // GEO-SEO (para LLMs)
  geoConfig: {
    enableLLMOptimization: boolean;
    structuredData: boolean;
    faqSchema: boolean;
    howToSchema: boolean;
  };
}

// API
GET  /api/seo/config
PUT  /api/seo/config
GET  /api/posts/:id/seo
PUT  /api/posts/:id/seo
POST /api/seo/analyze        // AI analysis
GET  /api/seo/sitemap.xml
GET  /api/seo/robots.txt
```

### @ziro/forms
```typescript
interface FormBuilder {
  // Drag & drop builder
  fields: FormField[];
  
  // Validación
  validation: ValidationRule[];
  
  // Anti-spam
  protection: 'turnstile' | 'honeypot' | 'both';
  
  // Acciones
  actions: FormAction[];  // email, webhook, store
  
  // Styling
  theme: 'default' | 'minimal' | 'bordered';
}

type FormField = 
  | TextField
  | EmailField
  | TextareaField
  | SelectField
  | CheckboxField
  | RadioField
  | FileField
  | DateField
  | PhoneField
  | NumberField
  | HiddenField;

// Submissions stored in D1
GET  /api/forms
POST /api/forms
GET  /api/forms/:id/submissions
```

### @ziro/i18n
```typescript
// Ver docs/I18N.md para detalles completos
interface I18nModule {
  // Configuración
  locales: LocaleConfig[];
  defaultLocale: string;
  urlStrategy: 'subdirectory' | 'subdomain';
  
  // Traducción
  translatePost(postId: string, targetLocale: string): Promise<void>;
  translateWithAI(postId: string, targetLocale: string): Promise<void>;
  
  // Strings
  t(key: string, params?: Record<string, string>): string;
  
  // Detección
  detectLocale(request: Request): string;
}
```

### @ziro/media
```typescript
interface MediaModule {
  // Upload con optimización automática
  upload(file: File): Promise<Media>;
  
  // Optimización
  optimize(mediaId: string, options: OptimizeOptions): Promise<void>;
  
  // Variantes automáticas
  variants: {
    thumbnail: { width: 150, height: 150 };
    medium: { width: 300, height: 300 };
    large: { width: 1024, height: 1024 };
    webp: boolean;
    avif: boolean;
  };
  
  // Carpetas
  folders: MediaFolder[];
  
  // Búsqueda
  search(query: string): Promise<Media[]>;
}
```

### @ziro/fields (ACF equivalent)
```typescript
// Custom fields sin plugins
interface FieldGroup {
  id: string;
  title: string;
  location: FieldLocation[];  // post_type, template, etc.
  fields: CustomField[];
}

type CustomField =
  | { type: 'text'; ... }
  | { type: 'textarea'; ... }
  | { type: 'number'; ... }
  | { type: 'email'; ... }
  | { type: 'url'; ... }
  | { type: 'password'; ... }
  | { type: 'wysiwyg'; ... }
  | { type: 'image'; ... }
  | { type: 'file'; ... }
  | { type: 'gallery'; ... }
  | { type: 'select'; ... }
  | { type: 'checkbox'; ... }
  | { type: 'radio'; ... }
  | { type: 'true_false'; ... }
  | { type: 'date_picker'; ... }
  | { type: 'color_picker'; ... }
  | { type: 'relationship'; ... }
  | { type: 'repeater'; ... }
  | { type: 'flexible_content'; ... }
  | { type: 'group'; ... };
```

### @ziro/analytics
```typescript
interface AnalyticsModule {
  // Cloudflare Analytics nativo
  pageViews: number;
  uniqueVisitors: number;
  
  // Custom events (KV-based)
  trackEvent(name: string, data?: Record<string, unknown>): void;
  
  // Dashboard data
  getStats(range: DateRange): Promise<AnalyticsData>;
  
  // Real-time (Workers Analytics Engine)
  realtime: {
    activeUsers: number;
    topPages: PageStats[];
  };
}
```

---

## Plugins NO incluidos (por diseño)

| Plugin | Razón |
|--------|-------|
| WooCommerce | E-commerce diferido a v2 |
| bbPress | Foros out of scope |
| BuddyPress | Social network out of scope |
| LMS plugins | Cursos out of scope |
| Booking plugins | Reservas out of scope |
| Membership | Membresías v2 |
| Popups | Invasivo, no recomendado |

---

## Resumen

**WordPress:** ~50 plugins típicos = ~500MB, conflictos, updates constantes

**ZIRO:** 0 plugins, todo nativo, ~5MB total, cero conflictos

| Métrica | WordPress | ZIRO |
|---------|-----------|------|
| Plugins necesarios | 20-50 | 0 |
| Tamaño | 200-500MB | ~5MB |
| Updates/mes | 10-30 | 0 (auto) |
| Conflictos | Frecuentes | Ninguno |
| Seguridad | Vulnerable | Cloudflare |
| Velocidad | 2-5s TTFB | <50ms TTFB |
