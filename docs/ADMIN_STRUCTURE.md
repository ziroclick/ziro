# ZIRO Admin - Estructura Completa

> WordPress tiene ~15 secciones desorganizadas. ZIRO tiene 6 secciones claras con todo integrado.

## Comparación: WordPress vs ZIRO

### WordPress (Caótico)
```
├── Dashboard
├── Posts
├── Media
├── Pages
├── Comments
├── Appearance
│   ├── Themes
│   ├── Customize
│   ├── Widgets
│   ├── Menus
│   ├── Theme Editor
├── Plugins
│   ├── Installed
│   ├── Add New
│   ├── Editor
├── Users
│   ├── All Users
│   ├── Add New
│   ├── Profile
├── Tools
│   ├── Available Tools
│   ├── Import
│   ├── Export
│   ├── Site Health
│   ├── Export Personal Data
│   ├── Erase Personal Data
├── Settings
│   ├── General
│   ├── Writing
│   ├── Reading
│   ├── Discussion
│   ├── Media
│   ├── Permalinks
│   ├── Privacy
+ 20-50 plugins añadiendo sus propios menús
```

### ZIRO (Organizado)
```
├── 🏠 Dashboard
│   ├── Overview (stats, quick actions)
│   ├── Activity Feed
│   └── Site Health
│
├── 📝 Content
│   ├── Posts (blog posts)
│   ├── Pages (static pages)
│   ├── Media Library
│   ├── Comments
│   ├── Categories
│   ├── Tags
│   └── Custom Post Types (dinámico)
│
├── 🎨 Design
│   ├── Theme Settings
│   ├── Site Editor (visual)
│   ├── Navigation / Menus
│   ├── Widgets
│   └── Custom CSS
│
├── 🔧 Tools
│   ├── SEO (Yoast/RankMath built-in)
│   ├── Forms (contact forms)
│   ├── Redirects (301/302)
│   ├── Analytics
│   ├── Import (AKIRA - WordPress migration)
│   ├── Export
│   └── AI Assistant
│
├── 🌐 Languages (i18n)
│   ├── Manage Languages
│   ├── Translations
│   ├── String Editor
│   └── AI Translate
│
├── ⚙️ Settings
│   ├── General
│   ├── Reading / Writing
│   ├── Security
│   ├── Users & Roles
│   ├── Performance
│   ├── Email
│   ├── Integrations (APIs)
│   └── Advanced
```

---

## Detalle de Cada Sección

### 1. 🏠 Dashboard

| Página | WordPress Equiv. | Mejora ZIRO |
|--------|-----------------|-------------|
| **Overview** | Dashboard | Stats visuales + quick actions integrados |
| **Activity** | - | Feed unificado de cambios |
| **Site Health** | Tools > Site Health | Más visible, automático |

**Componentes:**
- Stats Cards (posts, views, storage, users)
- Recent Activity Timeline
- Quick Actions Grid
- Site Health Score
- Upcoming Scheduled Posts
- Draft Posts

---

### 2. 📝 Content

| Página | WordPress Equiv. | Mejora ZIRO |
|--------|-----------------|-------------|
| **Posts** | Posts | Filtros avanzados, bulk edit mejorado |
| **Pages** | Pages | Drag & drop reorder |
| **Media** | Media Library | Folders, search AI, image editor |
| **Comments** | Comments | Spam auto-filter (Turnstile) |
| **Categories** | Categories | Tree view, drag reorder |
| **Tags** | Tags | Tag cloud, merge duplicates |
| **CPT** | Custom Post Types | UI para crear CPTs |

