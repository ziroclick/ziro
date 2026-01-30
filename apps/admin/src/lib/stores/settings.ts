/**
 * Settings Store
 * Manages site configuration
 */

import { writable, derived } from 'svelte/store';
import { api, ApiClientError } from '$lib/api/client';

export interface SiteSettings {
  // General
  siteName: string;
  tagline: string;
  siteUrl: string;
  adminEmail: string;

  // Branding
  logo: string | null;
  favicon: string | null;

  // Localization
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;

  // Reading
  postsPerPage: number;
  showOnFront: 'posts' | 'page';
  frontPageId: string | null;
  blogPageId: string | null;

  // Comments
  commentsEnabled: boolean;
  commentModeration: boolean;
  commentNotification: boolean;

  // SEO
  seoTitleTemplate: string;
  seoDefaultDescription: string;
  seoTitleSeparator: string;
  robotsTxt: string;

  // Social
  socialTwitter: string;
  socialFacebook: string;
  socialInstagram: string;
  socialLinkedIn: string;

  // Modules
  moduleCatalog: boolean;
  moduleProperties: boolean;
  moduleEvents: boolean;
  moduleBlog: boolean;

  // Performance
  cacheEnabled: boolean;
  lazyLoadImages: boolean;
  minifyAssets: boolean;
}

interface SettingsState {
  data: SiteSettings | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

const defaultSettings: SiteSettings = {
  siteName: 'My ZIRO Site',
  tagline: '',
  siteUrl: '',
  adminEmail: '',
  logo: null,
  favicon: null,
  language: 'en',
  timezone: 'UTC',
  dateFormat: 'MMMM d, yyyy',
  timeFormat: 'h:mm a',
  postsPerPage: 10,
  showOnFront: 'posts',
  frontPageId: null,
  blogPageId: null,
  commentsEnabled: true,
  commentModeration: true,
  commentNotification: true,
  seoTitleTemplate: '%title% | %sitename%',
  seoDefaultDescription: '',
  seoTitleSeparator: '|',
  robotsTxt: '',
  socialTwitter: '',
  socialFacebook: '',
  socialInstagram: '',
  socialLinkedIn: '',
  moduleCatalog: true,
  moduleProperties: true,
  moduleEvents: true,
  moduleBlog: true,
  cacheEnabled: true,
  lazyLoadImages: true,
  minifyAssets: true,
};

const initialState: SettingsState = {
  data: null,
  isLoading: false,
  isSaving: false,
  error: null,
};

function createSettingsStore() {
  const { subscribe, set, update } = writable<SettingsState>(initialState);

  return {
    subscribe,

    /**
     * Fetch all settings
     */
    async fetch() {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        const data = await api.get<SiteSettings>('/options');
        update(state => ({
          ...state,
          data: { ...defaultSettings, ...data },
          isLoading: false,
        }));
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Failed to fetch settings';
        update(state => ({
          ...state,
          data: defaultSettings,
          isLoading: false,
          error: message,
        }));
      }
    },

    /**
     * Save settings
     */
    async save(updates: Partial<SiteSettings>): Promise<boolean> {
      update(state => ({ ...state, isSaving: true, error: null }));

      try {
        const data = await api.put<SiteSettings>('/options', updates);
        update(state => ({
          ...state,
          data: { ...state.data, ...updates, ...data } as SiteSettings,
          isSaving: false,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError ? error.message : 'Failed to save settings';
        update(state => ({ ...state, isSaving: false, error: message }));
        return false;
      }
    },

    /**
     * Update single setting locally (before save)
     */
    updateLocal(key: keyof SiteSettings, value: unknown) {
      update(state => ({
        ...state,
        data: state.data ? { ...state.data, [key]: value } : null,
      }));
    },

    /**
     * Reset to defaults
     */
    reset() {
      set(initialState);
    },
  };
}

export const settingsStore = createSettingsStore();

// Derived stores
export const settings = derived(settingsStore, $store => $store.data);
export const settingsLoading = derived(settingsStore, $store => $store.isLoading);
