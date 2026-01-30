/**
 * Pages Routes - Modular Page System
 * 
 * Handles pages with Header / Body / Footer architecture
 * and dynamic blocks that connect to data (events, products, etc.)
 */

import { Hono } from 'hono';
import type {
  Env,
  ZiroNode,
  PostStatus,
  HeaderVariant,
  FooterVariant,
  LayoutType,
  PageSEO
} from '@ziro/types';
import {
  PostsRepository,
  EventDataRepository,
  ProductDataRepository
} from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, optionalAuth } from '../middleware/auth';

const pages = new Hono<{ Bindings: Env }>();

// ============================================================
// Types
// ============================================================

interface PageMeta {
  layout: LayoutType;
  headerVariant: HeaderVariant;
  footerVariant: FooterVariant;
  seo: PageSEO;
}

interface CreatePageInput {
  title: string;
  slug?: string;
  content?: ZiroNode[];
  excerpt?: string;
  status?: PostStatus;
  featuredImage?: string;
  parentId?: string;
  menuOrder?: number;
  template?: string;
  meta?: Partial<PageMeta>;
}

// ============================================================
// Block Data Resolvers
// ============================================================

/**
 * Resolves dynamic block data by fetching from appropriate repositories
 */
async function resolveBlockData(
  block: ZiroNode,
  env: Env,
  organizationId: string
): Promise<ZiroNode> {
  const resolvedBlock = { ...block };

  switch (block.type) {
    case 'ziro:events-list':
    case 'ziro:events-calendar': {
      const eventRepo = new EventDataRepository(env.DB);
      const postsRepo = new PostsRepository(env.DB);
      const filter = (block.props.filter as Record<string, unknown>) || {};

      const { events } = await eventRepo.findEvents({
        upcoming: filter.upcoming as boolean,
        past: filter.past as boolean,
      }, {
        perPage: (filter.limit as number) || 6,
      });

      // Enrich with post data
      const enrichedEvents = await Promise.all(
        events.map(async (event) => {
          const post = await postsRepo.findById(event.postId);
          return {
            id: event.postId,
            title: post?.title,
            slug: post?.slug,
            excerpt: post?.excerpt,
            featuredImage: post?.featuredImage,
            startDate: event.startDate,
            endDate: event.endDate,
            locationType: event.locationType,
            locationName: event.locationName,
            locationCity: event.locationCity,
          };
        })
      );

      resolvedBlock.props = {
        ...block.props,
        _data: enrichedEvents,
      };
      break;
    }

    case 'ziro:products-grid': {
      const productRepo = new ProductDataRepository(env.DB);
      const postsRepo = new PostsRepository(env.DB);
      const filter = (block.props.filter as Record<string, unknown>) || {};

      const { products } = await productRepo.findProducts({
        onSale: filter.onSale as boolean,
        minPrice: filter.minPrice as number,
        maxPrice: filter.maxPrice as number,
      }, {
        perPage: (filter.limit as number) || 8,
      });

      // Enrich with post data
      const enrichedProducts = await Promise.all(
        products.map(async (product) => {
          const post = await postsRepo.findById(product.postId);
          return {
            id: product.postId,
            title: post?.title,
            slug: post?.slug,
            excerpt: post?.excerpt,
            featuredImage: post?.featuredImage,
            price: product.price,
            salePrice: product.salePrice,
            currency: product.currency,
            stockStatus: product.stockStatus,
            averageRating: product.averageRating,
          };
        })
      );

      resolvedBlock.props = {
        ...block.props,
        _data: enrichedProducts,
      };
      break;
    }

    case 'ziro:posts-list': {
      const postsRepo = new PostsRepository(env.DB);
      const filter = (block.props.filter as Record<string, unknown>) || {};

      const { posts } = await postsRepo.list({
        organizationId,
        type: (filter.type as string) || 'post',
        status: 'published',
      }, {
        perPage: (filter.limit as number) || 6,
      });

      resolvedBlock.props = {
        ...block.props,
        _data: posts.map(p => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          featuredImage: p.featuredImage,
          publishedAt: p.publishedAt,
        })),
      };
      break;
    }

    case 'ziro:services-cards': {
      const postsRepo = new PostsRepository(env.DB);
      const serviceIds = block.props.serviceIds as string[] | undefined;

      let services;
      if (serviceIds?.length) {
        // Fetch specific services
        services = await Promise.all(
          serviceIds.map(id => postsRepo.findById(id))
        );
        services = services.filter(Boolean);
      } else {
        // Fetch by filter
        const filter = (block.props.filter as Record<string, unknown>) || {};
        const result = await postsRepo.list({
          organizationId,
          type: 'service',
          status: 'published',
        }, {
          perPage: (filter.limit as number) || 6,
        });
        services = result.posts;
      }

      resolvedBlock.props = {
        ...block.props,
        _data: services.map((s: any) => ({
          id: s.id,
          title: s.title,
          slug: s.slug,
          excerpt: s.excerpt,
          featuredImage: s.featuredImage,
        })),
      };
      break;
    }
  }

  // Recursively resolve children
  if (block.children?.length) {
    resolvedBlock.children = await Promise.all(
      block.children.map(child => resolveBlockData(child, env, organizationId))
    );
  }

  return resolvedBlock;
}

