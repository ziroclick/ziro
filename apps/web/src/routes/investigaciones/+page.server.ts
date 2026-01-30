import type { PageServerLoad } from './$types';

interface PageItem {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    featuredImage: string | null;
    publishedAt: string | null;
}

export const load: PageServerLoad = async ({ parent }) => {
    const { subdomain } = await parent();
    const apiUrl = 'https://api.ziro.click';

    try {
        const response = await globalThis.fetch(`${apiUrl}/api/site/pages-list?prefix=investigaciones`, {
            headers: { 'X-Tenant-Subdomain': subdomain || 'adecra' }
        });

        if (!response.ok) {
            return { pages: [] };
        }

        const result = await response.json() as { success: boolean; data: PageItem[] };
        return { pages: result.data || [] };
    } catch (error) {
        console.error('Failed to load investigaciones:', error);
        return { pages: [] };
    }
};
