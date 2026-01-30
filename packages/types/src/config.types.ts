/**
 * Configuration Types
 * Site, Theme, Page Layout, Templates
 */

import type { ZiroNode } from './content.types';
import type { PostStatus } from './database.types';
import type { SocialPostTemplate } from './social.types';
import type { EventTemplate, ProductTemplate } from './commerce.types';

// ============================================================
// Page Layout Types
// ============================================================

export interface PageLayout {
    id: string;
    slug: string;
    title: string;
    layout: LayoutType;
    headerVariant: HeaderVariant;
    footerVariant: FooterVariant;
    content: ZiroNode[];
    seo: PageSEO;
    status: PostStatus;
    createdAt: string;
    updatedAt: string;
}

export type LayoutType = 'default' | 'landing' | 'minimal' | 'fullwidth' | 'sidebar';
export type HeaderVariant = 'main' | 'minimal' | 'transparent' | 'centered' | 'none';
export type FooterVariant = 'main' | 'minimal' | 'newsletter' | 'none';

export interface PageSEO {
    title?: string;
    description?: string;
    keywords?: string[];
    ogImage?: string;
    noIndex?: boolean;
    canonicalUrl?: string;
}

// ============================================================
// Page Template Types
// ============================================================

export interface PageTemplate {
    id: string;
    name: string;
    description: string;
    thumbnail: string;
    category: 'home' | 'about' | 'contact' | 'services' | 'events' | 'products' | 'blog' | 'landing';
    headerVariant: HeaderVariant;
    footerVariant: FooterVariant;
    blocks: ZiroNode[];
}

// ============================================================
// Business Vertical Types
// ============================================================

export interface BusinessVertical {
    id: string;
    name: string;
    icon: string;
    description: string;
    pageTemplates: string[];
    samplePosts: SocialPostTemplate[];
    sampleEvents?: EventTemplate[];
    sampleProducts?: ProductTemplate[];
    tone: 'professional' | 'casual' | 'friendly' | 'luxury' | 'energetic';
    colorPalette: string[];
    keywords: string[];
    openCrawlCategory: string;
}

// ============================================================
// Site Configuration
// ============================================================

export interface SiteConfig {
    name: string;
    description: string;
    url: string;
    locale: string;
    timezone: string;
    dateFormat: string;
    timeFormat: string;
    theme: ThemeConfig;
    seo: SeoConfig;
    social: SocialConfig;
}

export interface ThemeConfig {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    headingFont?: string;
    borderRadius: string;
    spacing?: string;
    darkMode?: boolean;
}

export interface SeoConfig {
    titleTemplate: string;
    defaultDescription: string;
    ogImage?: string | null;
    twitterHandle?: string | null;
    robotsTxt?: string | null;
    keywords?: string | null;
    geoEnabled?: boolean;
}

export interface SocialConfig {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
    tiktok?: string;
}

// ============================================================
// Generation Types
// ============================================================

export interface GenerationQueue {
    id: string;
    userId: string;
    status: 'pending' | 'processing' | 'completed' | 'paused' | 'failed';
    tasks: GenerationTask[];
    creditsUsed: number;
    creditsLimit: number;
    pausedUntil?: string;
    createdAt: string;
    updatedAt: string;
}

export interface GenerationTask {
    id: string;
    type: 'page' | 'post' | 'image' | 'video' | 'copy';
    status: 'pending' | 'processing' | 'completed' | 'failed';
    priority: number;
    input: Record<string, unknown>;
    result?: unknown;
    error?: string;
    creditCost: number;
    createdAt: string;
    completedAt?: string;
}
