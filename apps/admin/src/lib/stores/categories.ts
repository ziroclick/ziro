/**
 * Categories Store
 * Manages categories state with CRUD operations
 */

import { writable, derived, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null;
  count?: number;
}

interface CategoriesState {
  items: Category[];
  isLoading: boolean;
  error: string | null;
}

const initialState: CategoriesState = {
  items: [],
  isLoading: false,
  error: null,
};

function createCategoriesStore() {
  const store = writable<CategoriesState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchCategories() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const response = await api.get<{ data: Category[] }>('/categories');
      update(s => ({
        ...s,
        items: response.data || [],
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch categories';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    fetch: fetchCategories,

    async create(data: Partial<Category>): Promise<Category | null> {
      try {
        const category = await api.post<Category>('/categories', data);
        update(s => ({
          ...s,
          items: [...s.items, category],
        }));
        return category;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Create failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async update(id: string, data: Partial<Category>): Promise<Category | null> {
      try {
        const category = await api.put<Category>(`/categories/${id}`, data);
        update(s => ({
          ...s,
          items: s.items.map(c => (c.id === id ? category : c)),
        }));
        return category;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Update failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async delete(id: string): Promise<boolean> {
      try {
        await api.delete(`/categories/${id}`);
        update(s => ({
          ...s,
          items: s.items.filter(c => c.id !== id),
        }));
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Delete failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    getChildren(parentId: string | null) {
      const state = get(store);
      return state.items.filter(c => c.parentId === parentId);
    },

    reset() {
      set(initialState);
    },
  };
}

export const categoriesStore = createCategoriesStore();

// Derived stores
export const rootCategories = derived(
  categoriesStore,
  $store => $store.items.filter(c => !c.parentId)
);
