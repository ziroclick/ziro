/**
 * Dashboard Store
 * Manages dashboard statistics state
 */

import { writable, get } from 'svelte/store';
import { api } from '$lib/api/client';

interface DashboardStats {
    posts: { total: number; published: number; draft: number };
    pages: { total: number };
    media: { count: number; size: string };
    comments: { total: number; pending: number; approved: number };
    users: { total: number };
    forms: { total: number; submissions: number };
    pageviews: { today: number; week: number; month: number };
    recentActivity: Array<{
        id: string;
        title: string;
        type: string;
        status: string;
        updatedAt: string;
    }>;
}

interface QuickAction {
    id: string;
    label: string;
    href: string;
    icon: string;
    external?: boolean;
}

interface DashboardState {
    stats: DashboardStats | null;
    quickActions: QuickAction[];
    isLoading: boolean;
    error: string | null;
    lastFetched: Date | null;
}

const defaultStats: DashboardStats = {
    posts: { total: 0, published: 0, draft: 0 },
    pages: { total: 0 },
    media: { count: 0, size: '0 B' },
    comments: { total: 0, pending: 0, approved: 0 },
    users: { total: 0 },
    forms: { total: 0, submissions: 0 },
    pageviews: { today: 0, week: 0, month: 0 },
    recentActivity: [],
};

const initialState: DashboardState = {
    stats: null,
    quickActions: [],
    isLoading: false,
    error: null,
    lastFetched: null,
};

function createDashboardStore() {
    const store = writable<DashboardState>(initialState);
    const { subscribe, update } = store;

    async function fetchStats() {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            const response = await api.get<{
                success: boolean;
                data: DashboardStats;
                timestamp: string;
            }>('/dashboard/stats');

            if (response.success) {
                update(s => ({
                    ...s,
                    stats: response.data,
                    isLoading: false,
                    lastFetched: new Date(),
                }));
                return response.data;
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to fetch dashboard stats';
            update(s => ({
                ...s,
                isLoading: false,
                error: message,
                stats: defaultStats, // Use defaults on error
            }));
        }
        return null;
    }

    async function fetchQuickActions() {
        try {
            const response = await api.get<{
                success: boolean;
                data: QuickAction[];
            }>('/dashboard/quick-actions');

            if (response.success) {
                update(s => ({
                    ...s,
                    quickActions: response.data,
                }));
            }
        } catch {
            // Use default quick actions on error
            update(s => ({
                ...s,
                quickActions: [
                    { id: 'new-post', label: 'New Post', href: '/posts/new', icon: 'file-text' },
                    { id: 'new-page', label: 'New Page', href: '/pages/new', icon: 'file' },
                    { id: 'upload-media', label: 'Upload Media', href: '/media', icon: 'upload' },
                    { id: 'view-site', label: 'View Site', href: '/', icon: 'globe', external: true },
                ],
            }));
        }
    }

    async function refresh() {
        await Promise.all([fetchStats(), fetchQuickActions()]);
    }

    function reset() {
        update(() => initialState);
    }

    return {
        subscribe,
        fetchStats,
        fetchQuickActions,
        refresh,
        reset,
    };
}

export const dashboardStore = createDashboardStore();