**Posts/Pages List Features:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Posts                                             [+ New Post]  │
├─────────────────────────────────────────────────────────────────┤
│ [All] [Published: 45] [Draft: 12] [Scheduled: 3] [Trash: 5]    │
│                                                                 │
│ 🔍 Search...    Category: [All ▼]  Author: [All ▼]  [Filters]  │
├─────────────────────────────────────────────────────────────────┤
│ ☐ │ Title                    │ Author │ Categories │ Date    │ │
│───│──────────────────────────│────────│────────────│─────────│─│
│ ☐ │ Getting Started          │ Admin  │ Tutorial   │ 2h ago  │⋮│
│ ☐ │ Migration Guide          │ Admin  │ Docs       │ 5h ago  │⋮│
│ ☐ │ SEO Best Practices       │ Editor │ SEO        │ 1d ago  │⋮│
├─────────────────────────────────────────────────────────────────┤
│ ☐ Select All    [Bulk Actions ▼] [Apply]        Page 1 of 5    │
└─────────────────────────────────────────────────────────────────┘
```

**Media Library Features:**
- Grid/List view toggle
- Folders (nested)
- Smart search (AI-powered)
- Image editor (crop, rotate, filters)
- Bulk upload (drag & drop)
- Alt text generator (AI)
- WebP/AVIF auto-convert
- Lazy load toggles

---

### 3. 🎨 Design

| Página | WordPress Equiv. | Mejora ZIRO |
|--------|-----------------|-------------|
| **Theme** | Appearance > Customize | Visual editor completo |
| **Site Editor** | Site Editor | Drag & drop + code view |
| **Navigation** | Menus | Visual builder |
| **Widgets** | Widgets | Drag & drop |
| **Custom CSS** | Additional CSS | Syntax highlighting |

**Theme Settings:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Theme Settings                                                   │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────┐  ┌────────────────────────────────────────┐│
│ │                 │  │ Colors                                  ││
│ │   [Preview]     │  │ Primary:     [■ #0071e3] [Pick]        ││
│ │                 │  │ Secondary:   [■ #5856d6] [Pick]        ││
│ │    Desktop      │  │ Background:  [■ #f5f5f7] [Pick]        ││
│ │    Tablet       │  │ Text:        [■ #1d1d1f] [Pick]        ││
│ │    Mobile       │  │                                        ││
│ │                 │  │ Typography                              ││
│ │                 │  │ Heading Font: [SF Pro Display ▼]       ││
│ │                 │  │ Body Font:    [Inter ▼]                ││
│ │                 │  │ Base Size:    [16px ▼]                 ││
│ └─────────────────┘  └────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

### 4. 🔧 Tools (Top 50 Plugins Integrados)

| Página | Reemplaza Plugin(s) | Features |
|--------|---------------------|----------|
| **SEO** | Yoast, RankMath | Meta, OG, Schema, Sitemap |
| **Forms** | CF7, WPForms, Gravity | Builder, submissions, Turnstile |
| **Redirects** | Redirection | 301/302, regex, import |
| **Analytics** | GA, MonsterInsights | Privacy-first, CF Analytics |
| **Import** | AKIRA | WordPress absorber |
| **Export** | WP Export | Full site backup |
| **AI Assistant** | - | Content generation, SEO tips |

**SEO Panel:**
```
┌─────────────────────────────────────────────────────────────────┐
│ SEO Settings                                                     │
├──────────────────┬──────────────────────────────────────────────┤
│                  │                                              │
│ ☐ Global        │  Title Template                               │
│ ☐ Posts         │  [%title% | %sitename%              ]        │
│ ☐ Pages         │                                              │
│ ☐ Media         │  Meta Description                            │
│ ☐ Social        │  [                                  ]        │
│ ☐ Schema        │  [                                  ]        │
│ ☐ Sitemap       │                                              │
│ ☐ Redirects     │  ☑ Generate sitemap automatically            │
│ ☐ Search Console│  ☑ Add hreflang tags                         │
│                  │  ☑ Noindex archives                          │
│                  │                                              │
│                  │  [Save Settings]                             │
└──────────────────┴──────────────────────────────────────────────┘
```

**Forms Builder:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Form: Contact Form                                [Preview]     │
├────────────────────┬────────────────────────────────────────────┤
│ Add Field          │                                            │
│ ──────────         │  ┌────────────────────────────────────┐   │
│ [Text Input    ]   │  │ Name *                             │   │
│ [Email         ]   │  │ [________________________]         │   │
│ [Textarea      ]   │  │                                    │   │
│ [Select        ]   │  │ Email *                            │   │
│ [Checkbox      ]   │  │ [________________________]         │   │
│ [Radio         ]   │  │                                    │   │
│ [File Upload   ]   │  │ Message                            │   │
│ [Date Picker   ]   │  │ [________________________]         │   │
│ [Phone         ]   │  │ [________________________]         │   │
│ [Hidden        ]   │  │                                    │   │
│ ──────────         │  │ [Submit]                           │   │
│ Actions:           │  └────────────────────────────────────┘   │
│ ☑ Send Email       │                                            │
│ ☑ Store in DB      │  Turnstile: ☑ Enabled                     │
│ ☐ Webhook          │                                            │
└────────────────────┴────────────────────────────────────────────┘
```

