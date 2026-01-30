import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, parent, request }) => {
    const query = url.searchParams.get('q') || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const perPage = 20;

    const layoutData = await parent();
    const headerSubdomain = request.headers.get('X-Tenant-Subdomain');
    const subdomain = layoutData.subdomain || headerSubdomain || 'adecra';
    const apiUrl = import.meta.env.VITE_API_URL || 'https://api.ziro.click';

    try {
        // Fetch search results
        const searchResponse = await globalThis.fetch(
            `${apiUrl}/api/documents/search?q=${encodeURIComponent(query)}&page=${page}&perPage=${perPage}`,
            { headers: { 'X-Tenant-Subdomain': subdomain } }
        );
        const searchResult = searchResponse.ok ? await searchResponse.json() : { data: [], meta: {} };

        // Fetch categories for filter sidebar
        const catResponse = await globalThis.fetch(`${apiUrl}/api/documents/categories`, {
            headers: { 'X-Tenant-Subdomain': subdomain }
        });
        const catResult = catResponse.ok ? await catResponse.json() : { data: [] };

        return {
            results: searchResult.data || [],
            categories: catResult.data || [],
            totalResults: searchResult.meta?.total || 0,
            currentPage: page,
            totalPages: searchResult.meta?.totalPages || 1,
            query
        };
    } catch (error) {
        console.error('Search load error:', error);
        return {
            results: [],
            categories: [],
            totalResults: 0,
            currentPage: 1,
            totalPages: 1,
            query
        };
    }
};
