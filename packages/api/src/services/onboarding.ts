/**
 * ZIRO - Onboarding Service
 * 
 * Atomic service for client registration flow:
 * 1. Create organization
 * 2. Create user (tenant_admin)
 * 3. Link user to organization (owner)
 * 4. Create site (domain)
 * 5. Return credentials
 */

import type { RegisterClientInput, CreateSiteInput } from '../schemas/onboarding';
import { isReservedSubdomain } from '../schemas/onboarding';
import { EmailService } from './email';
import { BasePublicService, PublicServiceContext } from './base';
import { hashPassword } from '../middleware/auth';

export interface RegistrationResult {
    organization: any;
    user: any;
    site: any;
    credentials: {
        email: string;
        siteUrl: string;
        adminUrl: string;
    };
}

export class OnboardingService extends BasePublicService {
    constructor(ctx: PublicServiceContext) {
        super(ctx);
    }

    /**
     * Register a new client (user + organization + site)
     */
    async registerClient(input: RegisterClientInput): Promise<RegistrationResult> {
        // Validation
        if (isReservedSubdomain(input.subdomain)) {
            throw new Error('This subdomain is reserved');
        }

        // Check availability
        const { available: slugAvailable } = await this.checkSubdomain(input.subdomain);
        if (!slugAvailable) {
            throw new Error('Subdomain is already taken');
        }

        const { available: emailAvailable } = await this.checkEmail(input.email);
        if (!emailAvailable) {
            throw new Error('Email is already registered');
        }

        // Generate IDs
        const orgId = this.generateId('org');
        const userId = this.generateId('usr');
        const siteId = this.generateId('site');
        const memberId = this.generateId('mem');
        const homePageId = this.generateId('page');
        const timestamp = this.now();

        const passwordHash = await hashPassword(input.password);
        const domain = `${input.subdomain}.ziro.app`;

        // Batch execution
        await this.db.batch([
            // 1. Create Organization
            this.db.prepare(`
                INSERT INTO organizations (id, name, slug, plan, subscription_status, created_at, updated_at)
                VALUES (?, ?, ?, 'free', 'active', ?, ?)
            `).bind(orgId, input.businessName, input.subdomain, timestamp, timestamp),

            // 2. Create User
            this.db.prepare(`
                INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
                VALUES (?, ?, ?, ?, 'tenant_admin', ?, ?)
            `).bind(userId, input.email.toLowerCase(), passwordHash, input.name, timestamp, timestamp),

            // 3. Link User (Owner)
            this.db.prepare(`
                INSERT INTO organization_members (id, organization_id, user_id, role)
                VALUES (?, ?, ?, 'owner')
            `).bind(memberId, orgId, userId),

            // 4. Create Site
            this.db.prepare(`
                INSERT INTO sites (id, organization_id, domain, primary_language, created_at, updated_at)
                VALUES (?, ?, ?, 'en', ?, ?)
            `).bind(siteId, orgId, domain, timestamp, timestamp),

            // 5. Default Options
            this.db.prepare(`
                INSERT INTO options (organization_id, key, value, autoload)
                VALUES (?, 'site_name', ?, 1)
            `).bind(orgId, JSON.stringify(input.businessName)),

            // 6. Initial Home Page
            this.db.prepare(`
                INSERT INTO posts (id, organization_id, type, slug, title, content, status, author_id, created_at, updated_at)
                VALUES (?, ?, 'page', 'home', 'Home', '[]', 'published', ?, ?, ?)
            `).bind(homePageId, orgId, userId, timestamp, timestamp)
        ]);

        // Send Welcome Email (non-blocking)
        if (this.env?.BREVO_API_KEY) {
            try {
                const emailService = new EmailService(
                    this.env.BREVO_API_KEY,
                    this.env.BREVO_SENDER_EMAIL
                        ? { email: this.env.BREVO_SENDER_EMAIL, name: 'ZIRO' }
                        : { email: 'noreply@ziro.app', name: 'ZIRO' }
                );
                const siteUrl = `https://${domain}`;
                const adminUrl = `https://admin.ziro.app`;

                await emailService.sendWelcomeEmail(input.email, input.name, {
                    siteUrl,
                    adminUrl,
                    subdomain: input.subdomain,
                });
            } catch (err) {
                console.error('Failed to send welcome email', err);
            }
        }

        const siteUrl = `https://${domain}`;
        const adminUrl = `${siteUrl}/admin`;

        return {
            organization: { id: orgId, name: input.businessName, slug: input.subdomain },
            user: { id: userId, email: input.email },
            site: { id: siteId, domain },
            credentials: {
                email: input.email.toLowerCase(),
                siteUrl,
                adminUrl,
            },
        };
    }

    /**
     * Check if subdomain is available (checks organization slug)
     */
    async checkSubdomain(subdomain: string): Promise<{ available: boolean; reason?: string }> {
        if (isReservedSubdomain(subdomain)) {
            return { available: false, reason: 'This subdomain is reserved' };
        }
        if (subdomain.length < 3) {
            return { available: false, reason: 'Subdomain must be at least 3 characters' };
        }

        // Check organizations slug
        const existing = await this.db.prepare(
            'SELECT id FROM organizations WHERE slug = ?'
        ).bind(subdomain).first();

        if (existing) {
            return { available: false, reason: 'Subdomain is already taken' };
        }

        return { available: true };
    }

    /**
     * Check if email is available
     */
    async checkEmail(email: string): Promise<{ available: boolean }> {
        const existing = await this.db.prepare(
            'SELECT id FROM users WHERE email = ?'
        ).bind(email.toLowerCase()).first();

        return { available: !existing };
    }

    /**
     * Create additional site
     */
    async createSite(orgId: string, userId: string, input: CreateSiteInput): Promise<any> {
        if (isReservedSubdomain(input.subdomain)) {
            throw new Error('This subdomain is reserved');
        }

        const domain = `${input.subdomain}.ziro.app`;
        const existing = await this.db.prepare('SELECT id FROM sites WHERE domain = ?').bind(domain).first();
        if (existing) throw new Error('Subdomain is already taken');

        const siteId = this.generateId('site');
        const timestamp = this.now();

        await this.db.prepare(`
            INSERT INTO sites (id, organization_id, domain, primary_language, created_at, updated_at)
            VALUES (?, ?, ?, 'en', ?, ?)
        `).bind(siteId, orgId, domain, timestamp, timestamp).run();

        return { id: siteId, domain };
    }
}
