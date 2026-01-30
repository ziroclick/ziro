/**
 * ZIRO CMS - Domain Management Routes
 * 
 * Handles custom domain verification and management.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { requireTenant, requireTenantMembership } from '../middleware/tenant';

const domainsRoutes = new Hono<{ Bindings: Env }>();

// ============================================================
// Check Domain Availability
// ============================================================

domainsRoutes.get('/check/:domain', async (c) => {
    const domain = c.req.param('domain');

    // Basic validation
    const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    if (!domainPattern.test(domain)) {
        return c.json({
            success: false,
            error: { code: 'INVALID_DOMAIN', message: 'Invalid domain format' },
        }, 400);
    }

    // Check if domain is already used
    const existing = await c.env.DB.prepare(
        'SELECT id FROM organizations WHERE custom_domain = ?'
    ).bind(domain).first();

    return c.json({
        success: true,
        data: {
            domain,
            available: !existing,
            cnameTarget: 'cname.ziro.app',
        },
    });
});

// ============================================================
// Add Custom Domain (requires auth)
// ============================================================

domainsRoutes.post(
    '/add',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;
            const body = await c.req.json<{ domain: string }>();
            const { domain } = body;

            // Validate domain
            const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
            if (!domain || !domainPattern.test(domain)) {
                return c.json({
                    success: false,
                    error: { code: 'INVALID_DOMAIN', message: 'Invalid domain format' },
                }, 400);
            }

            // Check if domain is already used by another org
            const existing = await c.env.DB.prepare(
                'SELECT id FROM organizations WHERE custom_domain = ? AND id != ?'
            ).bind(domain, tenant.id).first();

            if (existing) {
                return c.json({
                    success: false,
                    error: { code: 'DOMAIN_IN_USE', message: 'Domain is already in use' },
                }, 400);
            }

            // Register with Cloudflare for SaaS (if configured)
            let cloudflareHostnameId: string | null = null;
            const cnameTarget = 'customers.ziro.click';

            if (c.env.CLOUDFLARE_API_TOKEN && c.env.CLOUDFLARE_ZONE_ID) {
                const { CloudflareService } = await import('../services/cloudflare');
                const cfService = new CloudflareService(
                    c.env.CLOUDFLARE_API_TOKEN,
                    c.env.CLOUDFLARE_ZONE_ID
                );

                const result = await cfService.createCustomHostname(domain);
                if (result.success && result.data) {
                    cloudflareHostnameId = result.data.id;
                    console.log(`Created Cloudflare custom hostname: ${result.data.id}`);
                } else {
                    console.error('Cloudflare hostname creation failed:', result.error);
                    // Continue without Cloudflare - domain will still work via wildcard
                }
            }

            // Add domain to database (unverified initially)
            await c.env.DB.prepare(
                `UPDATE organizations 
                 SET custom_domain = ?, 
                     custom_domain_verified = FALSE, 
                     updated_at = datetime('now'),
                     settings = json_set(COALESCE(settings, '{}'), '$.cloudflare_hostname_id', ?)
                 WHERE id = ?`
            ).bind(domain, cloudflareHostnameId, tenant.id).run();

            return c.json({
                success: true,
                data: {
                    domain,
                    verified: false,
                    cnameTarget,
                    cloudflareStatus: cloudflareHostnameId ? 'pending' : 'manual',
                    instructions: `Add a CNAME record pointing ${domain} to ${cnameTarget}`,
                },
            });
        } catch (error) {
            console.error('Add domain error:', error);
            return c.json({
                success: false,
                error: { code: 'DOMAIN_ERROR', message: 'Failed to add domain' },
            }, 500);
        }
    }
);

// ============================================================
// Verify Custom Domain
// ============================================================

domainsRoutes.post(
    '/verify',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;

            if (!tenant.custom_domain) {
                return c.json({
                    success: false,
                    error: { code: 'NO_DOMAIN', message: 'No custom domain configured' },
                }, 400);
            }

            // Verify DNS by checking if the CNAME resolves correctly
            // In production, use Cloudflare API or DNS lookup
            // For now, we'll do a simple HTTP check
            const verificationResult = await verifyDomainDNS(tenant.custom_domain);

            if (verificationResult.verified) {
                await c.env.DB.prepare(
                    'UPDATE organizations SET custom_domain_verified = TRUE, updated_at = datetime(\'now\') WHERE id = ?'
                ).bind(tenant.id).run();

                return c.json({
                    success: true,
                    data: {
                        domain: tenant.custom_domain,
                        verified: true,
                        message: 'Domain verified successfully!',
                    },
                });
            }

            return c.json({
                success: false,
                error: {
                    code: 'DNS_NOT_CONFIGURED',
                    message: 'CNAME record not found. Please add: ' + tenant.custom_domain + ' → cname.ziro.app',
                    details: verificationResult.details,
                },
            }, 400);
        } catch (error) {
            console.error('Verify domain error:', error);
            return c.json({
                success: false,
                error: { code: 'VERIFICATION_ERROR', message: 'Failed to verify domain' },
            }, 500);
        }
    }
);

// ============================================================
// Remove Custom Domain
// ============================================================

domainsRoutes.delete(
    '/remove',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;

            await c.env.DB.prepare(
                'UPDATE organizations SET custom_domain = NULL, custom_domain_verified = FALSE, updated_at = datetime(\'now\') WHERE id = ?'
            ).bind(tenant.id).run();

            return c.json({
                success: true,
                data: { message: 'Custom domain removed' },
            });
        } catch (error) {
            console.error('Remove domain error:', error);
            return c.json({
                success: false,
                error: { code: 'REMOVE_ERROR', message: 'Failed to remove domain' },
            }, 500);
        }
    }
);

// ============================================================
// Get Domain Status
// ============================================================

domainsRoutes.get(
    '/status',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        const tenant = c.get('tenant')!;

        return c.json({
            success: true,
            data: {
                subdomain: `${tenant.slug}.ziro.app`,
                customDomain: tenant.custom_domain,
                customDomainVerified: tenant.custom_domain_verified,
                cnameTarget: 'cname.ziro.app',
            },
        });
    }
);

// ============================================================
// Helper: Verify DNS
// ============================================================

async function verifyDomainDNS(domain: string): Promise<{ verified: boolean; details?: string }> {
    try {
        // Use DNS-over-HTTPS (Cloudflare) to check CNAME
        const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=CNAME`, {
            headers: { 'Accept': 'application/dns-json' },
        });

        const data = await response.json() as {
            Status: number;
            Answer?: Array<{ type: number; data: string }>;
        };

        if (data.Status === 0 && data.Answer) {
            const cnameRecord = data.Answer.find(r => r.type === 5);
            if (cnameRecord && cnameRecord.data.includes('ziro.app')) {
                return { verified: true };
            }
            return { verified: false, details: `Found: ${cnameRecord?.data || 'No CNAME'}` };
        }

        return { verified: false, details: 'No CNAME record found' };
    } catch (error) {
        console.error('DNS verification error:', error);
        return { verified: false, details: 'DNS lookup failed' };
    }
}

export { domainsRoutes };
