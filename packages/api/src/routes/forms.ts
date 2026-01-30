/**
 * Forms API Routes
 * Form builder and submissions management
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { requireTenantMembership } from '../middleware/tenant';

const forms = new Hono<{ Bindings: Env }>();

// Helper to generate IDs
function generateId(prefix: string): string {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ============================================================
// Form Definitions CRUD
// ============================================================

/**
 * GET /api/forms
 * List all forms for current organization
 */
forms.get('/', requireAuth(), requireTenantMembership(), async (c) => {
    const tenantId = c.get('tenantId');
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '20');
    const offset = (page - 1) * limit;

    try {
        const result = await c.env.DB.prepare(`
            SELECT * FROM forms 
            WHERE organization_id = ? 
            ORDER BY created_at DESC 
            LIMIT ? OFFSET ?
        `).bind(tenantId, limit, offset).all();

        const countResult = await c.env.DB.prepare(`
            SELECT COUNT(*) as total FROM forms WHERE organization_id = ?
        `).bind(tenantId).first<{ total: number }>();

        return c.json({
            success: true,
            data: result.results?.map(form => {
                const f = form as Record<string, any>;
                return {
                    ...f,
                    fields: JSON.parse(f.fields || '[]'),
                    settings: JSON.parse(f.settings || '{}'),
                };
            }) || [],
            meta: {
                total: countResult?.total || 0,
                page,
                perPage: limit,
                totalPages: Math.ceil((countResult?.total || 0) / limit),
            },
        });
    } catch (error) {
        console.error('Forms list error:', error);
        return c.json({ success: false, error: 'Failed to fetch forms' }, 500);
    }
});

/**
 * GET /api/forms/:id
 * Get single form
 */
forms.get('/:id', requireAuth(), requireTenantMembership(), async (c) => {
    const id = c.req.param('id');
    const tenantId = c.get('tenantId');

    try {
        const form = await c.env.DB.prepare(`
            SELECT * FROM forms WHERE id = ? AND organization_id = ?
        `).bind(id, tenantId).first();

        if (!form) {
            return c.json({ success: false, error: 'Form not found' }, 404);
        }

        const f = form as Record<string, any>;
        return c.json({
            success: true,
            data: {
                ...f,
                fields: JSON.parse(f.fields || '[]'),
                settings: JSON.parse(f.settings || '{}'),
            },
        });
    } catch (error) {
        console.error('Form get error:', error);
        return c.json({ success: false, error: 'Failed to fetch form' }, 500);
    }
});

import { z } from 'zod';

const formSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
    fields: z.array(z.any()).optional().default([]),
    settings: z.record(z.string(), z.any()).optional().default({}),
    status: z.enum(['draft', 'active']).optional().default('draft'),
});

const updateFormSchema = formSchema.partial();

/**
 * POST /api/forms
 * Create new form
 */
