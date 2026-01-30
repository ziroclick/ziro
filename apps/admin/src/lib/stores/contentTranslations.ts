/**
 * Content Translation Store
 * Manages backend translation APIs (separate from UI i18n)
 */

import { writable } from 'svelte/store';
import { api } from '$lib/api/client';

export interface ContentTranslation {
    locale: string;
    field_name: string;
    translated_value: string;
    status: 'draft' | 'published';
    quality_score?: number;
}

interface TranslationState {
    loading: boolean;
    error: string | null;
}

function createContentTranslationStore() {
    const { subscribe, set, update } = writable<TranslationState>({
        loading: false,
        error: null,
    });

    return {
        subscribe,

        /**
         * Get translations for content
         */
        async getTranslations(contentType: string, contentId: string) {
            update(s => ({ ...s, loading: true, error: null }));
            try {
                const translations = await api.get<ContentTranslation[]>(
                    `/translations/${contentType}/${contentId}`
                );
                update(s => ({ ...s, loading: false }));
                return translations;
            } catch (error: any) {
                update(s => ({ ...s, loading: false, error: error.message }));
                return [];
            }
        },

        /**
         * Save translation for specific field
         */
        async saveTranslation(
            contentType: string,
            contentId: string,
            locale: string,
            fieldName: string,
            value: string
        ) {
            try {
                await api.post('/translations', {
                    content_type: contentType,
                    content_id: contentId,
                    locale,
                    field_name: fieldName,
                    translated_value: value,
                });
                return true;
            } catch (error: any) {
                update(s => ({ ...s, error: error.message }));
                return false;
            }
        },

        /**
         * Trigger AI translation
         */
        async aiTranslate(
            contentType: string,
            contentId: string,
            targetLocale: string
        ) {
            try {
                await api.post('/translations/ai', {
                    content_type: contentType,
                    content_id: contentId,
                    target_locale: targetLocale,
                });
                return true;
            } catch (error: any) {
                update(s => ({ ...s, error: error.message }));
                return false;
            }
        },
    };
}

export const contentTranslations = createContentTranslationStore();
