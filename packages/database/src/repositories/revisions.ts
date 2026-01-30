/**
 * Revisions Repository
 */

import type { D1Database, Revision } from '@ziro/types';
import { generateId, now, toCamelCase } from '../utils';

export interface CreateRevisionInput {
    postId: string;
    organizationId: string;
    content: string;
    authorId: string; // created_by
    changeSummary?: string;
}

export class RevisionsRepository {
    constructor(private db: D1Database) { }

    /**
     * Create a new revision
     */
    async create(input: CreateRevisionInput): Promise<Revision> {
        const id = generateId('rev');
        const timestamp = now();

        // Get next version
        const lastRev = await this.db.prepare(
            'SELECT version FROM post_revisions WHERE post_id = ? ORDER BY version DESC LIMIT 1'
        ).bind(input.postId).first<{ version: number }>();
        const version = (lastRev?.version || 0) + 1;

        await this.db
            .prepare(
                `INSERT INTO post_revisions 
                (id, post_id, organization_id, content, version, change_summary, created_by, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .bind(
                id,
                input.postId,
                input.organizationId,
                input.content,
                version,
                input.changeSummary || 'Auto-save',
                input.authorId,
                timestamp
            )
            .run();

        const revision = await this.findById(id);
        if (!revision) throw new Error('Failed to create revision');
        return revision;
    }

    /**
     * Find revision by ID
     */
    async findById(id: string): Promise<Revision | null> {
        const result = await this.db
            .prepare('SELECT * FROM post_revisions WHERE id = ?')
            .bind(id)
            .first<Record<string, unknown>>();

        return result ? this.mapRevision(result) : null;
    }

    /**
     * List revisions for a post
     */
    async listByPostId(postId: string): Promise<Revision[]> {
        const result = await this.db
            .prepare('SELECT * FROM post_revisions WHERE post_id = ? ORDER BY version DESC')
            .bind(postId)
            .all<Record<string, unknown>>();

        return result.results.map((row) => this.mapRevision(row));
    }

    /**
     * Delete a revision
     */
    async delete(id: string): Promise<boolean> {
        const result = await this.db
            .prepare('DELETE FROM post_revisions WHERE id = ?')
            .bind(id)
            .run();

        return result.meta.changes > 0;
    }

    /**
     * Prune old revisions (keep latest N)
     */
    async prune(postId: string, keep = 10): Promise<number> {
        // Find IDs to delete
        const result = await this.db
            .prepare(`
        SELECT id FROM post_revisions 
        WHERE post_id = ? 
        ORDER BY version DESC 
        LIMIT -1 OFFSET ?
      `)
            .bind(postId, keep)
            .all<{ id: string }>();

        if (result.results.length === 0) return 0;

        const ids = result.results.map(r => r.id);
        const placeholders = ids.map(() => '?').join(', ');

        const deleteResult = await this.db
            .prepare(`DELETE FROM post_revisions WHERE id IN (${placeholders})`)
            .bind(...ids)
            .run();

        return deleteResult.meta.changes;
    }

    private mapRevision(row: Record<string, unknown>): Revision {
        const camelRow = toCamelCase(row) as Record<string, unknown>;
        return {
            id: camelRow.id as string,
            postId: camelRow.postId as string,
            organizationId: camelRow.organizationId as string,
            content: camelRow.content as string,
            version: camelRow.version as number,
            changeSummary: camelRow.changeSummary as string,
            authorId: camelRow.createdBy as string,
            createdAt: camelRow.createdAt as string,
        };
    }
}
