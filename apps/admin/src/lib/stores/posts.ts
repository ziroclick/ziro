/**
 * Posts Store
 * Manages posts state with CRUD operations
 */

import { writable, derived, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';
import type { Post, PostStatus, PaginatedResponse } from '@ziro/types';

interface PostsState {
  items: Post[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  filters: PostFilters;
}

export interface PostFilters {
  status?: PostStatus | 'all';
  type?: string;
  authorId?: string;
  categoryId?: string;
  search?: string;
}

const initialState: PostsState = {
  items: [],
  total: 0,
  page: 1,
  limit: 20,
  isLoading: false,
  error: null,
  filters: {
    status: 'all',
  },
};

function createPostsStore() {
  const store = writable<PostsState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchPosts() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const currentState = get(store);

      const params: Record<string, string | number | undefined> = {
        page: currentState.page,
        limit: currentState.limit,
        ...(currentState.filters.status && currentState.filters.status !== 'all' && { status: currentState.filters.status }),
        ...(currentState.filters.type && { type: currentState.filters.type }),
        ...(currentState.filters.authorId && { authorId: currentState.filters.authorId }),
        ...(currentState.filters.categoryId && { categoryId: currentState.filters.categoryId }),
        ...(currentState.filters.search && { search: currentState.filters.search }),
      };

      const response = await api.get<{ success: boolean; data: Post[]; meta: { total: number } }>('/posts', params);

      update(s => ({
        ...s,
        items: response.data || [],
        total: response.meta?.total || 0,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch posts';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    /**
     * Fetch posts with current filters
     */
    fetch: fetchPosts,

    /**
     * Set page and fetch
     */
    setPage(page: number) {
      update(state => ({ ...state, page }));
      fetchPosts();
    },

    /**
     * Update filters and fetch
     */
    setFilters(filters: Partial<PostFilters>) {
      update(state => ({
        ...state,
        filters: { ...state.filters, ...filters },
        page: 1, // Reset to first page on filter change
      }));
      fetchPosts();
    },

    /**
     * Search posts
     */
    search(query: string) {
      update(state => ({
        ...state,
        filters: { ...state.filters, search: query },
        page: 1,
      }));
      fetchPosts();
    },

    /**
     * Get single post
     */
    async getById(id: string): Promise<Post | null> {
      try {
        const response = await api.get<{ success: boolean; data: any }>(`/posts/${id}`);
        return (response && response.data) as Post;
      } catch {
        return null;
      }
    },

    /**
     * Create new post
     */
    async create(data: Partial<Post>): Promise<Post | null> {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        const post = await api.post<Post>('/posts', data);
        update(state => ({
          ...state,
          items: [post, ...state.items],
          total: state.total + 1,
          isLoading: false,
        }));
        return post;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Failed to create post';
        update(state => ({ ...state, isLoading: false, error: message }));
        return null;
      }
    },

    /**
     * Update post (Optimistic)
     */
    async update(id: string, data: Partial<Post>): Promise<Post | null> {
      // Snapshot previous state for rollback
      const previousItems = get(store).items;

      // Optimistically update local state
      update(state => ({
        ...state,
        items: state.items.map(p => (p.id === id ? { ...p, ...data } as Post : p)),
        // we do NOT set isLoading: true here to avoid flickering global loaders
        error: null
      }));

      try {
        const post = await api.put<Post>(`/posts/${id}`, data);

        // Confirm update with real server data
        update(state => ({
          ...state,
          items: state.items.map(p => (p.id === id ? post : p)),
        }));
        return post;
      } catch (error) {
        // Revert on failure
        const message = error instanceof ApiClientError ? error.message : 'Failed to update post';
        update(state => ({
          ...state,
          items: previousItems,
          error: message
        }));
        return null;
      }
    },

    /**
     * Delete post
     */
    async delete(id: string): Promise<boolean> {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        await api.delete(`/posts/${id}`);
        update(state => ({
          ...state,
          items: state.items.filter(p => p.id !== id),
          total: state.total - 1,
          isLoading: false,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Failed to delete post';
        update(state => ({ ...state, isLoading: false, error: message }));
        return false;
      }
    },

    /**
     * Bulk delete posts
     */
    async bulkDelete(ids: string[]): Promise<boolean> {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        await api.post('/posts/bulk-delete', { ids });
        update(state => ({
          ...state,
          items: state.items.filter(p => !ids.includes(p.id)),
          total: state.total - ids.length,
          isLoading: false,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Failed to delete posts';
        update(state => ({ ...state, isLoading: false, error: message }));
        return false;
      }
    },

    /**
     * Bulk update status
     */
    async bulkUpdateStatus(ids: string[], status: PostStatus): Promise<boolean> {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        await api.post('/posts/bulk-status', { ids, status });
        update(state => ({
          ...state,
          items: state.items.map(p => (ids.includes(p.id) ? { ...p, status } : p)),
          isLoading: false,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Failed to update posts';
        update(state => ({ ...state, isLoading: false, error: message }));
        return false;
      }
    },

    /**
     * Reset store
     */
    reset() {
      set(initialState);
    },
  };
}

export const postsStore = createPostsStore();

// Derived stores
export const posts = derived(postsStore, $store => $store.items);
export const postsTotal = derived(postsStore, $store => $store.total);
export const postsLoading = derived(postsStore, $store => $store.isLoading);
export const postsError = derived(postsStore, $store => $store.error);