/**
 * Resolve all blocks in content array
 */
async function resolvePageContent(
  content: ZiroNode[],
  env: Env,
  organizationId: string
): Promise<ZiroNode[]> {
  return Promise.all(content.map(block => resolveBlockData(block, env, organizationId)));
}

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/pages
 * List published pages with hierarchy
 */
pages.get('/', optionalAuth(), async (c) => {
  const { parent, flat } = c.req.query();
  const user = c.get('user');

  const postsRepo = new PostsRepository(c.env.DB);

  const tenantId = c.get('tenantId') || 'org_default';
  const { posts, meta } = await postsRepo.list({
    organizationId: tenantId,
    type: 'page',
    ...(user ? {} : { status: 'published' as const }),
    ...(parent ? { parentId: parent } : {}),
  });

  // Build tree structure unless flat=true
  if (flat !== 'true') {
    const tree = buildPageTree(posts, parent || null);
    return c.json({
      success: true,
      data: tree,
      meta,
    });
  }

  return c.json({
    success: true,
    data: posts,
    meta,
  });
});

/**
 * GET /api/pages/templates
 * Get available page templates
 */
pages.get('/templates', async (c) => {
  const templates = getPageTemplates();

  return c.json({
    success: true,
    data: templates,
  });
});

/**
 * GET /api/pages/:slug
 * Get single page by slug with resolved block data
 */
pages.get('/:slug', optionalAuth(), async (c) => {
  const slug = c.req.param('slug');
  const user = c.get('user');
  const resolve = c.req.query('resolve') !== 'false'; // Default true

  const postsRepo = new PostsRepository(c.env.DB);
  const tenantId = c.get('tenantId') || 'org_default';
  const post = await postsRepo.findBySlug(slug, tenantId, 'page');

  if (!post) {
    throw ApiError.notFound('Page');
  }

  // Check access for non-published
  if (post.status !== 'published' && !user) {
    throw ApiError.notFound('Page');
  }

  // Parse content
  let content = postsRepo.getContent(post);

  // Resolve dynamic block data if requested
  if (resolve && content?.length) {
    content = await resolvePageContent(content, c.env, tenantId);
  }

  // Get page meta from post_meta
  const meta = await getPageMeta(c.env.DB, post.id);

  return c.json({
    success: true,
    data: {
      id: post.id,
      slug: post.slug,
      title: post.title,
      content,
      excerpt: post.excerpt,
      featuredImage: post.featuredImage,
      status: post.status,
      template: post.template,
      parentId: post.parentId,
      menuOrder: post.menuOrder,
      publishedAt: post.publishedAt,
      meta,
    },
  });
});

/**
 * GET /api/pages/:slug/render
 * Get fully rendered page HTML (for SSR/static generation)
 */
