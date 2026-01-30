// Templates subdomain layout
// This handles templates.ziro.click or templates.localhost

import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ url }) => {
    const host = url.host;

    // Check if we're on templates subdomain
    const isTemplates =
        host.startsWith('templates.') ||
        host.includes('templates.ziro') ||
        url.pathname.startsWith('/templates'); // Fallback for local dev

    return {
        isTemplates,
        host,
    };
};
