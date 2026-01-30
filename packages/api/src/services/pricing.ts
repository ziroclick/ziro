import type { D1Database } from '@cloudflare/workers-types';
import { ApiError } from '../middleware/error';

export const PLANS = {
    free: { users: 3, sites: 1, name: 'Free Loophole' },
    starter: { users: 3, sites: 1, name: 'Starter' },
    pro: { users: 10, sites: 1, name: 'Pro' },
    business: { users: 25, sites: 1, name: 'Business' },
    agency: { users: 9999, sites: 5, name: 'Agency' }
};

export class PricingService {
    constructor(private db: D1Database) { }

    /**
     * Check if organization can create new resource
     */
    async checkLimit(organizationId: string, resource: 'users' | 'sites') {
        // 1. Get Org Plan
        const org = await this.db.prepare('SELECT plan FROM organizations WHERE id = ?')
            .bind(organizationId).first<{ plan: string }>();

        if (!org) throw ApiError.notFound('Organization not found');

        const planKey = (org.plan || 'free') as keyof typeof PLANS;
        const plan = PLANS[planKey] || PLANS.free;

        // 2. Count current usage
        let count = 0;
        if (resource === 'users') {
            const res = await this.db.prepare(
                'SELECT COUNT(*) as count FROM organization_members WHERE organization_id = ?'
            ).bind(organizationId).first<{ count: number }>();
            count = res?.count || 0;
        } else if (resource === 'sites') {
            const res = await this.db.prepare(
                'SELECT COUNT(*) as count FROM sites WHERE organization_id = ?'
            ).bind(organizationId).first<{ count: number }>();
            count = res?.count || 0;
        }

        // 3. Enforce
        const limit = plan[resource];
        if (count >= limit) {
            throw ApiError.forbidden(
                `Plan limit reached. Your ${plan.name} plan allows max ${limit} ${resource}. Please upgrade.`
            );
        }
    }
}