forms.post('/', requireAuth(), requireTenantMembership(), async (c) => {
    const tenantId = c.get('tenantId');
    const body = await c.req.json();

    const result = formSchema.safeParse(body);
    if (!result.success) {
        return c.json({ success: false, error: result.error?.issues[0]?.message || 'Invalid input' }, 400);
    }

    const { name, description, fields, settings, status } = result.data;

    try {
        const id = generateId('form');

        await c.env.DB.prepare(`
            INSERT INTO forms (id, organization_id, name, description, fields, settings, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).bind(
            id,
            tenantId,
            name,
            description || '',
            JSON.stringify(fields),
            JSON.stringify(settings),
            status
        ).run();

        return c.json({
            success: true,
            data: {
                id,
                name,
                description,
                fields,
                settings,
                status,
            },
        }, 201);
    } catch (error) {
        console.error('Form create error:', error);
        return c.json({ success: false, error: 'Failed to create form' }, 500);
    }
});

/**
 * PUT /api/forms/:id
 * Update form
 */
forms.put('/:id', requireAuth(), requireTenantMembership(), async (c) => {
    const id = c.req.param('id');
    const tenantId = c.get('tenantId');
    const body = await c.req.json();

    const result = updateFormSchema.safeParse(body);
    if (!result.success) {
        return c.json({ success: false, error: result.error?.issues[0]?.message || 'Invalid input' }, 400);
    }

    try {
        const existing = await c.env.DB.prepare(`
            SELECT * FROM forms WHERE id = ? AND organization_id = ?
        `).bind(id, tenantId).first();

        if (!existing) {
            return c.json({ success: false, error: 'Form not found' }, 404);
        }

        const updates: string[] = [];
        const values: any[] = [];
        const data = result.data;

        if (data.name !== undefined) {
            updates.push('name = ?');
            values.push(data.name);
        }
        if (data.description !== undefined) {
            updates.push('description = ?');
            values.push(data.description);
        }
        if (data.fields !== undefined) {
            updates.push('fields = ?');
            values.push(JSON.stringify(data.fields));
        }
        if (data.settings !== undefined) {
            updates.push('settings = ?');
            values.push(JSON.stringify(data.settings));
        }
        if (data.status !== undefined) {
            updates.push('status = ?');
            values.push(data.status);
        }

        if (updates.length === 0) {
            return c.json({ success: true, message: 'No changes made' });
        }

        updates.push("updated_at = datetime('now')");
        values.push(id);
        values.push(tenantId);

        await c.env.DB.prepare(`
            UPDATE forms SET ${updates.join(', ')} WHERE id = ? AND organization_id = ?
        `).bind(...values).run();

        const updated = await c.env.DB.prepare(`
            SELECT * FROM forms WHERE id = ?
        `).bind(id).first();

        const u = updated as Record<string, any>;
        return c.json({
            success: true,
            data: {
                ...u,
                fields: JSON.parse(u.fields || '[]'),
                settings: JSON.parse(u.settings || '{}'),
            },
        });
    } catch (error) {
        console.error('Form update error:', error);
        return c.json({ success: false, error: 'Failed to update form' }, 500);
    }
});

/**
 * DELETE /api/forms/:id
 * Delete form
 */
forms.delete('/:id', requireAuth(), requireTenantMembership(), async (c) => {
    const id = c.req.param('id');
    const tenantId = c.get('tenantId');

    try {
        const result = await c.env.DB.prepare('DELETE FROM forms WHERE id = ? AND organization_id = ?').bind(id, tenantId).run();
        if (result.meta.changes === 0) {
            return c.json({ success: false, error: 'Form not found' }, 404);
        }
        return c.json({ success: true, message: 'Form deleted' });
    } catch (error) {
        console.error('Form delete error:', error);
        return c.json({ success: false, error: 'Failed to delete form' }, 500);
    }
});

// ============================================================
// Public Form Access
// ============================================================

/**
 * GET /api/forms/public/:id
 * Get public form definition
 */
forms.get('/public/:id', async (c) => {
    const id = c.req.param('id');

    try {
        const form = await c.env.DB.prepare(`
            SELECT id, organization_id, name, description, fields, settings, status 
            FROM forms 
            WHERE id = ? AND status = 'active'
        `).bind(id).first();

        if (!form) {
            return c.json({ success: false, error: 'Form not found or inactive' }, 404);
        }

        const f = form as Record<string, any>;
        return c.json({
            success: true,
            data: {
                id: f.id,
                name: f.name,
                description: f.description,
                fields: JSON.parse(f.fields || '[]'),
                settings: JSON.parse(f.settings || '{}'),
            },
        });
    } catch (error) {
        console.error('Public form get error:', error);
        return c.json({ success: false, error: 'Failed to fetch form' }, 500);
    }
});

// ============================================================
// Form Submissions
// ============================================================

/**
 * POST /api/forms/:id/submit
 * Submit form (public endpoint)
 */
forms.post('/:id/submit', async (c) => {
    const formId = c.req.param('id');
    const body = await c.req.json<Record<string, any>>();

    try {
        // Get the form to verify it exists and is active
        const form = await c.env.DB.prepare(`
            SELECT id, organization_id FROM forms WHERE id = ? AND status = 'active'
        `).bind(formId).first<{ id: string, organization_id: string }>();

        if (!form) {
            return c.json({ success: false, error: 'Form not found or inactive' }, 404);
        }

        // Get request metadata
        const ipAddress = c.req.header('CF-Connecting-IP') || null;
        const userAgent = c.req.header('User-Agent') || null;
        const referrer = c.req.header('Referer') || null;

        const id = generateId('sub');

        await c.env.DB.prepare(`
            INSERT INTO form_submissions (id, organization_id, form_id, data, ip_address, user_agent, referrer)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).bind(
            id,
            form.organization_id,
            formId,
            JSON.stringify(body),
            ipAddress,
            userAgent,
            referrer
        ).run();

        // Update submission count
        await c.env.DB.prepare(`
            UPDATE forms SET submissions_count = submissions_count + 1 WHERE id = ?
        `).bind(formId).run();

        return c.json({
            success: true,
            message: 'Form submitted successfully',
            submissionId: id,
        });
    } catch (error) {
        console.error('Form submission error:', error);
        return c.json({ success: false, error: 'Failed to submit form' }, 500);
    }
});

/**
 * GET /api/forms/:id/submissions
 * Get form submissions (private)
 */
forms.get('/:id/submissions', requireAuth(), requireTenantMembership(), async (c) => {
    const formId = c.req.param('id');
    const tenantId = c.get('tenantId');
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = (page - 1) * limit;

    try {
        const result = await c.env.DB.prepare(`
            SELECT * FROM form_submissions 
            WHERE form_id = ? AND organization_id = ? 
            ORDER BY created_at DESC 
            LIMIT ? OFFSET ?
        `).bind(formId, tenantId, limit, offset).all();

        const countResult = await c.env.DB.prepare(`
            SELECT COUNT(*) as total FROM form_submissions WHERE form_id = ? AND organization_id = ?
        `).bind(formId, tenantId).first<{ total: number }>();

        return c.json({
            success: true,
            data: result.results?.map(sub => {
                const s = sub as Record<string, any>;
                return {
                    ...s,
                    data: JSON.parse(s.data || '{}'),
                };
            }) || [],
            meta: {
                total: countResult?.total || 0,
                page,
                perPage: limit,
                totalPages: Math.ceil((countResult?.total || 0) / limit),
            },
        });
    } catch (error) {
        console.error('Submissions list error:', error);
        return c.json({ success: false, error: 'Failed to fetch submissions' }, 500);
    }
});

/**
 * DELETE /api/forms/:formId/submissions/:id
 * Delete submission
 */
forms.delete('/:formId/submissions/:id', requireAuth(), requireTenantMembership(), async (c) => {
    const id = c.req.param('id');
    const tenantId = c.get('tenantId');

    try {
        const result = await c.env.DB.prepare('DELETE FROM form_submissions WHERE id = ? AND organization_id = ?').bind(id, tenantId).run();
        if (result.meta.changes === 0) {
            return c.json({ success: false, error: 'Submission not found' }, 404);
        }
        return c.json({ success: true, message: 'Submission deleted' });
    } catch (error) {
        console.error('Submission delete error:', error);
        return c.json({ success: false, error: 'Failed to delete submission' }, 500);
    }
});

export { forms as formsRoutes };
