import type { LayoutServerLoad } from './$types';
import type { SiteConfig } from '$lib/types';
import { ziroConfig } from '$lib/data/ziro-config';

// Domain patterns for production and local development
const DOMAIN_PATTERNS = ['.ziro.click', '.ziro.local'];

function extractSubdomain(host: string): string | null {
    for (const pattern of DOMAIN_PATTERNS) {
        if (host.includes(pattern)) {
            const parts = host.replace(pattern, '').split('.');
            return parts[0] || null;
        }
    }
    // Also handle localhost with port (e.g., templates.localhost:4173)
    if (host.includes('.localhost')) {
        const parts = host.split('.localhost')[0].split('.');
        return parts[0] || null;
    }
    return null;
}

export const load: LayoutServerLoad = async ({ url, request, platform }) => {
    const host = url.host;

    // Get Cloudflare platform env (for Pages/Workers)
    const platformEnv = (platform as any)?.env || {};

    // Get subdomain from router worker header (if proxied) or extract from hostname
    const routerSubdomain = request.headers.get('X-Tenant-Subdomain');
    const extractedSubdomain = routerSubdomain || extractSubdomain(host);

    // Reserved subdomains should show the main marketing site
    const reserved = ['www', 'admin', 'api', 'mail', 'ftp', ''];

    // Special handling for templates subdomain
    const isTemplates = extractedSubdomain === 'templates';

    // Check if it's a potential tenant site (not reserved, not templates)
    // If extractedSubdomain is null, it might be a CUSTOM DOMAIN, so we still consider it a candidate.
    const isCandidateForTenant = !isTemplates && (!extractedSubdomain || !reserved.includes(extractedSubdomain));

    const apiUrl = platformEnv.VITE_API_URL || import.meta.env.VITE_API_URL || 'https://api.ziro.click';

    // Debug logging 
    console.log(`[Layout] Host: ${host}, Candidate: ${isCandidateForTenant}, Subdomain: ${extractedSubdomain}, API: ${apiUrl}`);

    let siteConfig: SiteConfig | null = null;
    let isTenantSite = false;
    let finalSubdomain = extractedSubdomain;

    // 1. Try to fetch Site Config from API if it's a candidate
    if (isCandidateForTenant) {
        try {
            const headers: Record<string, string> = {
                'X-Tenant-Host': host,
            };
            if (extractedSubdomain) {
                headers['X-Tenant-Subdomain'] = extractedSubdomain;
            }

            // Use native globalThis.fetch to avoid SvelteKit's proxy handling
            // This ensures the request goes directly to the API server
            const targetUrl = `${apiUrl}/api/site/config`;
            console.log(`[Layout] Fetching: ${targetUrl} for host ${host}`);

            const response = await globalThis.fetch(targetUrl, { headers });

            if (response.ok) {
                const result = await response.json() as { success: boolean; data: SiteConfig };
                if (result.success) {
                    console.log(`[Layout] ✅ Loaded config from API for host: ${host}`);
                    siteConfig = result.data;
                    isTenantSite = true;
                }
            } else {
                console.warn(`[Layout] API returned ${response.status} for host ${host}`);
            }
        } catch (error) {
            console.error('[Layout] Failed to fetch site config:', error);
        }
    }

    // 2. Fallback Logic (Development or Landing Page)
    if (!siteConfig) {
        // Check for local development default tenant override
        const defaultTenantEnv = platformEnv.DEFAULT_TENANT || import.meta.env.VITE_DEFAULT_TENANT;

        // Only apply default tenant override if:
        // a) We are strictly on 'localhost' or no subdomain was found AND API failed
        // b) The ENV var is set and it is NOT 'www'
        if (defaultTenantEnv && defaultTenantEnv !== 'www' && !siteConfig) {
            console.log(`[Layout] ⚠️ Using local env default tenant: ${defaultTenantEnv}`);
            try {
                // Try fetching again with explicit subdomain header
                const targetUrl = `${apiUrl}/api/site/config`;
                const headers = { 'X-Tenant-Subdomain': defaultTenantEnv };
                const response = await globalThis.fetch(targetUrl, { headers });
                if (response.ok) {
                    const result = await response.json() as { success: boolean; data: SiteConfig };
                    if (result.success) {
                        siteConfig = result.data;
                        isTenantSite = true;
                        finalSubdomain = defaultTenantEnv;
                    }
                }
            } catch (e) {
                console.error('[Layout] Failed to load default tenant:', e);
            }
        }
    }

    // 3. Final Fallback: Use Ziro Core Config (Landing Page)
    if (!siteConfig) {
        console.log(`[Layout] 🏠 Using Ziro Landing fallback`);
        siteConfig = ziroConfig;
        isTenantSite = false;
    }

    return {
        siteConfig,
        subdomain: finalSubdomain,
        isTenantSite,
        isTemplates,
        source: isTenantSite ? 'api' : 'fallback'
    };
};
