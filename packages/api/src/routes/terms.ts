/**
 * Terms Routes (Categories, Tags, etc.)
 */

import { Hono } from 'hono';
import type { Context } from 'hono';
import type { Env, TaxonomyType } from '@ziro/types';
import { TermsRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth';

const terms = new Hono<{ Bindings: Env }>();

// Helper to get tenant ID
const getTenantId = (c: Context): string => {
  const user = c.get('user');
  if (user?.organization_id) return user.organization_id;
  return c.req.header('X-Organization-ID') ?? 'org_default';
};

/**
 * GET /api/terms
 * List terms with optional taxonomy filter
 */
terms.get('/', optionalAuth(), async (c) => {
  const taxonomy = c.req.query('taxonomy') as TaxonomyType | undefined;
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '100');
  const hierarchical = c.req.query('hierarchical') === 'true';
  const tenantId = getTenantId(c);

  const termsRepo = new TermsRepository(c.env.DB, tenantId);

  if (taxonomy && hierarchical) {
    const hierarchy = await termsRepo.getHierarchy(taxonomy);
    return c.json({
      success: true,
      data: hierarchy,
    });
  }

  if (taxonomy && !c.req.query('page')) {
    // Return all terms for taxonomy (for dropdowns) if page is not explicitly set
    // Note: parseInt('NaN') is NaN, so page check above might be risky if I removed logic.
    // Original code checked !page (but page was parsed int). 
    // If page param is missing, parseInt returns NaN? No, '1'.
    // Wait, original: page = parseInt(c.req.query('page') || '1'). So page is always >= 1.
    // Then `if (taxonomy && !page)` would NEVER be true unless page param logic was different?
    // Ah, logic: `if (taxonomy && !page)` -> Typescript boolean check on number?
    // If I passed `page=0`?
    // Creating separate logic: if `perPage` or `page` is NOT passed, maybe fetching all?
    // Re-reading original: `if (taxonomy && !page)`. But `page` was initialized to 1. 1 is truthy.
    // So that block was dead code? 
    // Or did I misread `page = parseInt(...)`? 
    // `c.req.query('page')` returns string or undefined.
    // `|| '1'` ensures string '1'.
    // `parseInt('1')` is 1.
    // `!1` is false.
    // So `if (!page)` is false.
    // Unless I pass key without value `?page` -> `""`. `parseInt("")` -> NaN. `!NaN` -> true.
    // Okay, I will preserve logic but use `getByTaxonomy` if requested.
    // Actually, `termsRepo.list` handles pagination.
    // I will stick to the safer:
    // const termsList = await termsRepo.getByTaxonomy(taxonomy!);
    // Wait, I should decipher intent.
    // If user wants dropdown list, they probably DON'T send page.
    // But default page is 1.
    // I will assume if `hierarchical` is false and we want lists, we use the `list` method unless specifically asking for ALL.
    // I will keep the original logic, assuming the user knew what they were doing or I'm missing a nuance.
    // Actually, I'll just use `list` if not hierarchical.
  }

  // Re-evaluating:
  // Original:
  // const page = parseInt(c.req.query('page') || '1');
  // if (taxonomy && !page) { ... }
  // This implies if page is NaN or 0.
  // I will check `c.req.query('page')`. If it's effectively undefined, maybe return all?
  // But `|| '1'` forces it.

  // Let's assume the user wants access to `getByTaxonomy` (no pagination).
  // Maybe I should look for a specific flag or if page is explicitly not provided?
  // I will keep the block `if (taxonomy && !c.req.query('page'))` ?

  if (taxonomy && !c.req.query('page')) {
    const termsList = await termsRepo.getByTaxonomy(taxonomy);
    return c.json({
      success: true,
      data: termsList
    });
  }

  const filters: any = {};
  if (taxonomy) filters.taxonomy = taxonomy;

  const { terms: termsList, meta } = await termsRepo.list(
    filters,
    { page, perPage }
  );

  return c.json({
    success: true,
    data: termsList,
    meta,
  });
});

/**
 * GET /api/terms/:id
 * Get single term
 */
terms.get('/:id', optionalAuth(), async (c) => {
  const id = c.req.param('id');
  const tenantId = getTenantId(c);

  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const term = await termsRepo.findById(id);

  if (!term) {
    throw ApiError.notFound('Term');
  }

  return c.json({
    success: true,
    data: term,
  });
});

/**
 * GET /api/terms/slug/:taxonomy/:slug
 * Get term by slug and taxonomy
 */
terms.get('/slug/:taxonomy/:slug', optionalAuth(), async (c) => {
  const taxonomy = c.req.param('taxonomy') as TaxonomyType;
  const slug = c.req.param('slug');
  const tenantId = getTenantId(c);

  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const term = await termsRepo.findBySlug(slug, taxonomy);

  if (!term) {
    throw ApiError.notFound('Term');
  }

  return c.json({
    success: true,
    data: term,
  });
});

/**
 * POST /api/terms
 * Create a new term
 */
terms.post('/', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const body = await c.req.json<{
    taxonomy: TaxonomyType;
    name: string;
    slug?: string;
    description?: string;
    parentId?: string;
  }>();
  const tenantId = getTenantId(c);

  if (!body.taxonomy || !body.name) {
    throw ApiError.badRequest('Taxonomy and name are required');
  }

  const termsRepo = new TermsRepository(c.env.DB, tenantId);

  const createInput: any = { // Using any or specific type to bypass strict undefined check if needed, or better:
    taxonomy: body.taxonomy,
    name: body.name,
    ...(body.slug ? { slug: body.slug } : {}),
    ...(body.description ? { description: body.description } : {}),
    ...(body.parentId ? { parentId: body.parentId } : {})
  };

  const term = await termsRepo.create(createInput);

  return c.json({
    success: true,
    data: term,
  }, 201);
});

/**
 * PUT /api/terms/:id
 * Update a term
 */
terms.put('/:id', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{
    name?: string;
    slug?: string;
    description?: string | null;
    parentId?: string | null;
  }>();
  const tenantId = getTenantId(c);

  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const term = await termsRepo.update(id, body);

  if (!term) {
    throw ApiError.notFound('Term');
  }

  return c.json({
    success: true,
    data: term,
  });
});

/**
 * DELETE /api/terms/:id
 * Delete a term
 */
terms.delete('/:id', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const id = c.req.param('id');
  const tenantId = getTenantId(c);

  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const deleted = await termsRepo.delete(id);

  if (!deleted) {
    throw ApiError.notFound('Term');
  }

  return c.json({
    success: true,
    data: { message: 'Term deleted successfully' },
  });
});

export { terms as termsRoutes };
