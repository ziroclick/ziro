import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, parent, request }) => {
    const { slug } = params;
    const page = parseInt(url.searchParams.get('page') || '1');
    const perPage = 20;

    const layoutData = await parent();
    const headerSubdomain = request.headers.get('X-Tenant-Subdomain');
    const subdomain = layoutData.subdomain || headerSubdomain || 'adecra';
    const apiUrl = import.meta.env.VITE_API_URL || 'https://api.ziro.click';

    try {
        // Fetch documents for this category
        const docsResponse = await globalThis.fetch(
            `${apiUrl}/api/documents?category=${slug}&page=${page}&perPage=${perPage}`,
            { headers: { 'X-Tenant-Subdomain': subdomain } }
        );
        const docsResult = docsResponse.ok ? await docsResponse.json() : { data: [], meta: {} };

        // Fetch all categories to find current and subcategories
        const catResponse = await globalThis.fetch(`${apiUrl}/api/documents/categories`, {
            headers: { 'X-Tenant-Subdomain': subdomain }
        });
        const catResult = catResponse.ok ? await catResponse.json() : { data: [] };

        // Find the current category
        const allCategories = catResult.data || [];
        let category = null;
        let subcategories: any[] = [];

        for (const cat of allCategories) {
            if (cat.slug === slug) {
                category = cat;
                subcategories = cat.children || [];
                break;
            }
            // Check children
            if (cat.children) {
                const child = cat.children.find((c: any) => c.slug === slug);
                if (child) {
                    category = child;
                    break;
                }
            }
        }

        if (!category) {
            return {
                category: { id: '0', name: 'No encontrada', slug, count: 0 },
                documents: [],
                subcategories: [],
                totalDocs: 0,
                currentPage: 1,
                totalPages: 1
            };
        }

        return {
            category,
            documents: docsResult.data || [],
            subcategories,
            totalDocs: docsResult.meta?.total || 0,
            currentPage: page,
            totalPages: docsResult.meta?.totalPages || 1
        };
    } catch (error) {
        console.error('Category load error:', error);
        return {
            category: { id: '0', name: 'Error', slug, count: 0 },
            documents: [],
            subcategories: [],
            totalDocs: 0,
            currentPage: 1,
            totalPages: 1
        };
    }
};
