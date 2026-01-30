import type { SiteConfig } from '../types';

export const ziroConfig: SiteConfig = {
    name: 'ZIRO CMS',
    logo: '/favicon.svg',
    theme: {
        primary: '#06b6d4', // Cyan 500
        font: 'Inter'
    },
    nav: [
        { label: 'Features', href: '#features' },
        { label: 'Pricing', href: '#pricing' },
        { label: 'Docs', href: '#docs' }
    ],
    footer: {
        main: [],
        legal: []
    },
    social: []
};
