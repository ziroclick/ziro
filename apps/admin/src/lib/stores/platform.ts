/**
 * Platform Store
 * State management for platform admin functionality
 */

import { writable } from 'svelte/store';

interface Organization {
    id: string;
    name: string;
    slug: string;
    plan: 'free' | 'starter' | 'pro' | 'business' | 'agency';
    status: 'active' | 'inactive';
    subscriptionStatus: string | null;
    settings: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    // Aggregated fields
    member_count?: number;
    site_count?: number;
    post_count?: number;
    // Detailed fields (on fetch one)
    members?: Array<{
        user_id: string;
        user_name: string;
        email: string;
        role: string;
        avatar?: string;
    }>;
    sites?: Array<{
        id: string;
        domain: string;
    }>;
}

interface PlatformStats {
    totalOrganizations: number;
    activeOrganizations: number;
    inactiveOrganizations: number;
    totalUsers: number;
    organizationsByPlan: Record<string, number>;
}

interface PlatformState {
    organizations: Organization[];
    selectedOrganization: Organization | null;
    stats: Partial<PlatformStats>;
    loading: boolean;
    error: string | null;
}

const initialState: PlatformState = {
    organizations: [],
    selectedOrganization: null,
    stats: {},
    loading: false,
    error: null,
};

function createPlatformStore() {
    const { subscribe, set, update } = writable<PlatformState>(initialState);

    return {
        subscribe,

        async fetchOrganizations() {
            update(state => ({ ...state, loading: true, error: null }));

            try {
                const response = await fetch('/api/platform/organizations', {
                    credentials: 'include',
                });

                if (!response.ok) throw new Error('Failed to fetch organizations');

                const result = await response.json();

                update(state => ({
                    ...state,
                    organizations: result.data || [],
                    loading: false,
                }));
            } catch (error: any) {
                update(state => ({
                    ...state,
                    loading: false,
                    error: error.message || 'Failed to fetch organizations',
                }));
                throw error;
            }
        },

        async fetchOrganization(id: string) {
            update(state => ({ ...state, loading: true, error: null }));

            try {
                const response = await fetch(`/api/platform/organizations/${id}`, {
                    credentials: 'include',
                });

                if (!response.ok) throw new Error('Failed to fetch organization');

                const result = await response.json();

                update(state => ({
                    ...state,
                    selectedOrganization: result,
                    loading: false,
                }));

                return result;
            } catch (error: any) {
                update(state => ({
                    ...state,
                    loading: false,
                    error: error.message || 'Failed to fetch organization',
                }));
                throw error;
            }
        },

        async fetchStats() {
            try {
                const response = await fetch('/api/platform/stats', {
                    credentials: 'include',
                });

                if (!response.ok) throw new Error('Failed to fetch stats');

                const result = await response.json();

                update(state => ({
                    ...state,
                    stats: result || {},
                }));
            } catch (error: any) {
                console.error('Failed to fetch platform stats:', error);
            }
        },

        async updateOrganization(id: string, updates: Partial<Organization>) {
            update(state => ({ ...state, loading: true, error: null }));

            try {
                const response = await fetch(`/api/platform/organizations/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify(updates),
                });

                if (!response.ok) throw new Error('Failed to update organization');

                const result = await response.json();

                update(state => ({
                    ...state,
                    organizations: state.organizations.map(org =>
                        org.id === id ? result : org
                    ),
                    selectedOrganization: state.selectedOrganization?.id === id ? result : state.selectedOrganization,
                    loading: false,
                }));

                return result;
            } catch (error: any) {
                update(state => ({
                    ...state,
                    loading: false,
                    error: error.message || 'Failed to update organization',
                }));
                throw error;
            }
        },

        async deleteOrganization(id: string) {
            update(state => ({ ...state, loading: true, error: null }));

            try {
                const response = await fetch(`/api/platform/organizations/${id}`, {
                    method: 'DELETE',
                    credentials: 'include',
                });

                if (!response.ok) throw new Error('Failed to delete organization');

                update(state => ({
                    ...state,
                    organizations: state.organizations.filter(org => org.id !== id),
                    selectedOrganization: state.selectedOrganization?.id === id ? null : state.selectedOrganization,
                    loading: false,
                }));
            } catch (error: any) {
                update(state => ({
                    ...state,
                    loading: false,
                    error: error.message || 'Failed to delete organization',
                }));
                throw error;
            }
        },

        clearError() {
            update(state => ({ ...state, error: null }));
        },

        reset() {
            set(initialState);
        },
    };
}

export const platformStore = createPlatformStore();
