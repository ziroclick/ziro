import { register, init, getLocaleFromNavigator } from 'svelte-i18n';
import { writable } from 'svelte/store';

// Register available locales for UI strings
register('en', () => import('./locales/en.json'));
register('es', () => import('./locales/es.json'));
register('fr', () => import('./locales/fr.json'));

// Initialize with user's browser language or fallback to English
init({
    fallbackLocale: 'en',
    initialLocale: getLocaleFromNavigator(),
});

// Default locales (fallback if API fails)
const defaultLocales = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
];

// Available locales store (populated from API)
export const availableLocales = writable(defaultLocales);

// Fetch enabled locales from API
export async function loadEnabledLocales(apiUrl: string = '') {
    try {
        const res = await fetch(`${apiUrl}/api/translate/enabled`);
        const data = await res.json();
        if (data.success && data.data?.length > 0) {
            availableLocales.set(data.data.map((l: any) => ({
                code: l.code,
                name: l.name,
                nativeName: l.native_name,
                flag: l.flag,
                direction: l.direction || 'ltr',
            })));
        }
    } catch (e) {
        console.warn('Failed to load locales from API, using defaults');
    }
}

