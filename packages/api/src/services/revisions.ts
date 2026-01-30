import { BaseService, type ServiceContext } from './base';
import type { Content } from './content';

export interface Revision {
    id: string;
    postId: string;
    organizationId: string;
    content: string; // JSON snapshot
    version: number;
    changeSummary: string | null;
    createdBy: string | null;
    createdAt: string;
}

export class RevisionsService extends BaseService {
    constructor(ctx: ServiceContext) {
        super(ctx);
    }

    /**
     * Create a new revision from current content
     */
    async create(content: Content, summary?: string): Promise<Revision> {
        const id = this.generateId('rev');
        const timestamp = this.now();

        // Get next version number
        const lastRev = await this.db.prepare(
            'SELECT version FROM post_revisions WHERE post_id = ? ORDER BY version DESC LIMIT 1'
        ).bind(content.id).first<{ version: number }>();

        const version = (lastRev?.version || 0) + 1;

        // Serialize content state
        const snapshot = JSON.stringify(content);

        await this.db.prepare(`
            INSERT INTO post_revisions 
            (id, post_id, organization_id, content, version, change_summary, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
            id,
            content.id,
            this.tenantId, // Use tenant from context (content.organizationId might be redundant but safe)
            snapshot,
            version,
            summary || 'Auto-save',
            this.userId,
            timestamp
        ).run();

        // Limit revisions per post (e.g. keep last 20)
        // Optimization: run this async/fire-and-forget if possible, or simple delete
        await this.prune(content.id, 20);

        return {
            id,
            postId: content.id,
            organizationId: this.tenantId!, // Assumed checked
            content: snapshot,
            version,
            changeSummary: summary || 'Auto-save',
            createdBy: this.userId,
            createdAt: timestamp
        };
    }

    /**
     * List revisions for a post
     */
    async list(postId: string): Promise<Revision[]> {
        const result = await this.db.prepare(`
            SELECT * FROM post_revisions 
            WHERE post_id = ? AND organization_id = ? 
            ORDER BY version DESC
        `).bind(postId, this.tenantId).all<Record<string, unknown>>();

        return (result.results || []).map(row => this.mapRevision(row));
    }

    /**
     * Get a specific revision
     */
    async get(id: string): Promise<Revision | null> {
        const result = await this.db.prepare(`
            SELECT * FROM post_revisions 
            WHERE id = ? AND organization_id = ?
        `).bind(id, this.tenantId).first<Record<string, unknown>>();

        return result ? this.mapRevision(result) : null;
    }

    /**
     * Prune old revisions
     */
    async prune(postId: string, limit: number): Promise<void> {
        // Retrieve IDs to delete
        // SELECT id FROM post_revisions WHERE post_id = ? ORDER BY version DESC LIMIT -1 OFFSET ?
        await this.db.prepare(`
            DELETE FROM post_revisions 
            WHERE id IN (
                SELECT id FROM post_revisions 
                WHERE post_id = ? 
                ORDER BY version DESC 
                LIMIT -1 OFFSET ?
            )
        `).bind(postId, limit).run();
    }

    private mapRevision(row: Record<string, unknown>): Revision {
        return {
            id: row.id as string,
            postId: row.post_id as string,
            organizationId: row.organization_id as string,
            content: row.content as string,
            version: row.version as number,
            changeSummary: row.change_summary as string | null,
            createdBy: row.created_by as string | null,
            createdAt: row.created_at as string,
        };
    }
}
