import type { PageServerLoad } from './$types';
import { PUBLIC_API_URL } from '$env/static/public';
import { error } from '@sveltejs/kit';

interface Post {
    id: string;
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    featuredImage?: string;
    createdAt: string;
    publishedAt?: string;
    terms?: Array<{ taxonomy: string; name: string; slug: string }>;
}

interface PostResponse {
    success: boolean;
    data: Post;
}

export const load: PageServerLoad = async ({ params, fetch }) => {
    const API_BASE = PUBLIC_API_URL || 'http://localhost:8787';
    const { slug } = params;

    try {
        const response = await fetch(`${API_BASE}/api/posts/slug/${slug}?type=post`);
        const data: PostResponse = await response.json();

        if (data.success && data.data) {
            const post = data.data;

            return {
                post: {
                    id: post.id,
                    title: post.title,
                    slug: post.slug,
                    content: post.content || '',
                    excerpt: post.excerpt || '',
                    featuredImage: post.featuredImage,
                    createdAt: post.createdAt,
                    readTime: '5 min',
                    author: { name: 'Admin' },
                    categories: post.terms?.filter((t) => t.taxonomy === 'category').map(t => ({ name: t.name, slug: t.slug })) || [],
                    tags: post.terms?.filter((t) => t.taxonomy === 'tag').map(t => t.name) || [],
                },
                // SEO meta for server-side rendering
                meta: {
                    title: post.title,
                    description: post.excerpt || '',
                    image: post.featuredImage,
                }
            };
        }

        throw error(404, 'Post not found');
    } catch (err) {
        console.error('Error loading post:', err);
        throw error(404, 'Post not found');
    }
};
