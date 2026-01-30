/**
 * MCP Routes (Model Context Protocol for LLM Integration)
 * 
 * Allows LLMs to interact with the CMS via standardized tools.
 */

import { Hono } from 'hono';
import type { Env, MCPTool, MCPResource } from '@ziro/types';
import { PostsRepository, OptionsRepository, MediaRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole } from '../middleware/auth';

const mcp = new Hono<{ Bindings: Env }>();

// Available MCP Tools
const TOOLS: MCPTool[] = [
  {
    name: 'list_posts',
    description: 'List posts with optional filtering by type and status',
    parameters: [
      { name: 'type', type: 'string', description: 'Post type (post, page, product)', required: false },
      { name: 'status', type: 'string', description: 'Post status (draft, published)', required: false },
      { name: 'limit', type: 'number', description: 'Max results (default 10)', required: false },
    ],
  },
  {
    name: 'get_post',
    description: 'Get a specific post by ID or slug',
    parameters: [
      { name: 'id', type: 'string', description: 'Post ID', required: false },
      { name: 'slug', type: 'string', description: 'Post slug', required: false },
    ],
  },
  {
    name: 'update_post',
    description: 'Update a post title, content, or status',
    parameters: [
      { name: 'id', type: 'string', description: 'Post ID', required: true },
      { name: 'title', type: 'string', description: 'New title', required: false },
      { name: 'content', type: 'string', description: 'New content (JSON)', required: false },
      { name: 'status', type: 'string', description: 'New status', required: false },
    ],
  },
  {
    name: 'create_post',
    description: 'Create a new post or page',
    parameters: [
      { name: 'type', type: 'string', description: 'Post type', required: true },
      { name: 'title', type: 'string', description: 'Post title', required: true },
      { name: 'content', type: 'string', description: 'Post content (JSON)', required: false },
      { name: 'status', type: 'string', description: 'Post status', required: false },
    ],
  },
  {
    name: 'update_theme',
    description: 'Update theme colors and settings',
    parameters: [
      { name: 'primaryColor', type: 'string', description: 'Primary color (hex)', required: false },
      { name: 'secondaryColor', type: 'string', description: 'Secondary color (hex)', required: false },
      { name: 'fontFamily', type: 'string', description: 'Font family', required: false },
    ],
  },
  {
    name: 'get_site_config',
    description: 'Get current site configuration',
    parameters: [],
  },
  {
    name: 'update_seo',
    description: 'Update SEO settings for a post',
    parameters: [
      { name: 'postId', type: 'string', description: 'Post ID', required: true },
      { name: 'metaTitle', type: 'string', description: 'Meta title', required: false },
      { name: 'metaDescription', type: 'string', description: 'Meta description', required: false },
    ],
  },
  {
    name: 'list_media',
    description: 'List media files',
    parameters: [
      { name: 'type', type: 'string', description: 'MIME type filter (e.g., image/*)', required: false },
      { name: 'limit', type: 'number', description: 'Max results', required: false },
    ],
  },
  // Widget-specific tools for AI Page Editor
  {
    name: 'get_page_widgets',
    description: 'Get all widgets/blocks for a page',
    parameters: [
      { name: 'pageId', type: 'string', description: 'Page ID', required: true },
    ],
  },
  {
    name: 'add_widget',
    description: 'Add a new widget to a page at a specific position',
    parameters: [
      { name: 'pageId', type: 'string', description: 'Page ID', required: true },
      { name: 'widgetType', type: 'string', description: 'Widget type (e.g., ziro:hero, ziro:features)', required: true },
      { name: 'props', type: 'object', description: 'Widget properties as JSON object', required: true },
      { name: 'position', type: 'number', description: 'Insert position (0 = first, -1 = last)', required: false },
    ],
  },
  {
    name: 'update_widget',
    description: 'Update an existing widget\'s properties',
    parameters: [
      { name: 'pageId', type: 'string', description: 'Page ID', required: true },
      { name: 'widgetIndex', type: 'number', description: 'Widget index in the page (0-based)', required: true },
      { name: 'props', type: 'object', description: 'Updated properties (merged with existing)', required: true },
    ],
  },
  {
    name: 'remove_widget',
    description: 'Remove a widget from a page',
    parameters: [
      { name: 'pageId', type: 'string', description: 'Page ID', required: true },
      { name: 'widgetIndex', type: 'number', description: 'Widget index to remove (0-based)', required: true },
    ],
  },
  {
    name: 'reorder_widgets',
    description: 'Move a widget to a new position',
    parameters: [
      { name: 'pageId', type: 'string', description: 'Page ID', required: true },
      { name: 'fromIndex', type: 'number', description: 'Current widget index', required: true },
      { name: 'toIndex', type: 'number', description: 'New widget index', required: true },
    ],
  },
];

