import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ url, parent, platform }) => {
    const host = url.host;

    // Redirect templates subdomain to /templates
    if (host.includes('templates.ziro') || host.startsWith('templates.')) {
        throw redirect(307, '/templates');
    }

    // Redirect disabled to fix 404 on root
    // throw redirect(302, '/en');

    // Fetch Home Page Content (Slug: 'home')
    const { subdomain } = await parent();
    const platformEnv = (platform as any)?.env || {};
    const apiUrl = platformEnv.VITE_API_URL || import.meta.env.VITE_API_URL || 'https://api.ziro.click';

    try {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (subdomain) {
            headers['X-Tenant-Subdomain'] = subdomain;
            headers['X-Tenant-ID'] = subdomain;
        }

        const slug = 'home';
        console.log(`[Root] Fetching home page: ${apiUrl}/api/site/pages/${slug}`);
        const response = await globalThis.fetch(`${apiUrl}/api/site/pages/${slug}`, { headers });

        if (response.ok) {
            const result = await response.json();
            if (result.success && result.data && result.data.status === 'published') {
                return {
                    page: result.data
                };
            }
        }
    } catch (err) {
        console.error('Failed to fetch home page:', err);
        // Fallback to null, +page.svelte will handle defaults
    }

    return {
        page: null
    };
};
