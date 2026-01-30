/**
 * Schema.org JSON-LD Generator
 * Automatic structured data for SEO enhancement
 */

import type { Post } from '@ziro/types';

// Local type definitions for types not exported from @ziro/types
interface Event {
    slug: string;
    title: string;
    description?: string;
    image?: string;
    startDate: string;
    endDate?: string;
    virtual?: boolean;
    virtualUrl?: string;
    location?: string;
    address?: string;
    price?: number;
    currency?: string;
}

interface Product {
    slug: string;
    title: string;
    description?: string;
    images?: string[];
    price: number;
    salePrice?: number;
    currency?: string;
    inStock?: boolean;
    sku?: string;
    rating?: number;
    reviewCount?: number;
}

interface Page {
    slug: string;
    title: string;
    excerpt?: string;
    createdAt: string;
    updatedAt: string;
}

// ============================================================
// Organization Schema
// ============================================================

export interface OrganizationInfo {
    name: string;
    url: string;
    logo?: string;
    description?: string;
    social?: {
        facebook?: string;
        twitter?: string;
        instagram?: string;
        linkedin?: string;
    };
}

export function generateOrganizationSchema(org: OrganizationInfo) {
    const sameAs = [];
    if (org.social?.facebook) sameAs.push(org.social.facebook);
    if (org.social?.twitter) sameAs.push(org.social.twitter);
    if (org.social?.instagram) sameAs.push(org.social.instagram);
    if (org.social?.linkedin) sameAs.push(org.social.linkedin);

    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: org.name,
        url: org.url,
        logo: org.logo || `${org.url}/logo.png`,
        description: org.description,
        ...(sameAs.length > 0 && { sameAs }),
    };
}

// ============================================================
// Article Schema (Blog Posts)
// ============================================================

export interface ArticleSchemaInput {
    post: Post;
    siteUrl: string;
    siteName: string;
    authorName?: string;
    organizationLogo?: string;
}

export function generateArticleSchema(input: ArticleSchemaInput) {
    const { post, siteUrl, siteName, authorName, organizationLogo } = input;

    const url = `${siteUrl}/blog/${post.slug}`;
    const imageUrl = post.featuredImage || `${siteUrl}/og-image.png`;

    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt || post.content.substring(0, 160),
        image: imageUrl,
        datePublished: post.publishedAt || post.createdAt,
        dateModified: post.updatedAt,
        author: {
            '@type': 'Person',
            name: authorName || 'Admin',
        },
        publisher: {
            '@type': 'Organization',
            name: siteName,
            logo: {
                '@type': 'ImageObject',
                url: organizationLogo || `${siteUrl}/logo.png`,
            },
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': url,
        },
    };
}

// ============================================================
// Event Schema
// ============================================================

export interface EventSchemaInput {
    event: Event;
    siteUrl: string;
    organizationName: string;
}

export function generateEventSchema(input: EventSchemaInput) {
    const { event, siteUrl, organizationName } = input;

    const url = `${siteUrl}/events/${event.slug}`;
    const imageUrl = event.image || `${siteUrl}/og-image.png`;

    return {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: event.title,
        description: event.description,
        image: imageUrl,
        startDate: event.startDate,
        endDate: event.endDate,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: event.virtual
            ? 'https://schema.org/OnlineEventAttendanceMode'
            : 'https://schema.org/OfflineEventAttendanceMode',
        location: event.virtual ? {
            '@type': 'VirtualLocation',
            url: event.virtualUrl || url,
        } : {
            '@type': 'Place',
            name: event.location || 'TBA',
            address: event.address || 'TBA',
        },
        organizer: {
            '@type': 'Organization',
            name: organizationName,
            url: siteUrl,
        },
        ...(event.price && {
            offers: {
                '@type': 'Offer',
                price: event.price,
                priceCurrency: event.currency || 'USD',
                availability: 'https://schema.org/InStock',
                url,
            },
        }),
    };
}

// ============================================================
// Product Schema
// ============================================================

export interface ProductSchemaInput {
    product: Product;
    siteUrl: string;
    brandName: string;
}

export function generateProductSchema(input: ProductSchemaInput) {
    const { product, siteUrl, brandName } = input;

    const url = `${siteUrl}/shop/${product.slug}`;
    const imageUrl = product.images?.[0] || `${siteUrl}/placeholder-product.png`;

    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: product.description,
        image: imageUrl,
        brand: {
            '@type': 'Brand',
            name: brandName,
        },
        offers: {
            '@type': 'Offer',
            url,
            priceCurrency: product.currency || 'USD',
            price: product.price,
            availability: product.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            ...(product.salePrice && {
                priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            }),
        },
        ...(product.sku && { sku: product.sku }),
        ...(product.rating && {
            aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: product.rating,
                ratingCount: product.reviewCount || 1,
            },
        }),
    };
}

// ============================================================
// Breadcrumb Schema
// ============================================================

export interface BreadcrumbItem {
    name: string;
    url: string;
}

export function generateBreadcrumbSchema(breadcrumbs: BreadcrumbItem[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url,
        })),
    };
}

// ============================================================
// FAQ Schema
// ============================================================

export interface FAQItem {
    question: string;
    answer: string;
}

export function generateFAQSchema(faqs: FAQItem[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(faq => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
            },
        })),
    };
}

// ============================================================
// WebPage Schema (Generic)
// ============================================================

export interface WebPageSchemaInput {
    page: Page;
    siteUrl: string;
    siteName: string;
}

export function generateWebPageSchema(input: WebPageSchemaInput) {
    const { page, siteUrl, siteName } = input;

    const url = `${siteUrl}/${page.slug}`;

    return {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: page.title,
        description: page.excerpt || '',
        url,
        publisher: {
            '@type': 'Organization',
            name: siteName,
        },
        datePublished: page.createdAt,
        dateModified: page.updatedAt,
    };
}

// ============================================================
// Helper: Generate JSON-LD Script Tag
// ============================================================

export function generateJSONLD(schema: Record<string, unknown>): string {
    return `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
}

// ============================================================
// Helper: Combine Multiple Schemas
// ============================================================

export function combineSchemas(...schemas: Record<string, unknown>[]): string {
    return schemas.map(schema => generateJSONLD(schema)).join('\n');
}
