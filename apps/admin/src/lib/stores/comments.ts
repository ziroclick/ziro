/**
 * Comments Store
 * Manages comments state with moderation support
 */

import { writable, derived, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';

interface Comment {
  id: string;
  postId: string;
  authorName: string;
  authorEmail: string;
  content: string;
  status: 'pending' | 'approved' | 'spam' | 'trash';
  parentId?: string | null;
  createdAt: string;
  post?: { title: string };
}

interface CommentsState {
  items: Comment[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    search?: string;
    postId?: string;
  };
}

const initialState: CommentsState = {
  items: [],
  total: 0,
  page: 1,
  limit: 20,
  isLoading: false,
  error: null,
  filters: {},
};

function createCommentsStore() {
  const store = writable<CommentsState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchComments() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const currentState = get(store);

      const params: Record<string, string | number | undefined> = {
        page: currentState.page,
        limit: currentState.limit,
        ...(currentState.filters.status && currentState.filters.status !== 'all' && { status: currentState.filters.status }),
        ...(currentState.filters.search && { search: currentState.filters.search }),
        ...(currentState.filters.postId && { postId: currentState.filters.postId }),
      };

      const response = await api.get<{ data: Comment[]; total: number }>('/comments', params);

      update(s => ({
        ...s,
        items: response.data || [],
        total: response.total || 0,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch comments';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    fetch: fetchComments,

    setPage(page: number) {
      update(s => ({ ...s, page }));
      fetchComments();
    },

    setFilters(filters: Partial<CommentsState['filters']>) {
      update(s => ({
        ...s,
        filters: { ...s.filters, ...filters },
        page: 1,
      }));
      fetchComments();
    },

    search(query: string) {
      update(s => ({
        ...s,
        filters: { ...s.filters, search: query },
        page: 1,
      }));
      fetchComments();
    },

    async approve(id: string): Promise<boolean> {
      try {
        await api.put(`/comments/${id}`, { status: 'approved' });
        update(s => ({
          ...s,
          items: s.items.map(c => (c.id === id ? { ...c, status: 'approved' as const } : c)),
        }));
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Approve failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    async markSpam(id: string): Promise<boolean> {
      try {
        await api.put(`/comments/${id}`, { status: 'spam' });
        update(s => ({
          ...s,
          items: s.items.map(c => (c.id === id ? { ...c, status: 'spam' as const } : c)),
        }));
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Mark spam failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    async delete(id: string): Promise<boolean> {
      try {
        await api.delete(`/comments/${id}`);
        update(s => ({
          ...s,
          items: s.items.filter(c => c.id !== id),
          total: s.total - 1,
        }));
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Delete failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    async bulkApprove(ids: string[]): Promise<boolean> {
      try {
        await api.post('/comments/bulk', { action: 'approve', ids });
        update(s => ({
          ...s,
          items: s.items.map(c => (ids.includes(c.id) ? { ...c, status: 'approved' as const } : c)),
        }));
        return true;
      } catch (err) {
        return false;
      }
    },

    async bulkDelete(ids: string[]): Promise<boolean> {
      try {
        await api.post('/comments/bulk', { action: 'delete', ids });
        update(s => ({
          ...s,
          items: s.items.filter(c => !ids.includes(c.id)),
          total: s.total - ids.length,
        }));
        return true;
      } catch (err) {
        return false;
      }
    },

    reset() {
      set(initialState);
    },

    async getThread(id: string) {
      try {
        const response = await api.get<{
          success: boolean;
          data: {
            parent: Comment | null;
            comment: Comment;
            replies: Comment[]
          }
        }>(`/comments/${id}/thread`);
        return response.data;
      } catch (err) {
        return null;
      }
    },

    async reply(id: string, content: string): Promise<Comment | null> {
      try {
        const response = await api.post<{ success: boolean; data: Comment }>(`/comments/${id}/reply`, { content });
        return response.data;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Reply failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },
  };
}

export const commentsStore = createCommentsStore();

// Derived stores for counts
export const commentCounts = derived(commentsStore, $store => ({
  all: $store.total,
  pending: $store.items.filter(c => c.status === 'pending').length,
  approved: $store.items.filter(c => c.status === 'approved').length,
  spam: $store.items.filter(c => c.status === 'spam').length,
}));
