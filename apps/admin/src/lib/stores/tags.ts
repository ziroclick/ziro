/**
 * Tags Store
 * Manages tags state with CRUD operations
 */

import { writable, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';

interface Tag {
  id: string;
  name: string;
  slug: string;
  description?: string;
  count?: number;
}

interface TagsState {
  items: Tag[];
  isLoading: boolean;
  error: string | null;
}

const initialState: TagsState = {
  items: [],
  isLoading: false,
  error: null,
};

function createTagsStore() {
  const store = writable<TagsState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchTags() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const response = await api.get<{ data: Tag[] }>('/tags');
      update(s => ({
        ...s,
        items: response.data || [],
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch tags';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    fetch: fetchTags,

    async create(data: Partial<Tag>): Promise<Tag | null> {
      try {
        const tag = await api.post<Tag>('/tags', data);
        update(s => ({
          ...s,
          items: [...s.items, tag],
        }));
        return tag;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Create failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async update(id: string, data: Partial<Tag>): Promise<Tag | null> {
      try {
        const tag = await api.put<Tag>(`/tags/${id}`, data);
        update(s => ({
          ...s,
          items: s.items.map(t => (t.id === id ? tag : t)),
        }));
        return tag;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Update failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async delete(id: string): Promise<boolean> {
      try {
        await api.delete(`/tags/${id}`);
        update(s => ({
          ...s,
          items: s.items.filter(t => t.id !== id),
        }));
        return true;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Delete failed';
        update(s => ({ ...s, error: message }));
        return false;
      }
    },

    reset() {
      set(initialState);
    },
  };
}

export const tagsStore = createTagsStore();
