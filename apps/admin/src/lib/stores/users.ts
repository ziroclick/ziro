/**
 * Users Store
 * Manages users state with CRUD operations
 */

import { writable, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';
import type { User, PaginatedResponse } from '@ziro/types';

interface UsersState {
  items: User[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  filters: {
    role?: string;
    search?: string;
  };
}

const initialState: UsersState = {
  items: [],
  total: 0,
  page: 1,
  limit: 20,
  isLoading: false,
  error: null,
  filters: {},
};

function createUsersStore() {
  const store = writable<UsersState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchUsers() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const currentState = get(store);

      const params: Record<string, string | number | undefined> = {
        page: currentState.page,
        limit: currentState.limit,
        ...(currentState.filters.role && { role: currentState.filters.role }),
        ...(currentState.filters.search && { search: currentState.filters.search }),
      };

      const response = await api.get<PaginatedResponse<User>>('/users', params);

      update(s => ({
        ...s,
        items: response.data || [],
        total: response.total || 0,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch users';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    fetch: fetchUsers,

    setPage(page: number) {
      update(s => ({ ...s, page }));
      fetchUsers();
    },

    setFilters(filters: Partial<UsersState['filters']>) {
      update(s => ({
        ...s,
        filters: { ...s.filters, ...filters },
        page: 1,
      }));
      fetchUsers();
    },

    search(query: string) {
      update(s => ({
        ...s,
        filters: { ...s.filters, search: query },
        page: 1,
      }));
      fetchUsers();
    },

    async create(data: Partial<User>): Promise<User | null> {
      try {
        const user = await api.post<User>('/users', data);
        update(s => ({
          ...s,
          items: [user, ...s.items],
          total: s.total + 1,
        }));
        return user;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Create failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async update(id: string, data: Partial<User>): Promise<User | null> {
      try {
        const user = await api.put<User>(`/users/${id}`, data);
        update(s => ({
          ...s,
          items: s.items.map(u => (u.id === id ? user : u)),
        }));
        return user;
      } catch (err) {
        const message = err instanceof ApiClientError ? err.message : 'Update failed';
        update(s => ({ ...s, error: message }));
        return null;
      }
    },

    async delete(id: string): Promise<boolean> {
      try {
        await api.delete(`/users/${id}`);
        update(s => ({
          ...s,
          items: s.items.filter(u => u.id !== id),
          total: s.total - 1,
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

export const usersStore = createUsersStore();
