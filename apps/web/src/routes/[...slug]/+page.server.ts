import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';

interface PageContent {
    id: string;
    title: string;
    slug: string;
    content: any;  // JSON content blocks
    excerpt?: string;
    featuredImage?: string;
    template?: string;
    status: string;
    parentId?: string;
    menuOrder?: number;
    publishedAt?: string;
    meta?: {
        layout?: string;
        headerVariant?: string;
        footerVariant?: string;
        seo?: {
            title?: string;
            description?: string;
            image?: string;
        };
    };
}

export const load: PageServerLoad = async ({ params, request, parent, platform }) => {
    const slug = params.slug;

    // Skip if this looks like a file request
    if (slug?.includes('.')) {
        throw error(404, 'Not found');
    }

    // Get tenant info from parent layout
    const { subdomain } = await parent();

    // Get API URL from Cloudflare platform.env or fallback
    const platformEnv = (platform as any)?.env || {};
    // Use localhost in dev mode if env not set
    const apiUrl = platformEnv.VITE_API_URL || import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8787' : 'https://api.ziro.click');

    try {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (subdomain) {
            headers['X-Tenant-Subdomain'] = subdomain;
            headers['X-Tenant-ID'] = subdomain;
        }

        // Try to fetch the page from the Site API (tenant-aware)
        console.log(`[...slug] Fetching: ${apiUrl}/api/site/pages/${slug} with subdomain: ${subdomain}`);
        const response = await globalThis.fetch(`${apiUrl}/api/site/pages/${slug}`, { headers });

        console.log(`[...slug] Response status: ${response.status}`);

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`[...slug] API Error: ${response.status} - ${errorBody}`);
            if (response.status === 404) {
                throw error(404, 'Page not found');
            }
            throw error(response.status, `Failed to load page: ${response.status}`);
        }

        const result = await response.json() as { success: boolean; data: PageContent };

        if (!result.success || !result.data) {
            throw error(404, 'Page not found');
        }

        // Don't show draft pages to non-authenticated users
        if (result.data.status !== 'published') {
            throw error(404, 'Page not found');
        }

        return {
            page: result.data,
        };
    } catch (err: any) {
        // If it's already a SvelteKit error, re-throw it
        if (err?.status) {
            throw err;
        }

        console.error(`[...slug] Failed to load page "${slug}":`, err);
        throw error(404, 'Page not found');
    }
};
