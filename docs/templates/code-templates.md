# Code Templates - ZIRO CMS

*Referencia basada en conocimiento de dev0 + patrones propios*

---

## Cloudflare Worker Auth Template

```typescript
// POST /api/auth/login
async function handleLogin(request, env, corsHeaders, logger) {
    const { email, password } = await request.json();
    
    // Verify credentials
    const user = await env.DB.prepare(
        'SELECT id, email, password_hash FROM users WHERE email = ?'
    ).bind(email.toLowerCase()).first();
    
    if (!user) {
        return new Response('Invalid credentials', { status: 401, headers: corsHeaders });
    }
    
    // Generate JWT
    const token = await signJwt({ sub: user.id, role: user.role }, env.JWT_SECRET);
    
    return new Response(JSON.stringify({ token }), { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });
}
```

---

## D1 Repository Pattern Template

```typescript
// packages/database/src/repositories/PostRepository.ts
import { Database } from '../db';
import { Post, CreatePostInput, UpdatePostInput } from '../types';

export class PostRepository {
    private db: Database;
    
    constructor(db: Database) {
        this.db = db;
    }
    
    async findById(id: string, tenantId: string): Promise<Post | null> {
        return await this.db.prepare(`
            SELECT * FROM posts WHERE id = ? AND tenant_id = ?
        `).bind(id, tenantId).first<Post>();
    }
    
    async findBySlug(slug: string, tenantId: string): Promise<Post | null> {
        return await this.db.prepare(`
            SELECT * FROM posts WHERE slug = ? AND tenant_id = ?
        `).bind(slug, tenantId).first<Post>();
    }
    
    async findAll(tenantId: string, options?: { 
        type?: string; 
        status?: string; 
        limit?: number; 
        offset?: number;
    }): Promise<Post[]> {
        let query = `SELECT * FROM posts WHERE tenant_id = ?`;
        const params: (string | number)[] = [tenantId];
        
        if (options?.type) {
            query += ` AND type = ?`;
            params.push(options.type);
        }
        
        if (options?.status) {
            query += ` AND status = ?`;
            params.push(options.status);
        }
        
        query += ` ORDER BY created_at DESC`;
        
        if (options?.limit) {
            query += ` LIMIT ?`;
            params.push(options.limit);
        }
        
        if (options?.offset) {
            query += ` OFFSET ?`;
            params.push(options.offset);
        }
        
        return await this.db.prepare(query).bind(...params).all<Post>();
    }
    
    async create(data: CreatePostInput, tenantId: string): Promise<Post> {
        const id = crypto.randomUUID();
        const now = Date.now();
        
        await this.db.prepare(`
            INSERT INTO posts (id, tenant_id, type, slug, title, content, status, author_id, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
            id, tenantId, data.type, data.slug, data.title, 
            data.content, data.status || 'draft', data.authorId, now, now
        ).run();
        
        return { id, ...data, tenantId, authorId: data.authorId, createdAt: now, updatedAt: now };
    }
    
    async update(id: string, data: UpdatePostInput, tenantId: string): Promise<boolean> {
        const updates: string[] = [];
        const params: (string | number | null)[] = [];
        
        if (data.title !== undefined) {
            updates.push('title = ?');
            params.push(data.title);
        }
        
        if (data.content !== undefined) {
            updates.push('content = ?');
            params.push(data.content);
        }
        
        if (data.status !== undefined) {
            updates.push('status = ?');
            params.push(data.status);
        }
        
        if (updates.length === 0) return false;
        
        updates.push('updated_at = ?');
        params.push(Date.now());
        params.push(id);
        params.push(tenantId);
        
        await this.db.prepare(`
            UPDATE posts SET ${updates.join(', ')} WHERE id = ? AND tenant_id = ?
        `).bind(...params).run();
        
        return true;
    }
    
    async delete(id: string, tenantId: string): Promise<boolean> {
        const result = await this.db.prepare(`
            DELETE FROM posts WHERE id = ? AND tenant_id = ?
        `).bind(id, tenantId).run();
        
        return result.success;
    }
}
```

---

## Hono Route Template

```typescript
// packages/api/src/routes/posts.ts
import { Hono } from 'hono';
import { z } from 'zod';
import { PostRepository } from '../repositories/PostRepository';
import { authMiddleware } from '../middleware/auth';
import { corsHeaders } from '../utils/cors';

const postsRouter = new Hono();
const postRepo = new PostRepository(process.env.DB as any);

