/**
 * Auth Store
 * Manages authentication state and user session
 */

import { writable, derived, get } from 'svelte/store';
import { browser } from '$app/environment';
import { api, ApiClientError } from '$lib/api/client';
import type { User } from '@ziro/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

function createAuthStore() {
  const { subscribe, set, update } = writable<AuthState>(initialState);

  return {
    subscribe,

    /**
     * Initialize auth state from stored tokens
     */
    async init() {
      if (!browser) return;

      const token = localStorage.getItem('accessToken');
      if (!token) {
        update(state => ({ ...state, isLoading: false }));
        return;
      }

      // Restore tenant ID from localStorage if available immediately
      const storedTenantId = localStorage.getItem('tenantId');
      if (storedTenantId) {
        api.setTenant(storedTenantId);
      }

      try {
        const user = await api.get<User & { organizationId?: string }>('/auth/me');
        if (user.organizationId) {
          api.setTenant(user.organizationId);
        }
        update(state => ({
          ...state,
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        }));
      } catch (error) {
        api.clearTokens();
        update(state => ({
          ...state,
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        }));
      }
    },

    /**
     * Login with email and password
     */
    async login(email: string, password: string): Promise<boolean> {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        const response = await api.post<{
          success: boolean;
          data: {
            user: User & { organizationId?: string };
            accessToken: string;
            refreshToken: string;
            organizationId?: string;
          };
        }>('/auth/login', { email, password });

        const { accessToken, refreshToken, user, organizationId } = response.data;
        api.setTokens(accessToken, refreshToken);

        // Prefer top-level org ID, fallback to user.organizationId
        const orgId = organizationId || user.organizationId;
        if (orgId) {
          api.setTenant(orgId);
        }

        update(state => ({
          ...state,
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        }));

        return true;
      } catch (error) {
        const message = error instanceof ApiClientError
          ? error.message
          : 'Login failed';

        update(state => ({
          ...state,
          isLoading: false,
          error: message,
        }));

        return false;
      }
    },

    /**
     * Manually set session (e.g. after signup)
     */
    setSession(user: User & { organizationId?: string }, accessToken: string, refreshToken: string) {
      api.setTokens(accessToken, refreshToken);
      if (user.organizationId) {
        api.setTenant(user.organizationId);
      }
      update(state => ({
        ...state,
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }));
    },

    /**
     * Logout and clear session
     */
    async logout() {
      try {
        await api.post('/auth/logout');
      } catch {
        // Ignore logout errors
      }

      api.clearTokens();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    },

    /**
     * Update current user data
     */
    async updateProfile(data: Partial<User>): Promise<boolean> {
      update(state => ({ ...state, isLoading: true, error: null }));

      try {
        const user = await api.put<User>('/auth/me', data);
        update(state => ({
          ...state,
          user,
          isLoading: false,
        }));
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError
          ? error.message
          : 'Update failed';

        update(state => ({
          ...state,
          isLoading: false,
          error: message,
        }));

        return false;
      }
    },

    /**
     * Change password
     */
    async changePassword(currentPassword: string, newPassword: string): Promise<boolean> {
      try {
        await api.post('/auth/change-password', { currentPassword, newPassword });
        return true;
      } catch (error) {
        const message = error instanceof ApiClientError
          ? error.message
          : 'Password change failed';

        update(state => ({ ...state, error: message }));
        return false;
      }
    },

    /**
     * Clear error
     */
    clearError() {
      update(state => ({ ...state, error: null }));
    },
  };
}

export const authStore = createAuthStore();

// Derived stores for convenience
export const user = derived(authStore, $auth => $auth.user);
export const isAuthenticated = derived(authStore, $auth => $auth.isAuthenticated);
export const isAuthLoading = derived(authStore, $auth => $auth.isLoading);