/**
 * GET /api/mcp/tools
 * List available MCP tools
 */
mcp.get('/tools', requireAuth(), async (c) => {
  return c.json({
    success: true,
    data: TOOLS,
  });
});

/**
 * POST /api/mcp/execute
 * Execute an MCP tool
 */
mcp.post('/execute', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const body = await c.req.json<{ tool: string; parameters: Record<string, unknown> }>();
  const userId = c.get('userId');

  if (!body.tool) {
    throw ApiError.badRequest('Tool name is required');
  }

  const tool = TOOLS.find((t) => t.name === body.tool);
  if (!tool) {
    throw ApiError.notFound('Tool');
  }

  // Execute tool
  const result = await executeTool(c.env, userId, body.tool, body.parameters || {});

  return c.json({
    success: true,
    data: result,
  });
});

/**
 * GET /api/mcp/resources
 * List available MCP resources
 */
mcp.get('/resources', requireAuth(), async (c) => {
  const resources: MCPResource[] = [
    {
      uri: 'ziro://posts',
      name: 'Posts',
      description: 'All posts in the CMS',
      mimeType: 'application/json',
    },
    {
      uri: 'ziro://pages',
      name: 'Pages',
      description: 'All pages in the CMS',
      mimeType: 'application/json',
    },
    {
      uri: 'ziro://media',
      name: 'Media',
      description: 'Media library',
      mimeType: 'application/json',
    },
    {
      uri: 'ziro://config',
      name: 'Site Configuration',
      description: 'Current site settings',
      mimeType: 'application/json',
    },
  ];

  return c.json({
    success: true,
    data: resources,
  });
});

/**
 * GET /api/mcp/resources/:uri
 * Get resource content
 */
mcp.get('/resources/*', requireAuth(), async (c) => {
  const uri = c.req.path.replace('/api/mcp/resources/', 'ziro://');

  switch (uri) {
    case 'ziro://posts': {
      const postsRepo = new PostsRepository(c.env.DB);
      const { posts } = await postsRepo.list({ organizationId: 'default', type: 'post' }, { perPage: 100 });
      return c.json({ success: true, data: posts });
    }

    case 'ziro://pages': {
      const postsRepo = new PostsRepository(c.env.DB);
      const { posts } = await postsRepo.list({ organizationId: 'default', type: 'page' }, { perPage: 100 });
      return c.json({ success: true, data: posts });
    }

    case 'ziro://media': {
      const mediaRepo = new MediaRepository(c.env.DB);
      const { media } = await mediaRepo.list({}, { perPage: 100 });
      return c.json({ success: true, data: media });
    }

    case 'ziro://config': {
      const optionsRepo = new OptionsRepository(c.env.DB, 'default');
      const config = await optionsRepo.getSiteConfig();
      return c.json({ success: true, data: config });
    }

    default:
      throw ApiError.notFound('Resource');
  }
});

