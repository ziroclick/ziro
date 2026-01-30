import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, parent, request, setHeaders }) => {
    // Cache for 1 year (31536000 seconds)
    setHeaders({
        'Cache-Control': 'public, max-age=31536000'
    });

    const { slug } = params;

    const layoutData = await parent();
    const headerSubdomain = request.headers.get('X-Tenant-Subdomain');
    const subdomain = layoutData.subdomain || headerSubdomain || 'adecra';
    const apiUrl = import.meta.env.VITE_API_URL || 'https://api.ziro.click';

    try {
        // Fetch single document
        const response = await globalThis.fetch(`${apiUrl}/api/documents/${slug}`, {
            headers: { 'X-Tenant-Subdomain': subdomain }
        });

        if (!response.ok) {
            return {
                document: {
                    id: '0',
                    title: 'Documento no encontrado',
                    slug,
                    content: '',
                    categories: [],
                    publishedAt: new Date().toISOString()
                },
                relatedDocs: []
            };
        }

        const result = await response.json();
        const document = result.data;

        // Fetch related docs (same category if available)
        let relatedDocs: any[] = [];
        if (document.categories && document.categories.length > 0) {
            const catSlug = document.categories[0].slug;
            const relatedResponse = await globalThis.fetch(
                `${apiUrl}/api/documents?category=${catSlug}&perPage=5`,
                { headers: { 'X-Tenant-Subdomain': subdomain } }
            );
            if (relatedResponse.ok) {
                const relatedResult = await relatedResponse.json();
                relatedDocs = (relatedResult.data || []).filter((d: any) => d.slug !== slug);
            }
        }

        return {
            document,
            relatedDocs
        };
    } catch (error) {
        console.error('Document load error:', error);
        return {
            document: {
                id: '0',
                title: 'Error cargando documento',
                slug,
                content: '',
                categories: [],
                publishedAt: new Date().toISOString()
            },
            relatedDocs: []
        };
    }
};
