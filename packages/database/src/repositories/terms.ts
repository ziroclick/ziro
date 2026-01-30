/**
 * Terms Repository (Categories, Tags, Custom Taxonomies)
 */

import type { Term, TaxonomyType, D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId, slugify, toCamelCase, buildWhere, buildPagination } from '../utils';

export interface CreateTermInput {
  taxonomy: TaxonomyType;
  name: string;
  slug?: string;
  description?: string;
  parentId?: string;
}

export interface UpdateTermInput {
  name?: string;
  slug?: string;
  description?: string | null;
  parentId?: string | null;
}

export interface TermFilters {
  taxonomy?: TaxonomyType;
  parentId?: string | null;
}

const ALLOWED_FIELDS = ['taxonomy', 'parentId'];

export class TermsRepository {
  constructor(private db: D1Database, private tenantId: string) { }

  /**
   * Create a new term
   */
  async create(input: CreateTermInput): Promise<Term> {
    const id = generateId('trm');
    let slug = input.slug ?? slugify(input.name);

    // Ensure unique slug within taxonomy
    slug = await this.ensureUniqueSlug(slug, input.taxonomy);

    await this.db
      .prepare(
        `INSERT INTO terms (id, organization_id, taxonomy, name, slug, description, parent_id, count)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .bind(
        id,
        this.tenantId,
        input.taxonomy,
        input.name,
        slug,
        input.description ?? null,
        input.parentId ?? null
      )
      .run();

    const term = await this.findById(id);
    if (!term) throw new Error('Failed to create term');
    return term;
  }

  /**
   * Find term by ID
   */
  async findById(id: string): Promise<Term | null> {
    const result = await this.db
      .prepare('SELECT * FROM terms WHERE id = ? AND organization_id = ?')
      .bind(id, this.tenantId)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Term>(result) : null;
  }

  /**
   * Find term by slug and taxonomy
   */
  async findBySlug(slug: string, taxonomy: TaxonomyType): Promise<Term | null> {
    const result = await this.db
      .prepare('SELECT * FROM terms WHERE slug = ? AND taxonomy = ? AND organization_id = ?')
      .bind(slug, taxonomy, this.tenantId)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Term>(result) : null;
  }

  /**
   * List terms with filtering and pagination
   */
  async list(
    filters: TermFilters = {},
    pagination: PaginationParams = {}
  ): Promise<{ terms: Term[]; meta: ApiMeta }> {
    const { clause: whereClauseBase, values: whereValuesBase } = buildWhere(filters, ALLOWED_FIELDS);

    // Add organization_id to where clause
    const whereClause = whereClauseBase
      ? `${whereClauseBase} AND organization_id = ?`
      : 'WHERE organization_id = ?';

    const whereValues = [...whereValuesBase, this.tenantId];

    const { clause: limitClause } = buildPagination(pagination.page, pagination.perPage);

    // Count total
    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM terms ${whereClause}`)
      .bind(...whereValues)
      .first<{ count: number }>();

    const total = countResult?.count ?? 0;

    // Get terms (ordered by name)
    const result = await this.db
      .prepare(`SELECT * FROM terms ${whereClause} ORDER BY name ASC ${limitClause}`)
      .bind(...whereValues)
      .all<Record<string, unknown>>();

    const terms = result.results.map((row) => toCamelCase<Term>(row));
    const perPage = pagination.perPage ?? 20;

    return {
      terms,
      meta: {
        total,
        page: pagination.page ?? 1,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * Get all terms for a taxonomy (no pagination, for dropdowns)
   */
  async getByTaxonomy(taxonomy: TaxonomyType): Promise<Term[]> {
    const result = await this.db
      .prepare('SELECT * FROM terms WHERE taxonomy = ? AND organization_id = ? ORDER BY name ASC')
      .bind(taxonomy, this.tenantId)
      .all<Record<string, unknown>>();

    return result.results.map((row) => toCamelCase<Term>(row));
  }

  /**
   * Get hierarchical terms (with parent-child structure)
   */
  async getHierarchy(taxonomy: TaxonomyType): Promise<(Term & { children: Term[] })[]> {
    const allTerms = await this.getByTaxonomy(taxonomy);

    const rootTerms: (Term & { children: Term[] })[] = [];
    const termMap = new Map<string, Term & { children: Term[] }>();

    // Create term map with children array
    for (const term of allTerms) {
      termMap.set(term.id, { ...term, children: [] });
    }

    // Build hierarchy
    for (const term of allTerms) {
      const termWithChildren = termMap.get(term.id)!;
      if (term.parentId && termMap.has(term.parentId)) {
        termMap.get(term.parentId)!.children.push(termWithChildren);
      } else {
        rootTerms.push(termWithChildren);
      }
    }

    return rootTerms;
  }

  /**
   * Update a term
   */
  async update(id: string, input: UpdateTermInput): Promise<Term | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }
    if (input.slug !== undefined) {
      const slug = await this.ensureUniqueSlug(input.slug, existing.taxonomy, id);
      updates.push('slug = ?');
      values.push(slug);
    }
    if (input.description !== undefined) {
      updates.push('description = ?');
      values.push(input.description);
    }
    if (input.parentId !== undefined) {
      // Prevent circular references
      if (input.parentId !== id) {
        updates.push('parent_id = ?');
        values.push(input.parentId);
      }
    }

    if (updates.length === 0) {
      return existing;
    }

    values.push(id);
    // Ensure we only update matching organization_id
    values.push(this.tenantId);

    await this.db
      .prepare(`UPDATE terms SET ${updates.join(', ')} WHERE id = ? AND organization_id = ?`)
      .bind(...values)
      .run();

    return this.findById(id);
  }

  /**
   * Delete a term
   */
  async delete(id: string): Promise<boolean> {
    // Verify ownership
    const existing = await this.findById(id);
    if (!existing) return false;

    // First, update children to have no parent (scoped)
    await this.db
      .prepare('UPDATE terms SET parent_id = NULL WHERE parent_id = ? AND organization_id = ?')
      .bind(id, this.tenantId)
      .run();

    // Delete relationships
    // Note: relationships don't have organization_id, but the term does.
    // Clean up all relationships for this term.
    await this.db
      .prepare('DELETE FROM term_relationships WHERE term_id = ?')
      .bind(id)
      .run();

    // Delete term
    const result = await this.db
      .prepare('DELETE FROM terms WHERE id = ? AND organization_id = ?')
      .bind(id, this.tenantId)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Add term to post
   * NOTE: Does not verify if post belongs to same tenant. Caller must verify via PostsRepository.
   */
  async addToPost(postId: string, termId: string, order = 0): Promise<void> {
    // Optional: Verify term belongs to tenant
    const term = await this.findById(termId);
    if (!term) throw new Error('Term not found or access denied');

    await this.db
      .prepare(
        `INSERT OR REPLACE INTO term_relationships (post_id, term_id, term_order)
         VALUES (?, ?, ?)`
      )
      .bind(postId, termId, order)
      .run();

    // Update count
    await this.updateCount(termId);
  }

  /**
   * Remove term from post
   */
  async removeFromPost(postId: string, termId: string): Promise<void> {
    await this.db
      .prepare('DELETE FROM term_relationships WHERE post_id = ? AND term_id = ?')
      .bind(postId, termId)
      .run();

    // Update count
    await this.updateCount(termId);
  }

  /**
   * Get terms for a post
   */
  async getForPost(postId: string, taxonomy?: TaxonomyType): Promise<Term[]> {
    // We filter by organization_id on the terms join to ensure we only return terms belonging to this tenant
    const query = taxonomy
      ? `SELECT t.* FROM terms t
         JOIN term_relationships tr ON t.id = tr.term_id
         WHERE tr.post_id = ? AND t.taxonomy = ? AND t.organization_id = ?
         ORDER BY tr.term_order ASC`
      : `SELECT t.* FROM terms t
         JOIN term_relationships tr ON t.id = tr.term_id
         WHERE tr.post_id = ? AND t.organization_id = ?
         ORDER BY t.taxonomy, tr.term_order ASC`;

    const result = taxonomy
      ? await this.db.prepare(query).bind(postId, taxonomy, this.tenantId).all<Record<string, unknown>>()
      : await this.db.prepare(query).bind(postId, this.tenantId).all<Record<string, unknown>>();

    return result.results.map((row) => toCamelCase(row) as Term);
  }

  /**
   * Set terms for a post (replace all terms of a taxonomy)
   */
  async setForPost(postId: string, taxonomy: TaxonomyType, termIds: string[]): Promise<void> {
    // Get current term IDs for this taxonomy
    const currentTerms = await this.getForPost(postId, taxonomy);
    const currentIds = currentTerms.map((t) => t.id);

    // Remove old relationships
    for (const termId of currentIds) {
      if (!termIds.includes(termId)) {
        await this.removeFromPost(postId, termId);
      }
    }

    // Add new relationships
    for (let i = 0; i < termIds.length; i++) {
      const termId = termIds[i];
      if (termId && !currentIds.includes(termId)) {
        await this.addToPost(postId, termId, i);
      }
    }
  }

  /**
   * Update term count
   * Scoped by organization_id? 'id' is unique enough, but better safe.
   */
  private async updateCount(termId: string): Promise<void> {
    await this.db
      .prepare(
        `UPDATE terms SET count = (
          SELECT COUNT(*) FROM term_relationships WHERE term_id = ?
        ) WHERE id = ? AND organization_id = ?`
      )
      .bind(termId, termId, this.tenantId)
      .run();
  }

  /**
   * Ensure unique slug within taxonomy
   * Scoped by organization_id
   */
  private async ensureUniqueSlug(slug: string, taxonomy: TaxonomyType, excludeId?: string): Promise<string> {
    let finalSlug = slug;
    let counter = 1;

    while (true) {
      const query = excludeId
        ? 'SELECT 1 FROM terms WHERE slug = ? AND taxonomy = ? AND organization_id = ? AND id != ? LIMIT 1'
        : 'SELECT 1 FROM terms WHERE slug = ? AND taxonomy = ? AND organization_id = ? LIMIT 1';

      const exists = excludeId
        ? await this.db.prepare(query).bind(finalSlug, taxonomy, this.tenantId, excludeId).first()
        : await this.db.prepare(query).bind(finalSlug, taxonomy, this.tenantId).first();

      if (!exists) break;

      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    return finalSlug;
  }
}