// Tool execution handler
async function executeTool(
  env: Env,
  userId: string,
  tool: string,
  params: Record<string, unknown>
): Promise<unknown> {
  switch (tool) {
    case 'list_posts': {
      const postsRepo = new PostsRepository(env.DB);
      const { posts } = await postsRepo.list(
        {
          organizationId: 'default',
          ...(params.type ? { type: params.type as 'post' | 'page' | 'product' } : {}),
          ...(params.status ? { status: params.status as 'draft' | 'published' | 'scheduled' | 'trash' } : {}),
        },
        { perPage: (params.limit as number) || 10 }
      );
      return posts.map((p) => ({ id: p.id, title: p.title, slug: p.slug, status: p.status }));
    }

    case 'get_post': {
      const postsRepo = new PostsRepository(env.DB);
      if (params.id) {
        return postsRepo.findById(params.id as string);
      }
      if (params.slug) {
        return postsRepo.findBySlug(params.slug as string, 'default', 'post');
      }
      throw ApiError.badRequest('Either id or slug is required');
    }

    case 'update_post': {
      const postsRepo = new PostsRepository(env.DB);
      const updateData: Record<string, unknown> = {};
      if (params.title) updateData.title = params.title;
      if (params.content) updateData.content = JSON.parse(params.content as string);
      if (params.status) updateData.status = params.status;

      return postsRepo.update(params.id as string, updateData as any);
    }

    case 'create_post': {
      const postsRepo = new PostsRepository(env.DB);
      return postsRepo.create({
        type: (params.type as 'post' | 'page' | 'product') || 'post',
        title: params.title as string,
        content: params.content ? JSON.parse(params.content as string) : [],
        status: (params.status as 'draft' | 'published') || 'draft',
        authorId: userId,
        organizationId: 'default',
      });
    }

    case 'update_theme': {
      const optionsRepo = new OptionsRepository(env.DB, 'default');
      await optionsRepo.updateSiteConfig({
        theme: {
          primaryColor: params.primaryColor as string,
          secondaryColor: params.secondaryColor as string,
          fontFamily: params.fontFamily as string,
          headingFont: '',
          borderRadius: '',
          spacing: '',
        },
      });
      return optionsRepo.getThemeConfig();
    }

    case 'get_site_config': {
      const optionsRepo = new OptionsRepository(env.DB, 'default');
      return optionsRepo.getSiteConfig();
    }

    case 'list_media': {
      const mediaRepo = new MediaRepository(env.DB);
      const { media } = await mediaRepo.list(
        {
          ...(params.type ? { mimeType: params.type as string } : {})
        },
        { perPage: (params.limit as number) || 20 }
      );
      return media;
    }

    // ========== Widget Tools ==========
    case 'get_page_widgets': {
      const postsRepo = new PostsRepository(env.DB);
      const page = await postsRepo.findById(params.pageId as string);
      if (!page) throw ApiError.notFound('Page');

      // Parse content as widget array
      let widgets: unknown[] = [];
      try {
        if (typeof page.content === 'string' && page.content.trim().startsWith('[')) {
          widgets = JSON.parse(page.content);
        } else if (Array.isArray(page.content)) {
          widgets = page.content;
        }
      } catch {
        widgets = [];
      }

      return { pageId: page.id, title: page.title, widgets };
    }

    case 'add_widget': {
      const postsRepo = new PostsRepository(env.DB);
      const page = await postsRepo.findById(params.pageId as string);
      if (!page) throw ApiError.notFound('Page');

      // Parse existing widgets
      let widgets: unknown[] = [];
      try {
        if (typeof page.content === 'string' && page.content.trim().startsWith('[')) {
          widgets = JSON.parse(page.content);
        } else if (Array.isArray(page.content)) {
          widgets = page.content;
        }
      } catch {
        widgets = [];
      }

      // Create new widget
      const newWidget = {
        type: params.widgetType as string,
        props: params.props as Record<string, unknown>,
      };

      // Insert at position
      const position = (params.position as number) ?? -1;
      if (position === -1 || position >= widgets.length) {
        widgets.push(newWidget);
      } else {
        widgets.splice(Math.max(0, position), 0, newWidget);
      }

      // Update page
      await postsRepo.update(params.pageId as string, {
        content: JSON.stringify(widgets),
      } as any);

      return { success: true, widgetCount: widgets.length, addedWidget: newWidget };
    }

    case 'update_widget': {
      const postsRepo = new PostsRepository(env.DB);
      const page = await postsRepo.findById(params.pageId as string);
      if (!page) throw ApiError.notFound('Page');

      // Parse existing widgets
      let widgets: { type: string; props: Record<string, unknown> }[] = [];
      try {
        if (typeof page.content === 'string' && page.content.trim().startsWith('[')) {
          widgets = JSON.parse(page.content);
        } else if (Array.isArray(page.content)) {
          widgets = page.content as any;
        }
      } catch {
        throw ApiError.badRequest('Page has no widgets');
      }

      const index = params.widgetIndex as number;
      if (index < 0 || index >= widgets.length) {
        throw ApiError.badRequest(`Widget index ${index} out of range (0-${widgets.length - 1})`);
      }

      // Merge props
      const widget = widgets[index];
      if (!widget) {
        throw ApiError.badRequest(`Widget at index ${index} not found`);
      }
      widget.props = {
        ...widget.props,
        ...(params.props as Record<string, unknown>),
      };

      // Update page
      await postsRepo.update(params.pageId as string, {
        content: JSON.stringify(widgets),
      } as any);

      return { success: true, updatedWidget: widgets[index] };
    }

    case 'remove_widget': {
      const postsRepo = new PostsRepository(env.DB);
      const page = await postsRepo.findById(params.pageId as string);
      if (!page) throw ApiError.notFound('Page');

      // Parse existing widgets
      let widgets: unknown[] = [];
      try {
        if (typeof page.content === 'string' && page.content.trim().startsWith('[')) {
          widgets = JSON.parse(page.content);
        } else if (Array.isArray(page.content)) {
          widgets = page.content;
        }
      } catch {
        throw ApiError.badRequest('Page has no widgets');
      }

      const index = params.widgetIndex as number;
      if (index < 0 || index >= widgets.length) {
        throw ApiError.badRequest(`Widget index ${index} out of range`);
      }

      const removed = widgets.splice(index, 1)[0];

      // Update page
      await postsRepo.update(params.pageId as string, {
        content: JSON.stringify(widgets),
      } as any);

      return { success: true, removedWidget: removed, remainingCount: widgets.length };
    }

    case 'reorder_widgets': {
      const postsRepo = new PostsRepository(env.DB);
      const page = await postsRepo.findById(params.pageId as string);
      if (!page) throw ApiError.notFound('Page');

      // Parse existing widgets
      let widgets: unknown[] = [];
      try {
        if (typeof page.content === 'string' && page.content.trim().startsWith('[')) {
          widgets = JSON.parse(page.content);
        } else if (Array.isArray(page.content)) {
          widgets = page.content;
        }
      } catch {
        throw ApiError.badRequest('Page has no widgets');
      }

      const fromIndex = params.fromIndex as number;
      const toIndex = params.toIndex as number;

      if (fromIndex < 0 || fromIndex >= widgets.length || toIndex < 0 || toIndex >= widgets.length) {
        throw ApiError.badRequest('Invalid widget indices');
      }

      // Move widget
      const [widget] = widgets.splice(fromIndex, 1);
      widgets.splice(toIndex, 0, widget);

      // Update page
      await postsRepo.update(params.pageId as string, {
        content: JSON.stringify(widgets),
      } as any);

      return { success: true, newOrder: widgets.map((w: any, i: number) => ({ index: i, type: w.type })) };
    }

    default:
      throw ApiError.badRequest(`Unknown tool: ${tool}`);
  }
}

export { mcp as mcpRoutes };