pages.get('/:slug/render', async (c) => {
  const slug = c.req.param('slug');

  const postsRepo = new PostsRepository(c.env.DB);
  const tenantId = c.get('tenantId') || 'org_default';
  const post = await postsRepo.findBySlug(slug, tenantId, 'page');

  if (!post || post.status !== 'published') {
    throw ApiError.notFound('Page');
  }

  // Parse and resolve content
  let content = postsRepo.getContent(post);
  if (content?.length) {
    content = await resolvePageContent(content, c.env, tenantId);
  }

  // Get page meta
  const meta = await getPageMeta(c.env.DB, post.id);

  // Render to HTML
  const html = renderPageToHTML({
    title: post.title,
    content,
    meta,
  });

  return c.html(html);
});

// ============================================================
// Admin Endpoints
// ============================================================

/**
 * POST /api/pages
 * Create a new page
 */
pages.post('/', requireAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<CreatePageInput>();

  if (!body.title) {
    throw ApiError.badRequest('Title is required');
  }

  const postsRepo = new PostsRepository(c.env.DB);

  const tenantId = c.get('tenantId') || 'org_default';
  // Create page post
  const post = await postsRepo.create({
    type: 'page',
    title: body.title,
    authorId: userId,
    organizationId: tenantId,
    ...(body.slug && { slug: body.slug }),
    ...(body.content && { content: body.content }),
    ...(body.excerpt && { excerpt: body.excerpt }),
    ...(body.status && { status: body.status }),
    ...(body.featuredImage && { featuredImage: body.featuredImage }),
    ...(body.parentId && { parentId: body.parentId }),
    ...(body.menuOrder !== undefined && { menuOrder: body.menuOrder }),
    ...(body.template && { template: body.template }),
  });

  // Save page meta
  if (body.meta) {
    await savePageMeta(c.env.DB, post.id, body.meta);
  }

  return c.json({
    success: true,
    data: {
      id: post.id,
      slug: post.slug,
      title: post.title,
    },
  }, 201);
});

/**
 * PUT /api/pages/:id
 * Update a page
 */
pages.put('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const body = await c.req.json<Partial<CreatePageInput>>();

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Page');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only edit your own pages');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Page');
  }

  // Update post
  const postUpdates: Record<string, unknown> = {};
  if (body.title !== undefined) postUpdates.title = body.title;
  if (body.slug !== undefined) postUpdates.slug = body.slug;
  if (body.content !== undefined) postUpdates.content = body.content;
  if (body.excerpt !== undefined) postUpdates.excerpt = body.excerpt;
  if (body.status !== undefined) postUpdates.status = body.status;
  if (body.featuredImage !== undefined) postUpdates.featuredImage = body.featuredImage;
  if (body.parentId !== undefined) postUpdates.parentId = body.parentId;
  if (body.menuOrder !== undefined) postUpdates.menuOrder = body.menuOrder;
  if (body.template !== undefined) postUpdates.template = body.template;

  if (Object.keys(postUpdates).length > 0) {
    await postsRepo.update(id, postUpdates as any);
  }

  // Update meta
  if (body.meta) {
    await savePageMeta(c.env.DB, id, body.meta);
  }

  return c.json({
    success: true,
    data: { id, updated: true },
  });
});

/**
 * DELETE /api/pages/:id
 * Delete a page
 */
pages.delete('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const permanent = c.req.query('permanent') === 'true';

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Page');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only delete your own pages');
  }

  if (permanent && user.role !== 'admin') {
    throw ApiError.forbidden('Only admins can permanently delete pages');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Page');
  }

  await postsRepo.delete(id, permanent);

  return c.json({
    success: true,
    data: { message: permanent ? 'Page permanently deleted' : 'Page moved to trash' },
  });
});

/**
 * POST /api/pages/:id/duplicate
 * Duplicate a page
 */
