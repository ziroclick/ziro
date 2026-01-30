/**
 * Content Block Types
 * ZiroNode system, components, blocks
 */

// ============================================================
// AST Types (ZIRO Node System)
// ============================================================

export interface ZiroNode {
    id: string;
    type: string;
    props: Record<string, unknown>;
    children?: ZiroNode[];
    meta?: ZiroNodeMeta;
}

export interface ZiroNodeMeta {
    source?: string;
    original?: unknown;
    version?: string;
}

// ============================================================
// Component Types
// ============================================================

export type ComponentCategory =
    | 'layout'
    | 'content'
    | 'media'
    | 'forms'
    | 'interactive'
    | 'commerce'
    | 'navigation';

export interface ComponentDefinition {
    type: string;
    name: string;
    description: string;
    category: ComponentCategory;
    icon: string;
    props: PropDefinition[];
    defaultProps: Record<string, unknown>;
    allowedChildren?: string[] | '*';
    render: (node: ZiroNode) => string;
}

export interface PropDefinition {
    name: string;
    type: PropType;
    label: string;
    description?: string;
    required?: boolean;
    default?: unknown;
    options?: PropOption[];
    min?: number;
    max?: number;
    step?: number;
}

export type PropType =
    | 'string'
    | 'text'
    | 'richtext'
    | 'number'
    | 'boolean'
    | 'select'
    | 'color'
    | 'image'
    | 'url'
    | 'json';

export interface PropOption {
    value: string;
    label: string;
}

// ============================================================
// Block Types
// ============================================================

export type BlockType =
    | 'ziro:section'
    | 'ziro:container'
    | 'ziro:grid'
    | 'ziro:columns'
    | 'ziro:heading'
    | 'ziro:paragraph'
    | 'ziro:image'
    | 'ziro:video'
    | 'ziro:button'
    | 'ziro:spacer'
    | 'ziro:divider'
    | 'ziro:events-list'
    | 'ziro:events-calendar'
    | 'ziro:products-grid'
    | 'ziro:services-cards'
    | 'ziro:testimonials'
    | 'ziro:team-grid'
    | 'ziro:contact-form'
    | 'ziro:newsletter-form'
    | 'ziro:social-feed'
    | 'ziro:posts-list'
    | 'ziro:hero'
    | 'ziro:cta'
    | 'ziro:faq'
    | 'ziro:pricing-table'
    | 'ziro:map';

// Block Props Interfaces
export interface SectionBlockProps {
    padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
    background?: 'transparent' | 'light' | 'dark' | 'primary' | 'gradient';
    backgroundImage?: string;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export interface HeroBlockProps {
    title: string;
    subtitle?: string;
    backgroundImage?: string;
    backgroundVideo?: string;
    overlay?: boolean;
    overlayOpacity?: number;
    ctaText?: string;
    ctaUrl?: string;
    ctaStyle?: 'primary' | 'secondary' | 'outline';
    secondaryCtaText?: string;
    secondaryCtaUrl?: string;
    alignment?: 'left' | 'center' | 'right';
    height?: 'auto' | 'screen' | 'half';
}

export interface FAQBlockProps {
    items?: Array<{ question: string; answer: string }>;
    postId?: string;
    style?: 'accordion' | 'list' | 'cards';
    showSearch?: boolean;
}

export interface ContactFormBlockProps {
    formId?: string;
    fields?: Array<'name' | 'email' | 'phone' | 'company' | 'subject' | 'message'>;
    submitText?: string;
    successMessage?: string;
    showLabels?: boolean;
    layout?: 'stacked' | 'inline' | 'grid';
}

export interface NewsletterFormBlockProps {
    title?: string;
    description?: string;
    placeholder?: string;
    submitText?: string;
    successMessage?: string;
    showName?: boolean;
    tags?: string[];
}

export interface EventsListBlockProps {
    filter?: {
        upcoming?: boolean;
        past?: boolean;
        category?: string;
        limit?: number;
    };
    layout?: 'list' | 'grid' | 'cards';
    showImage?: boolean;
    showDate?: boolean;
    showLocation?: boolean;
    emptyMessage?: string;
}

export interface ProductsGridBlockProps {
    filter?: {
        category?: string;
        onSale?: boolean;
        featured?: boolean;
        minPrice?: number;
        maxPrice?: number;
        limit?: number;
    };
    columns?: 2 | 3 | 4;
    showPrice?: boolean;
    showRating?: boolean;
    showAddToCart?: boolean;
    emptyMessage?: string;
}

export interface PricingTableBlockProps {
    plans: Array<{
        name: string;
        price: number;
        currency: string;
        period: 'month' | 'year' | 'one-time';
        description?: string;
        features: string[];
        ctaText: string;
        ctaUrl: string;
        highlighted?: boolean;
    }>;
    showToggle?: boolean;
}
