/**
 * Toast Store
 * Manages toast notifications
 */

import { writable, derived } from 'svelte/store';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  dismissible?: boolean;
}

interface ToastState {
  items: Toast[];
}

const initialState: ToastState = {
  items: [],
};

function createToastStore() {
  const { subscribe, update } = writable<ToastState>(initialState);

  function generateId(): string {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  return {
    subscribe,

    /**
     * Add a toast notification
     */
    add(toast: Omit<Toast, 'id'>): string {
      const id = generateId();
      const duration = toast.duration ?? 5000;
      const dismissible = toast.dismissible ?? true;

      update(state => ({
        items: [...state.items, { ...toast, id, duration, dismissible }],
      }));

      // Auto-remove after duration
      if (duration > 0) {
        setTimeout(() => {
          this.remove(id);
        }, duration);
      }

      return id;
    },

    /**
     * Remove a toast by ID
     */
    remove(id: string) {
      update(state => ({
        items: state.items.filter(t => t.id !== id),
      }));
    },

    /**
     * Clear all toasts
     */
    clear() {
      update(() => ({ items: [] }));
    },

    // Convenience methods
    success(title: string, message?: string) {
      return this.add({ type: 'success', title, message });
    },

    error(title: string, message?: string) {
      return this.add({ type: 'error', title, message, duration: 10000 });
    },

    warning(title: string, message?: string) {
      return this.add({ type: 'warning', title, message });
    },

    info(title: string, message?: string) {
      return this.add({ type: 'info', title, message });
    },
  };
}

export const toastStore = createToastStore();

// Derived stores
export const toasts = derived(toastStore, $store => $store.items);

// Convenience exports
export const addToast = toastStore.add.bind(toastStore);
export const removeToast = toastStore.remove.bind(toastStore);