---

### 5. 🌐 Languages (i18n)

| Página | Reemplaza | Features |
|--------|-----------|----------|
| **Languages** | WPML Settings | Add/remove languages |
| **Translations** | WPML Translation | Side-by-side editor |
| **Strings** | WPML String Translation | Theme/plugin strings |
| **AI Translate** | - | Auto-translate with AI |

**Translation Editor:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Translate: "Getting Started Guide"                              │
│ English → Spanish                         [AI Translate All]    │
├────────────────────────────┬────────────────────────────────────┤
│ ENGLISH (Original)         │ SPANISH (Translation)              │
├────────────────────────────┼────────────────────────────────────┤
│ Getting Started Guide      │ [Guía de Inicio               ]   │
│                            │                           [AI ✨]  │
├────────────────────────────┼────────────────────────────────────┤
│ Welcome to ZIRO CMS...     │ [Bienvenido a ZIRO CMS...     ]   │
│                            │                                    │
│                            │                           [AI ✨]  │
├────────────────────────────┼────────────────────────────────────┤
│ [Image: hero.jpg]          │ Alt: [Imagen principal        ]   │
│                            │                           [AI ✨]  │
├────────────────────────────┴────────────────────────────────────┤
│ Progress: ████████░░░░ 68%        [Save Draft] [Publish]       │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6. ⚙️ Settings

| Página | WordPress Equiv. | Mejora |
|--------|-----------------|--------|
| **General** | Settings > General | Site name, URL, locale |
| **Reading** | Settings > Reading | Homepage, posts per page |
| **Security** | - | 2FA, session management |
| **Users** | Users | Roles, permissions |
| **Performance** | - | Cache, lazy load |
| **Email** | - | SMTP, templates |
| **Integrations** | - | APIs, webhooks |
| **Advanced** | - | Debug, logs |