pages.post('/:id/duplicate', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const userId = c.get('userId');

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Page');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Page');
  }

  // Create duplicate
  const duplicate = await postsRepo.create({
    type: 'page',
    title: `${existing.title} (Copy)`,
    slug: `${existing.slug}-copy`,
    content: postsRepo.getContent(existing),
    status: 'draft',
    authorId: userId,
    organizationId: tenantId,
    ...(existing.excerpt && { excerpt: existing.excerpt }),
    ...(existing.featuredImage && { featuredImage: existing.featuredImage }),
    ...(existing.parentId && { parentId: existing.parentId }),
    ...(existing.template && { template: existing.template }),
  });

  // Copy meta
  const meta = await getPageMeta(c.env.DB, id);
  if (meta) {
    await savePageMeta(c.env.DB, duplicate.id, meta);
  }

  return c.json({
    success: true,
    data: {
      id: duplicate.id,
      slug: duplicate.slug,
      title: duplicate.title,
    },
  }, 201);
});

/**
 * PUT /api/pages/reorder
 * Reorder pages (update menuOrder)
 */
pages.put('/reorder', requireAuth(), async (c) => {
  const body = await c.req.json<{ pages: Array<{ id: string; menuOrder: number; parentId?: string }> }>();

  const postsRepo = new PostsRepository(c.env.DB);

  await Promise.all(
    body.pages.map(p =>
      postsRepo.update(p.id, {
        menuOrder: p.menuOrder,
        ...(p.parentId !== undefined && { parentId: p.parentId }),
      })
    )
  );

  return c.json({
    success: true,
    data: { reordered: body.pages.length },
  });
});

// ============================================================
// Helper Functions
// ============================================================

function buildPageTree(pages: any[], parentId: string | null): any[] {
  return pages
    .filter(p => p.parentId === parentId)
    .sort((a, b) => a.menuOrder - b.menuOrder)
    .map(page => ({
      ...page,
      children: buildPageTree(pages, page.id),
    }));
}

async function getPageMeta(db: any, postId: string): Promise<PageMeta> {
  const result = await db.prepare(`
    SELECT key, value FROM post_meta WHERE post_id = ?
  `).bind(postId).all();

  const meta: PageMeta = {
    layout: 'default',
    headerVariant: 'main',
    footerVariant: 'main',
    seo: {},
  };

  for (const row of result.results || []) {
    switch (row.key) {
      case '_layout':
        meta.layout = row.value as LayoutType;
        break;
      case '_header_variant':
        meta.headerVariant = row.value as HeaderVariant;
        break;
      case '_footer_variant':
        meta.footerVariant = row.value as FooterVariant;
        break;
      case '_seo':
        try {
          meta.seo = JSON.parse(row.value);
        } catch { }
        break;
    }
  }

  return meta;
}

async function savePageMeta(db: any, postId: string, meta: Partial<PageMeta>): Promise<void> {
  const updates: Array<{ key: string; value: string }> = [];

  if (meta.layout) updates.push({ key: '_layout', value: meta.layout });
  if (meta.headerVariant) updates.push({ key: '_header_variant', value: meta.headerVariant });
  if (meta.footerVariant) updates.push({ key: '_footer_variant', value: meta.footerVariant });
  if (meta.seo) updates.push({ key: '_seo', value: JSON.stringify(meta.seo) });

  for (const { key, value } of updates) {
    await db.prepare(`
      INSERT INTO post_meta (id, post_id, key, value)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(post_id, key) DO UPDATE SET value = excluded.value
    `).bind(crypto.randomUUID(), postId, key, value).run();
  }
}

