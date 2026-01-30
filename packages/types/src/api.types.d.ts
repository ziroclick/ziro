/**
 * API Types
 * Response types, pagination, authentication
 */
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: ApiMeta;
}
export interface ApiError {
    code: string;
    message: string;
    details?: unknown;
}
export interface ApiMeta {
    total?: number;
    page?: number;
    perPage?: number;
    totalPages?: number;
}
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}
export interface PaginationParams {
    page?: number;
    perPage?: number;
    orderBy?: string;
    order?: 'asc' | 'desc';
}
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export interface JWTPayload {
    sub: string;
    email: string;
    role: string;
    iat: number;
    exp: number;
}
export interface ImportJob {
    id: string;
    siteId: string;
    source: ImportSource;
    status: ImportStatus;
    fileKey: string | null;
    progress: number;
    stats: ImportStats;
    issues: ImportIssue[];
    createdAt: string;
    completedAt: string | null;
}
export type ImportSource = 'wordpress' | 'wix' | 'squarespace' | 'json';
export type ImportStatus = 'pending' | 'processing' | 'completed' | 'failed';
export interface ImportStats {
    posts: {
        total: number;
        imported: number;
        failed: number;
    };
    media: {
        total: number;
        imported: number;
        failed: number;
    };
    terms: {
        total: number;
        imported: number;
        failed: number;
    };
}
export interface ImportIssue {
    severity: 'info' | 'warning' | 'error' | 'critical';
    type: string;
    message: string;
    context?: Record<string, unknown>;
}
//# sourceMappingURL=api.types.d.ts.map