**Users & Roles:**
```
┌─────────────────────────────────────────────────────────────────┐
│ Users                                              [+ Add User] │
├─────────────────────────────────────────────────────────────────┤
│ [All: 5] [Admin: 1] [Editor: 2] [Author: 2]                    │
├─────────────────────────────────────────────────────────────────┤
│ 👤 │ Name           │ Email              │ Role   │ Last Login │
│────│────────────────│────────────────────│────────│────────────│
│ AU │ Admin User     │ admin@example.com  │ Admin  │ 2h ago     │
│ JD │ John Doe       │ john@example.com   │ Editor │ 1d ago     │
│ JS │ Jane Smith     │ jane@example.com   │ Editor │ 3d ago     │
│ MW │ Mike Wilson    │ mike@example.com   │ Author │ 1w ago     │
│ SJ │ Sara Jones     │ sara@example.com   │ Author │ 2w ago     │
└─────────────────────────────────────────────────────────────────┘

Roles:
┌──────────┬────────────────────────────────────────────────────┐
│ Admin    │ Full access to everything                          │
│ Editor   │ Manage all content, cannot change settings         │
│ Author   │ Create and manage own posts                        │
│ Viewer   │ View only (for private sites)                      │
│ [+ Custom Role]                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## Navegación Completa

```typescript
// Navigation structure
export const navigation = {
  dashboard: {
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    href: '/',
    children: [
      { label: 'Overview', href: '/' },
      { label: 'Activity', href: '/activity' },
      { label: 'Site Health', href: '/health' },
    ],
  },
  content: {
    label: 'Content',
    icon: 'FileText',
    children: [
      { label: 'Posts', href: '/posts', badge: 'posts_count' },
      { label: 'Pages', href: '/pages' },
      { label: 'Media', href: '/media' },
      { label: 'Comments', href: '/comments', badge: 'pending_comments' },
      { divider: true },
      { label: 'Categories', href: '/categories' },
      { label: 'Tags', href: '/tags' },
    ],
  },
  design: {
    label: 'Design',
    icon: 'Palette',
    children: [
      { label: 'Theme', href: '/design/theme' },
      { label: 'Site Editor', href: '/design/editor' },
      { label: 'Navigation', href: '/design/navigation' },
      { label: 'Widgets', href: '/design/widgets' },
      { label: 'Custom CSS', href: '/design/css' },
    ],
  },
  tools: {
    label: 'Tools',
    icon: 'Wrench',
    children: [
      { label: 'SEO', href: '/tools/seo' },
      { label: 'Forms', href: '/tools/forms' },
      { label: 'Redirects', href: '/tools/redirects' },
      { label: 'Analytics', href: '/tools/analytics' },
      { divider: true },
      { label: 'Import', href: '/tools/import', highlight: true },
      { label: 'Export', href: '/tools/export' },
      { label: 'AI Assistant', href: '/tools/ai', badge: 'new' },
    ],
  },
  languages: {
    label: 'Languages',
    icon: 'Globe',
    children: [
      { label: 'Manage', href: '/i18n' },
      { label: 'Translations', href: '/i18n/translations' },
      { label: 'Strings', href: '/i18n/strings' },
      { label: 'AI Translate', href: '/i18n/ai' },
    ],
  },
  settings: {
    label: 'Settings',
    icon: 'Settings',
    children: [
      { label: 'General', href: '/settings' },
      { label: 'Reading', href: '/settings/reading' },
      { label: 'Security', href: '/settings/security' },
      { label: 'Users', href: '/settings/users' },
      { label: 'Performance', href: '/settings/performance' },
      { label: 'Email', href: '/settings/email' },
      { label: 'Integrations', href: '/settings/integrations' },
      { label: 'Advanced', href: '/settings/advanced' },
    ],
  },
};
```

---

## Páginas Totales

| Sección | Páginas | WordPress Equiv. |
|---------|---------|------------------|
| Dashboard | 3 | 1 |
| Content | 7+ | 5 |
| Design | 5 | 5 (dispersas) |
| Tools | 7 | 3 + plugins |
| Languages | 4 | 0 (plugin) |
| Settings | 8 | 7 (dispersas) |
| **Total** | **34+** | **~20 + plugins** |

---

## Rutas del Admin

```
/                        → Dashboard Overview
/activity                → Activity Feed
/health                  → Site Health

/posts                   → Posts List
/posts/new               → New Post
/posts/[id]              → Edit Post
/posts/[id]/revisions    → Post Revisions
/pages                   → Pages List
/pages/new               → New Page
/pages/[id]              → Edit Page
/media                   → Media Library
/media/[id]              → Edit Media
/comments                → Comments List
/categories              → Categories
/tags                    → Tags

/design                  → Theme Settings
/design/editor           → Site Editor (Visual)
/design/navigation       → Navigation Builder
/design/widgets          → Widgets
/design/css              → Custom CSS

/tools/seo               → SEO Settings
/tools/seo/posts         → SEO per Post
/tools/forms             → Forms List
/tools/forms/new         → Form Builder
/tools/forms/[id]        → Edit Form
/tools/forms/[id]/submissions → Form Submissions
/tools/redirects         → Redirects Manager
/tools/analytics         → Analytics Dashboard
/tools/import            → Import (AKIRA)
/tools/export            → Export
/tools/ai                → AI Assistant

/i18n                    → Languages Manager
/i18n/translations       → Translation Dashboard
/i18n/translate/[id]     → Translate Content
/i18n/strings            → String Translations
/i18n/ai                 → AI Translator

/settings                → General Settings
/settings/reading        → Reading Settings
/settings/security       → Security Settings
/settings/users          → Users List
/settings/users/new      → Add User
/settings/users/[id]     → Edit User
/settings/users/roles    → Role Manager
/settings/performance    → Performance
/settings/email          → Email Settings
/settings/integrations   → API & Webhooks
/settings/advanced       → Advanced Settings
```
