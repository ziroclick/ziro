/**
 * Database Core Types
 * User, Post, Media, Terms, Comments, Sessions
 */

export interface User {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    name: string | null;
    avatar: string | null;
    createdAt: string;
    updatedAt: string;
}

export type UserRole = 'platform_admin' | 'admin' | 'editor' | 'author' | 'viewer';

export interface Post {
    id: string;
    type: PostType;
    slug: string;
    title: string;
    content: string;
    excerpt: string | null;
    status: PostStatus;
    authorId: string;
    organizationId: string;
    featuredImage: string | null;
    template: string | null;
    parentId: string | null;
    menuOrder: number;
    createdAt: string;
    updatedAt: string;
    publishedAt: string | null;
    scheduledAt?: string | null;
    locale?: string;
    originalPostId?: string | null;
}

export type PostType = 'post' | 'page' | 'product' | 'event' | string;
export type PostStatus = 'draft' | 'published' | 'scheduled' | 'trash';

export interface PostMeta {
    id: string;
    postId: string;
    key: string;
    value: string;
}

export interface Media {
    id: string;
    filename: string;
    mimeType: string;
    size: number;
    r2Key: string;
    alt: string | null;
    caption: string | null;
    width: number | null;
    height: number | null;
    authorId: string;
    organizationId: string;
    visibility: 'public' | 'private';
    url?: string;
    title?: string;
    createdAt: string;
    type?: 'image' | 'video' | 'document' | 'audio';
    name?: string;
    date?: string;
}

export interface Term {
    id: string;
    taxonomy: TaxonomyType;
    name: string;
    slug: string;
    description: string | null;
    parentId: string | null;
    count: number;
}

export type TaxonomyType = 'category' | 'tag' | 'product_cat' | string;

export interface TermRelationship {
    postId: string;
    termId: string;
    order: number;
}

export interface Option {
    key: string;
    value: string;
    autoload: boolean;
}

export interface Session {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: string;
    createdAt: string;
    userAgent: string | null;
    ip: string | null;
}

export interface Comment {
    id: string;
    postId: string;
    parentId: string | null;
    authorId: string | null;
    authorName: string | null;
    authorEmail: string | null;
    authorUrl: string | null;
    content: string;
    status: CommentStatus;
    createdAt: string;
    updatedAt: string;
}

export type CommentStatus = 'pending' | 'approved' | 'spam' | 'trash';

export interface Locale {
    id: string;
    code: string;
    name: string;
    nativeName: string;
    flag: string;
    direction: 'ltr' | 'rtl';
    isDefault: boolean;
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Revision {
    id: string;
    postId: string;
    organizationId: string;
    content: string;
    version: number;
    changeSummary: string | null;
    authorId: string;
    createdAt: string;
}

export interface Translation {
    id: string;
    postId: string;
    localeId: string;
    translatedPostId: string;
    createdAt: string;
    localeCode?: string;
    localeName?: string;
    localeFlag?: string;
}