function getPageTemplates() {
  return [
    {
      id: 'home',
      name: 'Homepage',
      description: 'Hero section with features and CTA',
      category: 'home',
      thumbnail: '/templates/home.png',
    },
    {
      id: 'about',
      name: 'About Us',
      description: 'Company story, team, and values',
      category: 'about',
      thumbnail: '/templates/about.png',
    },
    {
      id: 'contact',
      name: 'Contact',
      description: 'Contact form with map and info',
      category: 'contact',
      thumbnail: '/templates/contact.png',
    },
    {
      id: 'services',
      name: 'Services',
      description: 'Grid of services with details',
      category: 'services',
      thumbnail: '/templates/services.png',
    },
    {
      id: 'events',
      name: 'Events',
      description: 'Calendar and event listings',
      category: 'events',
      thumbnail: '/templates/events.png',
    },
    {
      id: 'products',
      name: 'Products',
      description: 'Product catalog with filters',
      category: 'products',
      thumbnail: '/templates/products.png',
    },
    {
      id: 'blog',
      name: 'Blog',
      description: 'Blog posts listing',
      category: 'blog',
      thumbnail: '/templates/blog.png',
    },
    {
      id: 'landing',
      name: 'Landing Page',
      description: 'Conversion-focused single page',
      category: 'landing',
      thumbnail: '/templates/landing.png',
    },
  ];
}

function renderPageToHTML(page: { title: string; content: ZiroNode[] | null; meta: PageMeta }): string {
  // Basic HTML structure - in production, use proper templating
  const contentHtml = page.content?.map(block => renderBlockToHTML(block)).join('') || '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.meta.seo?.title || page.title}</title>
  ${page.meta.seo?.description ? `<meta name="description" content="${page.meta.seo.description}">` : ''}
  ${page.meta.seo?.ogImage ? `<meta property="og:image" content="${page.meta.seo.ogImage}">` : ''}
  <link rel="stylesheet" href="/styles.css">
</head>
<body data-layout="${page.meta.layout}">
  <header data-variant="${page.meta.headerVariant}"></header>
  <main>${contentHtml}</main>
  <footer data-variant="${page.meta.footerVariant}"></footer>
  <script src="/main.js"></script>
</body>
</html>`;
}

function renderBlockToHTML(block: ZiroNode): string {
  const props = block.props;

  switch (block.type) {
    case 'ziro:section':
      const childrenHtml = block.children?.map(renderBlockToHTML).join('') || '';
      return `<section class="ziro-section" data-padding="${props.padding || 'md'}" data-bg="${props.background || 'transparent'}">${childrenHtml}</section>`;

    case 'ziro:heading':
      const level = props.level || 1;
      return `<h${level} class="ziro-heading">${props.content || ''}</h${level}>`;

    case 'ziro:paragraph':
      return `<p class="ziro-paragraph">${props.content || ''}</p>`;

    case 'ziro:image':
      return `<img class="ziro-image" src="${props.src || ''}" alt="${props.alt || ''}">`;

    case 'ziro:events-list':
      const events = (props._data as any[]) || [];
      return `<div class="ziro-events-list" data-layout="${props.layout || 'grid'}">
        ${events.map(e => `
          <article class="event-card">
            ${e.featuredImage ? `<img src="${e.featuredImage}" alt="${e.title}">` : ''}
            <h3>${e.title}</h3>
            <time>${e.startDate}</time>
            <p>${e.excerpt || ''}</p>
          </article>
        `).join('')}
      </div>`;

    case 'ziro:products-grid':
      const products = (props._data as any[]) || [];
      return `<div class="ziro-products-grid" data-columns="${props.columns || 3}">
        ${products.map(p => `
          <article class="product-card">
            ${p.featuredImage ? `<img src="${p.featuredImage}" alt="${p.title}">` : ''}
            <h3>${p.title}</h3>
            <span class="price">${p.currency || '$'}${p.salePrice || p.price}</span>
          </article>
        `).join('')}
      </div>`;

    case 'ziro:contact-form':
      return `<form class="ziro-contact-form" data-form-id="${props.formId || 'contact'}">
        <input type="text" name="name" placeholder="Name" required>
        <input type="email" name="email" placeholder="Email" required>
        <textarea name="message" placeholder="Message" required></textarea>
        <button type="submit">${props.submitText || 'Send'}</button>
      </form>`;

    case 'ziro:html':
      return (props.content as string) || '';

    default:
      return `<div class="ziro-block" data-type="${block.type}">${JSON.stringify(props)}</div>`;
  }
}

export { pages as pagesRoutes };
