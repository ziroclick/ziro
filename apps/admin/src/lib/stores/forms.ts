/**
 * Forms Store
 * Manages forms state with CRUD operations
 */

import { writable, get } from 'svelte/store';
import { api } from '$lib/api/client';
import { toastStore } from './toast';

export interface FormField {
    name: string;
    type: 'text' | 'email' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'number' | 'date';
    label?: string;
    placeholder?: string;
    required?: boolean;
    options?: string[];
}

export interface Form {
    id: string;
    name: string;
    description?: string;
    fields: FormField[];
    settings: Record<string, unknown>;
    status: 'draft' | 'active';
    submissions_count: number;
    organization_id: string;
    created_at: string;
    updated_at: string;
}

export interface FormSubmission {
    id: string;
    form_id: string;
    data: Record<string, unknown>;
    ip_address?: string;
    user_agent?: string;
    referrer?: string;
    status: string;
    created_at: string;
}

interface FormsState {
    items: Form[];
    total: number;
    page: number;
    limit: number;
    isLoading: boolean;
    error: string | null;
    currentForm: Form | null;
    submissions: FormSubmission[];
    submissionsTotal: number;
}

const initialState: FormsState = {
    items: [],
    total: 0,
    page: 1,
    limit: 20,
    isLoading: false,
    error: null,
    currentForm: null,
    submissions: [],
    submissionsTotal: 0,
};

function createFormsStore() {
    const store = writable<FormsState>(initialState);
    const { subscribe, update } = store;

    async function fetchForms() {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            const currentState = get(store);
            const response = await api.get<{
                success: boolean;
                data: Form[];
                meta: { total: number; page: number; perPage: number }
            }>('/forms', {
                page: currentState.page,
                limit: currentState.limit,
            });

            if (response.success) {
                update(s => ({
                    ...s,
                    items: response.data,
                    total: response.meta?.total || 0,
                    isLoading: false,
                }));
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to fetch forms';
            update(s => ({ ...s, isLoading: false, error: message }));
        }
    }

    async function fetchForm(id: string) {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            const response = await api.get<{ success: boolean; data: Form }>(`/forms/${id}`);

            if (response.success) {
                update(s => ({
                    ...s,
                    currentForm: response.data,
                    isLoading: false,
                }));
                return response.data;
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to fetch form';
            update(s => ({ ...s, isLoading: false, error: message }));
        }
        return null;
    }

    async function createForm(data: Partial<Form>) {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            const response = await api.post<{ success: boolean; data: Form }>('/forms', data);

            if (response.success) {
                update(s => ({
                    ...s,
                    items: [response.data, ...s.items],
                    total: s.total + 1,
                    isLoading: false,
                }));
                toastStore.success('Form created', `"${response.data.name}" has been created successfully.`);
                return response.data;
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to create form';
            update(s => ({ ...s, isLoading: false, error: message }));
            toastStore.error('Failed to create form', message);
        }
        return null;
    }

    async function updateForm(id: string, data: Partial<Form>) {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            const response = await api.put<{ success: boolean; data: Form }>(`/forms/${id}`, data);

            if (response.success) {
                update(s => ({
                    ...s,
                    items: s.items.map(f => f.id === id ? response.data : f),
                    currentForm: s.currentForm?.id === id ? response.data : s.currentForm,
                    isLoading: false,
                }));
                toastStore.success('Form updated', `"${response.data.name}" has been updated.`);
                return response.data;
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to update form';
            update(s => ({ ...s, isLoading: false, error: message }));
            toastStore.error('Failed to update form', message);
        }
        return null;
    }

    async function deleteForm(id: string) {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            await api.delete(`/forms/${id}`);
            update(s => ({
                ...s,
                items: s.items.filter(f => f.id !== id),
                total: s.total - 1,
                isLoading: false,
            }));
            toastStore.success('Form deleted', 'The form has been deleted successfully.');
            return true;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to delete form';
            update(s => ({ ...s, isLoading: false, error: message }));
            toastStore.error('Failed to delete form', message);
            return false;
        }
    }

    async function fetchSubmissions(formId: string) {
        update(s => ({ ...s, isLoading: true, error: null }));

        try {
            const response = await api.get<{
                success: boolean;
                data: FormSubmission[];
                meta: { total: number }
            }>(`/forms/${formId}/submissions`);

            if (response.success) {
                update(s => ({
                    ...s,
                    submissions: response.data,
                    submissionsTotal: response.meta?.total || 0,
                    isLoading: false,
                }));
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to fetch submissions';
            update(s => ({ ...s, isLoading: false, error: message }));
        }
    }

    async function deleteSubmission(formId: string, submissionId: string) {
        try {
            await api.delete(`/forms/${formId}/submissions/${submissionId}`);
            update(s => ({
                ...s,
                submissions: s.submissions.filter(sub => sub.id !== submissionId),
                submissionsTotal: s.submissionsTotal - 1,
            }));
            return true;
        } catch {
            return false;
        }
    }

    function setPage(page: number) {
        update(s => ({ ...s, page }));
        fetchForms();
    }

    function reset() {
        update(() => initialState);
    }

    return {
        subscribe,
        fetchForms,
        fetchForm,
        getFormById: fetchForm, // alias for backwards compatibility
        createForm,
        updateForm,
        deleteForm,
        fetchSubmissions,
        deleteSubmission,
        setPage,
        reset,
    };
}

export const formsStore = createFormsStore();
