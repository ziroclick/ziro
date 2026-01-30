/**
 * Widget System Types
 * Definitions for the Ziro CMS Widget Library
 */

export type WidgetCategory = 'layout' | 'content' | 'media' | 'interactive' | 'commerce' | 'form';

export interface WidgetDefinition {
    type: string;        // e.g., 'ziro:hero', 'ziro:features'
    name: string;        // Display name
    description?: string;
    category: WidgetCategory;
    icon?: string;       // Icon name (Lucide)
    defaultProps: Record<string, any>;
    schema: WidgetPropSchema;
}

export interface WidgetPropSchema {
    type: 'object';
    properties: Record<string, WidgetPropField>;
    required?: string[];
}

export interface WidgetPropField {
    type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'color' | 'image' | 'icon' | 'select' | 'richtext';
    title?: string;
    description?: string;
    default?: any;
    options?: { label: string; value: any }[]; // For select inputs
    items?: WidgetPropField; // For arrays
    properties?: Record<string, WidgetPropField>; // For objects
}

// Widget Content Interfaces

export interface HeroWidgetProps {
    title: string;
    subtitle?: string;
    style: 'simple' | 'gradient' | 'image' | 'video';
    image?: string;
    video?: string;
    cta?: {
        text: string;
        href: string;
        variant: 'primary' | 'secondary' | 'outline';
    };
    alignment?: 'left' | 'center' | 'right';
    slides?: {
        image?: string;
        title?: string;
        subtitle?: string;
        ctaText?: string;
        ctaHref?: string;
    }[];
}

export interface FeatureItem {
    icon?: string;
    title: string;
    desc?: string;
    link?: string;
}

export interface FeaturesWidgetProps {
    title?: string;
    subtitle?: string;
    items: FeatureItem[];
    columns?: 2 | 3 | 4;
    style?: 'cards' | 'icons' | 'minimal';
}

export interface GalleryWidgetProps {
    images: { src: string; alt?: string; caption?: string }[];
    layout: 'grid' | 'masonry' | 'carousel';
    columns?: number;
    gap?: 'sm' | 'md' | 'lg';
}

export interface CTAWidgetProps {
    title: string;
    description?: string;
    buttonText: string;
    buttonHref: string;
    background?: 'light' | 'dark' | 'brand' | 'image';
    backgroundImage?: string;
}

export interface TestimonialItem {
    quote: string;
    author: string;
    role?: string;
    avatar?: string;
    rating?: number;
}

export interface TestimonialsWidgetProps {
    items: TestimonialItem[];
    style: 'cards' | 'minimal' | 'slider';
}

export interface ContactWidgetProps {
    title: string;
    subtitle?: string;
    showMap: boolean;
    address?: string;
    email?: string;
    phone?: string;
    formId?: string; // Links to internal form system
}

export interface CountdownWidgetProps {
    title: string;
    targetDate: string; // ISO string
    backgroundImage?: string;
    backgroundColor?: string;
}

export interface SplitContentWidgetProps {
    image: string;
    title: string;
    text: string;
    contentWidth?: 'half' | 'wide'; // 50/50 or 33/66
    imagePosition?: 'left' | 'right';
    stats?: {
        value: string;
        label: string;
    }[];
    buttons?: {
        text: string;
        href: string;
        variant: 'primary' | 'secondary' | 'outline';
    }[];
}
