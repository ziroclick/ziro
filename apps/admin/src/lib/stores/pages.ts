/**
 * Pages Store
 * Manages pages state with CRUD operations
 */

import { writable, derived, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';
import type { Post, PaginatedResponse } from '@ziro/types';

// Pages are posts with type='page'
type Page = Post;

interface PagesState {
  items: Page[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    search?: string;
    parentId?: string;
  };
}

const initialState: PagesState = {
  items: [],
  total: 0,
  page: 1,
  limit: 20,
  isLoading: false,
  error: null,
  filters: {},
};

function createPagesStore() {
  const store = writable<PagesState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchPages() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const currentState = get(store);

      const params: Record<string, string | number | undefined> = {
        page: currentState.page,
        perPage: currentState.limit,
        flat: 'true',
        ...(currentState.filters.status && currentState.filters.status !== 'all' && { status: currentState.filters.status }),
        ...(currentState.filters.search && { search: currentState.filters.search }),
        ...(currentState.filters.parentId && { parentId: currentState.filters.parentId }),
      };

      const response = await api.get<{ success: boolean; data: Page[]; meta: { total: number } }>('/pages', params);

      update(s => ({
        ...s,
        items: response.data || [],
        total: response.meta?.total || 0,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch pages';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    fetch: fetchPages,

    setPage(page: number) {
      update(s => ({ ...s, page }));
      fetchPages();
    },

    setFilters(filters: Partial<PagesState['filters']>) {
      update(s => ({
        ...s,
        filters: { ...s.filters, ...filters },
        page: 1,
      }));
      fetchPages();
    },

    search(query: string) {
      update(s => ({
        ...s,
        filters: { ...s.filters, search: query },
        page: 1,
      }));
      fetchPages();
    },

    async create(data: Partial<Page>): Promise<Page | null> {
      try {
        const response = await api.post<{ success: boolean; data: Page }>('/pages', data);
        const page = response.data;
        if (page) {
          update(s => ({
            ...s,
            items: [page, ...s.items],
            total: s.total + 1,
          }));
        }
        return page || null;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Create failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async update(id: string, data: Partial<Page>): Promise<Page | null> {
      try {
        const response = await api.put<{ success: boolean; data: { id: string; updated: boolean } }>(`/pages/${id}`, data);
        // Optimistically update local state with the provided data
        if (response.data?.updated) {
          update(s => ({
            ...s,
            items: s.items.map(p => (p.id === id ? { ...p, ...data } as Page : p)),
          }));
          // Return the updated page from local state
          const currentState = get(store);
          return currentState.items.find(p => p.id === id) || null;
        }
        return null;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Update failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async delete(id: string): Promise<boolean> {
      try {
        await api.delete(`/pages/${id}`);
        update(s => ({
          ...s,
          items: s.items.filter(p => p.id !== id),
          total: s.total - 1,
        }));
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Delete failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    async reorder(updates: { id: string; menuOrder: number; parentId: string | null }[]): Promise<boolean> {
      try {
        await api.put('/pages/reorder', { pages: updates });
        // Optimistically update local state
        update(s => {
          const newItems = [...s.items];
          updates.forEach(u => {
            const item = newItems.find(p => p.id === u.id);
            if (item) {
              item.menuOrder = u.menuOrder;
              item.parentId = u.parentId;
            }
          });
          return { ...s, items: newItems };
        });
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Reorder failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    reset() {
      set(initialState);
    },
  };
}

export const pagesStore = createPagesStore();

// Derived stores
export const pages = derived(pagesStore, $store => $store.items);
export const pagesTotal = derived(pagesStore, $store => $store.total);
export const pagesLoading = derived(pagesStore, $store => $store.isLoading);
