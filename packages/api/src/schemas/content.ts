/**
 * ZIRO API - Content Schemas
 * Zod validation for posts, pages, and all content types
 */

import { z } from 'zod';

// Content status enum
export const contentStatusSchema = z.enum(['draft', 'published', 'pending', 'trash']);

// Content type enum
export const contentTypeSchema = z.enum(['post', 'page', 'event', 'product']);

// ZiroNode block (flexible for editor content)
export type ZiroNode = {
    id: string;
    type: string;
    props?: Record<string, unknown>;
    children?: ZiroNode[];
};

export const ziroNodeSchema: z.ZodType<ZiroNode> = z.lazy(() => z.object({
    id: z.string(),
    type: z.string(),
    props: z.record(z.string(), z.unknown()).optional(),
    children: z.array(ziroNodeSchema).optional(),
})) as z.ZodType<ZiroNode>;

// Create post/page
export const createContentSchema = z.object({
    type: contentTypeSchema.default('post'),
    title: z.string().min(1, 'Title required').max(200, 'Title too long'),
    slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with dashes').optional(),
    content: z.array(ziroNodeSchema).optional().default([]),
    excerpt: z.string().max(500).optional().nullable(),
    status: contentStatusSchema.default('draft'),
    featuredImage: z.string().url().optional().nullable(),
    template: z.string().optional().nullable(),
    parentId: z.string().optional().nullable(),
    menuOrder: z.number().int().min(0).optional(),
    terms: z.array(z.object({
        taxonomy: z.string(),
        termIds: z.array(z.string()),
    })).optional(),
});

// Update post/page
export const updateContentSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
    content: z.array(ziroNodeSchema).optional(),
    excerpt: z.string().max(500).optional().nullable(),
    status: contentStatusSchema.optional(),
    featuredImage: z.string().url().optional().nullable(),
    template: z.string().optional().nullable(),
    parentId: z.string().optional().nullable(),
    menuOrder: z.number().int().min(0).optional(),
    terms: z.array(z.object({
        taxonomy: z.string(),
        termIds: z.array(z.string()),
    })).optional(),
});

// List content query params
export const listContentQuerySchema = z.object({
    type: contentTypeSchema.optional(),
    status: contentStatusSchema.optional(),
    authorId: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    perPage: z.coerce.number().int().min(1).max(100).default(20),
    orderBy: z.enum(['createdAt', 'updatedAt', 'publishedAt', 'title', 'menuOrder']).default('createdAt'),
    order: z.enum(['asc', 'desc']).default('desc'),
    search: z.string().optional(),
});

// Bulk operations
export const bulkIdsSchema = z.object({
    ids: z.array(z.string()).min(1, 'At least one ID required'),
});

export const bulkStatusSchema = z.object({
    ids: z.array(z.string()).min(1),
    status: contentStatusSchema,
});

// Export types
export type ContentStatus = z.infer<typeof contentStatusSchema>;
export type ContentType = z.infer<typeof contentTypeSchema>;
// export type ZiroNode = z.infer<typeof ziroNodeSchema>;
export type CreateContentInput = z.infer<typeof createContentSchema>;
export type UpdateContentInput = z.infer<typeof updateContentSchema>;
export type ListContentQuery = z.infer<typeof listContentQuerySchema>;
export type BulkIdsInput = z.infer<typeof bulkIdsSchema>;
export type BulkStatusInput = z.infer<typeof bulkStatusSchema>;