// Validation schemas
const createPostSchema = z.object({
    type: z.enum(['post', 'page', 'event', 'product']),
    slug: z.string().min(1).max(255),
    title: z.string().min(1).max(500),
    content: z.string().optional(),
    status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

// GET /api/posts
postsRouter.get('/', authMiddleware(), async (c) => {
    const tenantId = c.get('tenantId');
    const type = c.req.query('type');
    const status = c.req.query('status');
    const limit = parseInt(c.req.query('limit') || '20');
    const offset = parseInt(c.req.query('offset') || '0');
    
    const posts = await postRepo.findAll(tenantId, { type, status, limit, offset });
    
    return c.json({
        success: true,
        data: posts,
        meta: { limit, offset }
    });
});

// GET /api/posts/:id
postsRouter.get('/:id', authMiddleware(), async (c) => {
    const tenantId = c.get('tenantId');
    const id = c.req.param('id');
    
    const post = await postRepo.findById(id, tenantId);
    
    if (!post) {
        return c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Post not found' } }, 404);
    }
    
    return c.json({ success: true, data: post });
});

// POST /api/posts
postsRouter.post('/', authMiddleware(), async (c) => {
    const tenantId = c.get('tenantId');
    const userId = c.get('userId');
    
    try {
        const body = await c.req.json();
        const data = createPostSchema.parse(body);
        
        const post = await postRepo.create({ ...data, authorId: userId }, tenantId);
        
        return c.json({ success: true, data: post }, 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return c.json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } }, 400);
        }
        throw error;
    }
});

// PUT /api/posts/:id
postsRouter.put('/:id', authMiddleware(), async (c) => {
    const tenantId = c.get('tenantId');
    const id = c.req.param('id');
    
    const body = await c.req.json();
    const updated = await postRepo.update(id, body, tenantId);
    
    if (!updated) {
        return c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Post not found' } }, 404);
    }
    
    const post = await postRepo.findById(id, tenantId);
    return c.json({ success: true, data: post });
});

// DELETE /api/posts/:id
postsRouter.delete('/:id', authMiddleware(), async (c) => {
    const tenantId = c.get('tenantId');
    const id = c.req.param('id');
    
    const deleted = await postRepo.delete(id, tenantId);
    
    if (!deleted) {
        return c.json({ success: false, error: { code: 'NOT_FOUND', message: 'Post not found' } }, 404);
    }
    
    return c.json({ success: true });
});

export { postsRouter };
```

---

## R2 Upload Template

```typescript
// packages/api/src/utils/r2.ts
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';

const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
});

const BUCKET = process.env.R2_BUCKET!;

export async function uploadToR2(
    key: string,
    body: ReadableStream,
    contentType: string
): Promise<string> {
    await r2.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
    }));
    
    // Return public URL (using custom domain if configured)
    return `https://${process.env.R2_PUBLIC_URL}/${key}`;
}

export async function getFromR2(key: string): Promise<ReadableStream> {
    const response = await r2.send(new GetObjectCommand({
        Bucket: BUCKET,
        Key: key,
    }));
    
    return response.Body as ReadableStream;
}
```

---

## MCP Tool Definition Template

```typescript
// packages/api/src/mcp/tools.ts
import { z } from 'zod';

export const mcpTools = [
    {
        name: 'list_posts',
        description: 'List posts for a tenant with optional filters',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string', enum: ['post', 'page', 'event', 'product'] },
                status: { type: 'string', enum: ['draft', 'published', 'archived'] },
                limit: { type: 'number', default: 20 },
                offset: { type: 'number', default: 0 },
            },
        },
    },
    {
        name: 'get_post',
        description: 'Get a single post by ID',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'string', description: 'Post ID' },
            },
            required: ['id'],
        },
    },
    {
        name: 'create_post',
        description: 'Create a new post',
        inputSchema: {
            type: 'object',
            properties: {
                type: { type: 'string', enum: ['post', 'page', 'event', 'product'] },
                title: { type: 'string' },
                content: { type: 'string' },
                slug: { type: 'string' },
                status: { type: 'string', enum: ['draft', 'published'] },
            },
            required: ['type', 'title', 'slug'],
        },
    },
    {
        name: 'update_post',
        description: 'Update an existing post',
        inputSchema: {
            type: 'object',
            properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                status: { type: 'string' },
            },
            required: ['id'],
        },
    },
    {
        name: 'update_site_theme',
        description: 'Update site theme configuration (colors, fonts, layout)',
        inputSchema: {
            type: 'object',
            properties: {
                theme: { type: 'object' },
            },
        },
    },
    {
        name: 'get_site_config',
        description: 'Get current site configuration',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
];

export type McpToolName = typeof mcpTools[number]['name'];
```

---

*Generated: 2026-02-02*
