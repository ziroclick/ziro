import type { D1Database } from '@ziro/types';
import { generateId } from '../utils';

export interface ActivityLogInput {
    organizationId: string;
    actorId: string;
    actorName?: string;
    actorEmail?: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, any>;
}

export class ActivityLogger {
    constructor(private db: D1Database) { }

    async log(input: ActivityLogInput): Promise<void> {
        try {
            const id = generateId('log');
            await this.db.prepare(`
        INSERT INTO activity_logs (
          id, organization_id, actor_id, actor_name, actor_email,
          action, entity_type, entity_id, metadata
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
                id,
                input.organizationId,
                input.actorId,
                input.actorName || null,
                input.actorEmail || null,
                input.action,
                input.entityType,
                input.entityId || null,
                input.metadata ? JSON.stringify(input.metadata) : null
            ).run();
        } catch (e) {
            // Don't fail the request if logging fails, but maybe log to console
            console.error('Failed to write activity log:', e);
        }
    }

    async list(organizationId: string, limit = 50) {
        const results = await this.db.prepare(`
      SELECT * FROM activity_logs 
      WHERE organization_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `).bind(organizationId, limit).all();

        return (results.results || []).map((row: any) => ({
            ...row,
            metadata: row.metadata ? JSON.parse(row.metadata as string) : null
        }));
    }
}
