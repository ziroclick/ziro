/**
 * Unified i18n configuration for ZIRO Admin
 * Using svelte-i18n for consistency with Web app
 */

import { register, init, getLocaleFromNavigator } from 'svelte-i18n';

// Register locales
register('en', () => import('./en.json'));
register('es', () => import('./es.json'));

// Initialize with fallback
init({
    fallbackLocale: 'en',
    initialLocale: getLocaleFromNavigator(),
});

// Supported locales
export const locales = [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
];

export const defaultLocale = 'en';
