import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

const SUPPORTED_LOCALES = ['en', 'es', 'pt', 'fr'];
const DEFAULT_LOCALE = 'en';

export const load: LayoutServerLoad = ({ params, url }) => {
    const locale = params.locale;

    // Validate locale
    if (!SUPPORTED_LOCALES.includes(locale)) {
        // Invalid locale - redirect to default locale with same path
        const pathWithoutLocale = url.pathname.replace(/^\/[^/]+/, '');
        throw redirect(302, `/${DEFAULT_LOCALE}${pathWithoutLocale}`);
    }

    return {
        locale,
        supportedLocales: SUPPORTED_LOCALES,
    };
};
