/**
 * ZIRO - Onboarding Schemas
 * Zod validation for client registration and site setup
 */

import { z } from 'zod';

/**
 * Client registration - creates user + organization + subdomain
 */
export const registerClientSchema = z.object({
    // User info
    email: z.string().email('Invalid email address'),
    password: z.string().regex(/^\d{6}$/, 'PIN must be exactly 6 digits'),
    name: z.string().min(2, 'Name must be at least 2 characters'),

    // Organization/Site info
    businessName: z.string().min(2, 'Business name is required'),
    subdomain: z
        .string()
        .min(3, 'Subdomain must be at least 3 characters')
        .max(63, 'Subdomain too long')
        .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/,
            'Subdomain must be lowercase alphanumeric with hyphens'),

    // Optional
    vertical: z.string().optional(), // restaurant, gym, salon, etc.
    phone: z.string().optional(),
});

export type RegisterClientInput = z.infer<typeof registerClientSchema>;

/**
 * Site creation (for existing users)
 */
export const createSiteSchema = z.object({
    name: z.string().min(2),
    subdomain: z
        .string()
        .min(3)
        .max(63)
        .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/),
});

export type CreateSiteInput = z.infer<typeof createSiteSchema>;

/**
 * Custom domain setup
 */
export const addDomainSchema = z.object({
    domain: z
        .string()
        .regex(/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i, 'Invalid domain format'),
});

export type AddDomainInput = z.infer<typeof addDomainSchema>;

/**
 * Reserved subdomains that cannot be used
 */
export const RESERVED_SUBDOMAINS = [
    'www', 'api', 'admin', 'app', 'mail', 'ftp', 'blog', 'shop', 'store',
    'help', 'support', 'docs', 'cdn', 'assets', 'static', 'images', 'img',
    'dev', 'staging', 'test', 'demo', 'beta', 'alpha', 'preview',
    'dashboard', 'portal', 'login', 'auth', 'oauth', 'sso',
    'billing', 'payment', 'checkout', 'cart', 'account', 'profile',
    'settings', 'config', 'console', 'panel',
] as const;

/**
 * Check if subdomain is reserved
 */
export function isReservedSubdomain(subdomain: string): boolean {
    return RESERVED_SUBDOMAINS.includes(subdomain as any);
}
