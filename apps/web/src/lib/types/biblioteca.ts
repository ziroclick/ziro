export interface BibliotecaDocument {
    id: string;
    title: string;
    slug: string;
    pdfUrl: string;
    categories: string[];
    publishedAt: string;
    excerpt?: string;
    viewCount?: number;
}

export interface BibliotecaCategory {
    id: string;
    name: string;
    slug: string;
    count: number;
    icon?: string;
    color?: string;
    parentId?: string;
}

export const CATEGORY_ICONS: Record<string, { icon: string; color: string }> = {
    'convenios-colectivos': { icon: '📋', color: 'blue' },
    'leyes-y-resoluciones': { icon: '⚖️', color: 'purple' },
    'impositivo-tributario': { icon: '💰', color: 'green' },
    'pami': { icon: '👴', color: 'orange' },
    'sector-salud': { icon: '🏥', color: 'cyan' },
    'material-radioactivo': { icon: '☢️', color: 'yellow' },
    'investigaciones-economicas': { icon: '📊', color: 'indigo' },
    'legislacion-laboral': { icon: '👔', color: 'slate' },
    'otros': { icon: '📁', color: 'gray' },
};
