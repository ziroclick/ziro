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
        const response = await globalThis.fetch(`${apiUrl}/api/site/pages-list?prefix=congresos`, {
            headers: { 'X-Tenant-Subdomain': subdomain || 'adecra' }
        });

        if (!response.ok) {
            return { pages: [], error: null };
        }

        const result = await response.json() as { success: boolean; data: PageItem[] };

        // Sort by year extracted from slug (most recent first)
        const sorted = (result.data || []).sort((a, b) => {
            const yearA = parseInt(a.slug.split('/').pop() || '0');
            const yearB = parseInt(b.slug.split('/').pop() || '0');
            return yearB - yearA;
        });

        return { pages: sorted };
    } catch (error) {
        console.error('Failed to load congresos:', error);
        return { pages: [] };
    }
};
