import type { PageServerLoad } from './$types';
import { PUBLIC_API_URL } from '$env/static/public';

interface Post {
    id: string;
    title: string;
    content: string;
    slug: string;
    featuredImage?: string;
}

interface PostsResponse {
    success: boolean;
    data: Post[];
}

export const load: PageServerLoad = async ({ fetch, params }) => {
    const API_BASE = PUBLIC_API_URL || 'http://localhost:8787';
    const { slug } = params;

    try {
        const response = await fetch(`${API_BASE}/api/posts?slug=${slug}&type=page`);
        const data: PostsResponse = await response.json();

        if (data.success && data.data.length > 0) {
            return {
                post: data.data[0]
            };
        }

        return { post: null };
    } catch (error) {
        console.error('Error loading service page:', error);
        return { post: null, error: 'Failed to load page' };
    }
};
