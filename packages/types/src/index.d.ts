/**
 * ZIRO CMS - Core Types
 *
 * Re-exports all types from domain-specific files.
 * Import from '@ziro/types' for all type needs.
 */
export * from './database.types';
export * from './commerce.types';
export * from './api.types';
export * from './social.types';
export * from './content.types';
export * from './config.types';
export interface Env {
    DB: D1Database;
    R2: R2Bucket;
    KV: KVNamespace;
    AI: Ai;
    VECTORIZE?: VectorizeIndex;
    JWT_SECRET: string;
    STRIPE_SECRET_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    BREVO_API_KEY?: string;
    BREVO_SENDER_EMAIL?: string;
    OPENAI_API_KEY?: string;
    ADMIN_URL?: string;
    API_URL?: string;
    PUBLIC_URL?: string;
    ENVIRONMENT?: string;
}
export interface D1Database {
    prepare(query: string): D1PreparedStatement;
    batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
    exec(query: string): Promise<D1ExecResult>;
}
export interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = unknown>(colName?: string): Promise<T | null>;
    run<T = unknown>(): Promise<D1Result<T>>;
    all<T = unknown>(): Promise<D1Result<T>>;
    raw<T = unknown>(): Promise<T[]>;
}
export interface D1Result<T = unknown> {
    results?: T[];
    success: boolean;
    error?: string;
    meta: {
        duration: number;
        changes: number;
        last_row_id: number;
        served_by: string;
    };
}
export interface D1ExecResult {
    count: number;
    duration: number;
}
export interface R2Bucket {
    put(key: string, value: ReadableStream | ArrayBuffer | string, options?: R2PutOptions): Promise<R2Object>;
    get(key: string, options?: R2GetOptions): Promise<R2ObjectBody | null>;
    delete(keys: string | string[]): Promise<void>;
    list(options?: R2ListOptions): Promise<R2Objects>;
    head(key: string): Promise<R2Object | null>;
}
export interface R2Object {
    key: string;
    version: string;
    size: number;
    etag: string;
    httpEtag: string;
    httpMetadata?: R2HTTPMetadata;
    customMetadata?: Record<string, string>;
    uploaded: Date;
}
export interface R2ObjectBody extends R2Object {
    body: ReadableStream;
    bodyUsed: boolean;
    arrayBuffer(): Promise<ArrayBuffer>;
    text(): Promise<string>;
    json<T>(): Promise<T>;
    blob(): Promise<Blob>;
}
export interface R2PutOptions {
    httpMetadata?: R2HTTPMetadata;
    customMetadata?: Record<string, string>;
    md5?: ArrayBuffer | string;
}
export interface R2GetOptions {
    range?: {
        offset?: number;
        length?: number;
    };
    onlyIf?: R2Conditional;
}
export interface R2ListOptions {
    prefix?: string;
    delimiter?: string;
    cursor?: string;
    limit?: number;
    include?: ('httpMetadata' | 'customMetadata')[];
}
export interface R2Objects {
    objects: R2Object[];
    truncated: boolean;
    cursor?: string;
    delimitedPrefixes: string[];
}
export interface R2HTTPMetadata {
    contentType?: string;
    contentLanguage?: string;
    contentDisposition?: string;
    contentEncoding?: string;
    cacheControl?: string;
    cacheExpiry?: Date;
}
export interface R2Conditional {
    etagMatches?: string;
    etagDoesNotMatch?: string;
    uploadedBefore?: Date;
    uploadedAfter?: Date;
}
export interface KVNamespace {
    get(key: string, options?: {
        type?: 'text';
    }): Promise<string | null>;
    get(key: string, options: {
        type: 'json';
    }): Promise<unknown>;
    get(key: string, options: {
        type: 'arrayBuffer';
    }): Promise<ArrayBuffer | null>;
    get(key: string, options: {
        type: 'stream';
    }): Promise<ReadableStream | null>;
    put(key: string, value: string | ArrayBuffer | ReadableStream, options?: KVPutOptions): Promise<void>;
    delete(key: string): Promise<void>;
    list(options?: KVListOptions): Promise<KVListResult>;
}
export interface KVPutOptions {
    expiration?: number;
    expirationTtl?: number;
    metadata?: Record<string, unknown>;
}
export interface KVListOptions {
    prefix?: string;
    limit?: number;
    cursor?: string;
}
export interface KVListResult {
    keys: {
        name: string;
        expiration?: number;
        metadata?: unknown;
    }[];
    list_complete: boolean;
    cursor?: string;
}
export interface VectorizeIndex {
    query(vector: number[], options?: VectorizeQueryOptions): Promise<VectorizeMatches>;
    insert(vectors: VectorizeVector[]): Promise<VectorizeVectorMutation>;
    upsert(vectors: VectorizeVector[]): Promise<VectorizeVectorMutation>;
    deleteByIds(ids: string[]): Promise<VectorizeVectorMutation>;
    getByIds(ids: string[]): Promise<VectorizeVector[]>;
}
export interface VectorizeQueryOptions {
    topK?: number;
    returnValues?: boolean;
    returnMetadata?: boolean;
    namespace?: string;
    filter?: Record<string, unknown>;
}
export interface VectorizeMatches {
    matches: VectorizeMatch[];
    count: number;
}
export interface VectorizeMatch {
    id: string;
    score: number;
    values?: number[];
    metadata?: Record<string, unknown>;
}
export interface VectorizeVector {
    id: string;
    values: number[];
    metadata?: Record<string, unknown>;
    namespace?: string;
}
export interface VectorizeVectorMutation {
    mutationId: string;
    count: number;
}
export interface Ai {
    run(model: string, inputs: unknown): Promise<unknown>;
}
//# sourceMappingURL=index.d.ts.map