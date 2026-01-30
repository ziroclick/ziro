/**
 * ZIRO API - Base Service Class
 * KISS: All services inherit common context and methods
 */

/**
 * Service context passed to all services
 */
export interface ServiceContext {
    db: D1Database;
    userId: string;
    tenantId: string | null;
}

/**
 * Base class for all services
 * Provides common functionality and enforces tenant isolation
 */
export abstract class BaseService {
    protected db: D1Database;
    protected userId: string;
    protected tenantId: string | null;

    constructor(ctx: ServiceContext) {
        this.db = ctx.db;
        this.userId = ctx.userId;
        this.tenantId = ctx.tenantId;
    }

    /**
     * Generate a unique ID with prefix
     */
    protected generateId(prefix: string): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `${prefix}_${timestamp}${random}`;
    }

    /**
     * Get current ISO timestamp
     */
    protected now(): string {
        return new Date().toISOString();
    }

    /**
     * Add tenant filter to WHERE clause if tenant is set
     * CRITICAL: This ensures multi-tenant isolation
     */
    protected withTenant(baseWhere: string = ''): string {
        if (!this.tenantId) return baseWhere;
        const tenantClause = `organization_id = '${this.tenantId}'`;
        return baseWhere ? `${baseWhere} AND ${tenantClause}` : tenantClause;
    }

    /**
     * Execute a query with tenant isolation
     */
    protected async queryWithTenant<T>(
        table: string,
        where: string = '',
        orderBy: string = '',
        limit?: number
    ): Promise<T[]> {
        const whereClause = this.withTenant(where);
        let sql = `SELECT * FROM ${table}`;
        if (whereClause) sql += ` WHERE ${whereClause}`;
        if (orderBy) sql += ` ORDER BY ${orderBy}`;
        if (limit) sql += ` LIMIT ${limit}`;

        const result = await this.db.prepare(sql).all<T>();
        return result.results || [];
    }
}

/**
 * Public service context (no auth required)
 */
export interface PublicServiceContext {
    db: D1Database;
    tenantId?: string | null;
    env?: any; // Config/Env bindings
}

/**
 * Base class for public services (no auth)
 */
export abstract class BasePublicService {
    protected db: D1Database;
    protected tenantId: string | null;
    protected env: any;

    constructor(ctx: PublicServiceContext) {
        this.db = ctx.db;
        this.tenantId = ctx.tenantId ?? null;
        this.env = ctx.env;
    }

    /**
     * Generate a unique ID with prefix
     */
    protected generateId(prefix: string): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `${prefix}_${timestamp}${random}`;
    }

    /**
     * Get current ISO timestamp
     */
    protected now(): string {
        return new Date().toISOString();
    }

    protected withTenant(baseWhere: string = ''): string {
        if (!this.tenantId) return baseWhere;
        const tenantClause = `organization_id = '${this.tenantId}'`;
        return baseWhere ? `${baseWhere} AND ${tenantClause}` : tenantClause;
    }
}
