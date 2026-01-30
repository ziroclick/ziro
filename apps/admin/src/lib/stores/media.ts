/**
 * Media Store
 * Manages media library state with upload support
 */

import { writable, derived, get } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';
import type { Media, PaginatedResponse } from '@ziro/types';

interface MediaState {
  items: Media[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  isUploading: boolean;
  uploadProgress: number;
  error: string | null;
  filters: MediaFilters;
  selectedFolder: string | null;
}

export interface MediaFilters {
  type?: 'image' | 'video' | 'audio' | 'document' | 'all';
  search?: string;
}

interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  count: number;
}

const initialState: MediaState = {
  items: [],
  total: 0,
  page: 1,
  limit: 50,
  isLoading: false,
  isUploading: false,
  uploadProgress: 0,
  error: null,
  filters: {
    type: 'all',
  },
  selectedFolder: null,
};

function createMediaStore() {
  const store = writable<MediaState>(initialState);
  const { subscribe, set, update } = store;

  async function fetchMedia() {
    update(s => ({ ...s, isLoading: true, error: null }));

    try {
      const currentState = get(store);

      const params: Record<string, string | number | undefined> = {
        page: currentState.page,
        limit: currentState.limit,
        ...(currentState.filters.type && currentState.filters.type !== 'all' && { type: currentState.filters.type }),
        ...(currentState.filters.search && { search: currentState.filters.search }),
        ...(currentState.selectedFolder && { folderId: currentState.selectedFolder }),
      };

      const response = await api.get<PaginatedResponse<Media>>('/media', params);

      update(s => ({
        ...s,
        items: response.data || [],
        total: response.total || 0,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : 'Failed to fetch media';
      update(s => ({ ...s, isLoading: false, error: message }));
    }
  }

  return {
    subscribe,

    fetch: fetchMedia,

    setPage(page: number) {
      update(state => ({ ...state, page }));
      fetchMedia();
    },

    setFilters(filters: Partial<MediaFilters>) {
      update(state => ({
        ...state,
        filters: { ...state.filters, ...filters },
        page: 1,
      }));
      fetchMedia();
    },

    setFolder(folderId: string | null) {
      update(state => ({ ...state, selectedFolder: folderId, page: 1 }));
      fetchMedia();
    },

    search(query: string) {
      update(state => ({
        ...state,
        filters: { ...state.filters, search: query },
        page: 1,
      }));
      fetchMedia();
    },

    /**
     * Upload single file
     */
    async upload(file: File, folderId?: string): Promise<Media | null> {
      update(state => ({ ...state, isUploading: true, uploadProgress: 0, error: null }));

      try {
        const media = await api.upload<Media>('/media/upload', file, {
          ...(folderId && { folderId }),
        });

        update(state => ({
          ...state,
          items: [media, ...state.items],
          total: state.total + 1,
          isUploading: false,
          uploadProgress: 100,
        }));

        return media;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Upload failed';
        update(state => ({ ...state, isUploading: false, error: message }));
        return null;
      }
    },

    /**
     * Upload multiple files
     */
    async uploadMultiple(files: File[], folderId?: string): Promise<Media[]> {
      const results: Media[] = [];
      const totalFiles = files.length;

      for (let i = 0; i < files.length; i++) {
        update(state => ({
          ...state,
          isUploading: true,
          uploadProgress: Math.round((i / totalFiles) * 100),
        }));

        const media = await this.upload(files[i], folderId);
        if (media) {
          results.push(media);
        }
      }

      update(state => ({ ...state, isUploading: false, uploadProgress: 100 }));
      return results;
    },

    /**
     * Update media metadata
     */
    async update(id: string, data: Partial<Media>): Promise<Media | null> {
      try {
        const media = await api.put<Media>(`/media/${id}`, data);
        update(state => ({
          ...state,
          items: state.items.map(m => (m.id === id ? media : m)),
        }));
        return media;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Update failed';
        update(state => ({ ...state, error: message }));
        return null;
      }
    },

    /**
     * Delete media
     */
    async delete(id: string): Promise<boolean> {
      try {
        await api.delete(`/media/${id}`);
        update(state => ({
          ...state,
          items: state.items.filter(m => m.id !== id),
          total: state.total - 1,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Delete failed';
        update(state => ({ ...state, error: message }));
        return false;
      }
    },

    /**
     * Bulk delete
     */
    async bulkDelete(ids: string[]): Promise<boolean> {
      try {
        await api.post('/media/bulk-delete', { ids });
        update(state => ({
          ...state,
          items: state.items.filter(m => !ids.includes(m.id)),
          total: state.total - ids.length,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Delete failed';
        update(state => ({ ...state, error: message }));
        return false;
      }
    },

    /**
     * Move to folder
     */
    async moveToFolder(ids: string[], folderId: string | null): Promise<boolean> {
      try {
        await api.post('/media/move', { ids, folderId });
        // Refresh current view
        fetchMedia();
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Move failed';
        update(state => ({ ...state, error: message }));
        return false;
      }
    },

    /**
     * Get storage stats
     */
    async getStats(): Promise<{ used: number; total: number; byType: Record<string, number> } | null> {
      try {
        return await api.get('/media/stats');
      } catch {
        return null;
      }
    },

    reset() {
      set(initialState);
    },
  };
}

export const mediaStore = createMediaStore();

// Derived stores
export const mediaItems = derived(mediaStore, $store => $store.items);
export const mediaTotal = derived(mediaStore, $store => $store.total);
export const mediaLoading = derived(mediaStore, $store => $store.isLoading);
export const mediaUploading = derived(mediaStore, $store => $store.isUploading);
export const mediaUploadProgress = derived(mediaStore, $store => $store.uploadProgress);
