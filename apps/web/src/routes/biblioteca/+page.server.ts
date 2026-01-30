import type { PageServerLoad } from './$types';
import type { BibliotecaDocument, BibliotecaCategory } from '$lib/types/biblioteca';

// Transform API document to component-expected format
function transformDoc(doc: any): BibliotecaDocument {
    return {
        id: doc.id,
        title: doc.title,
        slug: doc.slug,
        pdfUrl: '', // Will be populated from doc detail page
        categories: doc.categories?.map((c: any) => typeof c === 'string' ? c : c.name) || [],
        publishedAt: doc.publishedAt,
        excerpt: doc.excerpt
    };
}

// Transform API category to component-expected format  
function transformCat(cat: any): BibliotecaCategory {
    return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        count: cat.count || 0,
        parentId: cat.parentId
    };
}

// Disable Client-Side Rendering to prevent hydration errors and ensure content visibility
export const csr = false;

export const load: PageServerLoad = async ({ parent, request, setHeaders, url }) => {
    const host = url.host;
    // Disable cache to force fresh content and resolve "v=fixed" user complaint
    setHeaders({
        'Cache-Control': 'no-store, max-age=0'
    });

    // Get subdomain from layout data or request header
    const layoutData = await parent();
    const headerSubdomain = request.headers.get('X-Tenant-Subdomain');
    const subdomain = layoutData.subdomain || headerSubdomain || 'adecra';
    const apiUrl = import.meta.env.VITE_API_URL || 'https://api.ziro.click';

    console.log(`[Biblioteca] Loading for subdomain: ${subdomain}, Host: ${host}`);

    try {
        const headers: Record<string, string> = {
            'X-Tenant-Subdomain': subdomain,
            'User-Agent': 'ZIRO-SSR/1.0 (Mozilla/5.0 compatible)'
        };

        // Fetch categories
        const catResponse = await globalThis.fetch(`${apiUrl}/api/documents/categories`, { headers });
        const catResult = catResponse.ok ? await catResponse.json() : { data: [] };

        // Fetch recent documents
        const docsResponse = await globalThis.fetch(`${apiUrl}/api/documents?perPage=10&order=desc`, { headers });

        if (!docsResponse.ok) {
            const errorText = await docsResponse.text();
            let errorMessage = `API returned ${docsResponse.status}`;

            try {
                const errorJson = JSON.parse(errorText);
                if (errorJson?.error?.message) {
                    errorMessage = errorJson.error.message;
                }
            } catch (e) {
                // If not JSON, it's likely HTML (WAF) or plain text
                console.error(`[Biblioteca] API returned non-JSON error:`, errorText);
                // Expose raw text for debugging 403s
                errorMessage = `API Error (${docsResponse.status}): ${errorText.substring(0, 100)}`;
            }

            console.error(`[Biblioteca] API Error: ${docsResponse.status}`, errorMessage);
            throw new Error(errorMessage);
        }

        const docsResult = await docsResponse.json();

        // Fetch popular (quick access)
        const popularResponse = await globalThis.fetch(`${apiUrl}/api/documents?perPage=4&order=desc&sort=view_count`, { headers });
        const popularResult = popularResponse.ok ? await popularResponse.json() : { data: [] };

        // Transform data to expected format
        const allCategories = (catResult.data || []).map(transformCat);
        const topCategories = allCategories.slice(0, 8);
        const recentDocs = (docsResult.data || []).map(transformDoc);
        const popularDocs = (popularResult.data || []).map(transformDoc);

        return {
            categories: topCategories,
            allCategories,
            recentDocs,
            popularDocs
        };
    } catch (error) {
        console.error('Biblioteca load error:', error);
        return {
            categories: [],
            allCategories: [],
            recentDocs: [],
            popularDocs: [],
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
};
