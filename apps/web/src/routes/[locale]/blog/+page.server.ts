import type { PageServerLoad } from './$types';
import { PUBLIC_API_URL } from '$env/static/public';

interface Post {
    id: string;
    title: string;
    excerpt: string;
    slug: string;
    createdAt: string;
    featuredImage?: string;
    terms?: Array<{ taxonomy: string; name: string; slug: string }>;
}

interface PostsResponse {
    success: boolean;
    data: Post[];
    meta?: {
        total: number;
        page: number;
        perPage: number;
    };
}

export const load: PageServerLoad = async ({ fetch }) => {
    const API_BASE = PUBLIC_API_URL || 'http://localhost:8787';

    try {
        const response = await fetch(`${API_BASE}/api/posts?status=published&type=post`);
        const data: PostsResponse = await response.json();

        if (data.success) {
            const posts = data.data.map((p) => ({
                id: p.id,
                title: p.title,
                excerpt: p.excerpt || '',
                slug: p.slug,
                createdAt: p.createdAt,
                featuredImage: p.featuredImage,
                author: { name: 'Admin' },
                categories: p.terms?.filter((t) => t.taxonomy === 'category') || [],
                readTime: '5 min',
            }));

            return {
                posts,
                meta: data.meta || { total: posts.length, page: 1, perPage: 20 },
            };
        }

        return { posts: [], meta: { total: 0, page: 1, perPage: 20 } };
    } catch (error) {
        console.error('Error loading posts:', error);
        return { posts: [], meta: { total: 0, page: 1, perPage: 20 }, error: 'Failed to load posts' };
    }
};
