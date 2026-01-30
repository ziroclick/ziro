/**
 * Public API Client
 * For fetching public content (posts, pages, etc.)
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status: string;
  type: string;
  featuredImage?: string;
  authorId: string;
  author?: { name: string; avatar?: string };
  createdAt: string;
  publishedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  count: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

class PublicApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  async getPosts(params?: { page?: number; limit?: number; category?: string }): Promise<PaginatedResponse<Post>> {
    const searchParams = new URLSearchParams();
    searchParams.set('status', 'published');
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.category) searchParams.set('category', params.category);
    
    return this.request<PaginatedResponse<Post>>(`/posts?${searchParams}`);
  }

  async getPost(slug: string): Promise<Post> {
    return this.request<Post>(`/posts/slug/${slug}`);
  }

  async getCategories(): Promise<Category[]> {
    const response = await this.request<{ data: Category[] }>('/categories');
    return response.data || [];
  }

  async getCategory(slug: string): Promise<Category> {
    return this.request<Category>(`/categories/slug/${slug}`);
  }

  async searchPosts(query: string): Promise<Post[]> {
    const response = await this.request<PaginatedResponse<Post>>(`/posts?search=${encodeURIComponent(query)}&status=published`);
    return response.data || [];
  }
}

export const api = new PublicApiClient(API_BASE);
