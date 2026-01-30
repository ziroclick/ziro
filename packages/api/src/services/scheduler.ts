import { BasePublicService, type PublicServiceContext } from './base';

export class SchedulerService extends BasePublicService {
    constructor(ctx: PublicServiceContext) {
        super(ctx);
    }

    /**
     * Publish all scheduled posts that are due
     * Runs globally across all tenants
     */
    async publishDuePosts(): Promise<{ published: number; posts: any[] }> {
        const timestamp = this.now();

        // Atomic update and return published items
        const result = await this.db.prepare(`
            UPDATE posts 
            SET status = 'published', 
                published_at = scheduled_at,
                updated_at = ?
            WHERE status = 'scheduled' 
              AND scheduled_at IS NOT NULL 
              AND scheduled_at <= ?
            RETURNING id, title, organization_id, scheduled_at
        `).bind(timestamp, timestamp).all();

        const posts = result.results || [];

        if (posts.length > 0) {
            console.log(`[Scheduler] Published ${posts.length} posts:`, JSON.stringify(posts));
        }

        return {
            published: posts.length,
            posts
        };
    }
}
