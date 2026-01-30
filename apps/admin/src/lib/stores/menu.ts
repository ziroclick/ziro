import { writable, derived, get } from 'svelte/store';
import { page } from '$app/stores';
import { user } from './auth';
import { settings } from './settings';
import { api } from '$lib/api/client';
import * as Icons from 'lucide-svelte';
import type { ComponentType } from 'svelte';

export interface MenuItem {
    label: string;
    icon?: string;
    href: string;
    module?: string; // e.g., 'moduleBlog'
    role?: string; // e.g., 'admin'
    children?: MenuItem[];
}

export interface NavItem {
    label: string;
    icon: ComponentType;
    href: string;
    children?: { label: string; href: string }[];
    active?: boolean;
}

function createMenuStore() {
    const { subscribe, set, update } = writable<MenuItem[]>([]);

    return {
        subscribe,
        load: async () => {
            try {
                const res = await api.get<{
                    success: boolean;
                    data: { items: MenuItem[] };
                }>('/menus/location/admin_sidebar');

                if (res.success && res.data) {
                    set(res.data.items || []);
                }
            } catch (err) {
                console.error('Failed to load admin menu:', err);
                // Fallback or keep empty
            }
        }
    };
}

export const adminMenuRaw = createMenuStore();

// Derived store to process visibility and icons
export const adminSidebar = derived(
    [adminMenuRaw, user, settings, page],
    ([$menu, $user, $settings, $page]) => {

        const filterItem = (item: MenuItem): boolean => {
            // 1. Module Check
            if (item.module && $settings) {
                // @ts-ignore - dynamic settings access
                if (!$settings[item.module]) return false;
            }

            // 2. Role Check
            if (item.role) {
                const userRole = $user?.role as string | undefined;
                if (userRole !== item.role && userRole !== 'platform_admin' && item.role !== 'admin') {
                    // Basic role check - refine if needed
                    if (item.role === 'platform_admin' && userRole !== 'platform_admin') return false;
                }
                // If role is 'admin', platform_admin can see it too usually, but let's stick to strict for now
                if (item.role === 'admin' && !['admin', 'platform_admin'].includes(userRole || '')) return false;
            }

            return true;
        };

        const mapItem = (item: MenuItem): NavItem => {
            // @ts-ignore
            const IconComponent = Icons[item.icon || 'Circle'] || Icons.Circle;

            return {
                label: item.label,
                icon: IconComponent,
                href: item.href,
                children: item.children ? item.children.filter(filterItem).map(c => ({
                    label: c.label,
                    href: c.href
                })) : undefined
            };
        };

        return $menu.filter(filterItem).map(mapItem);
    }
);
