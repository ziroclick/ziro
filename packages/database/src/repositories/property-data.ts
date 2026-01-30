/**
 * Property Data Repository
 * 
 * Repository for managing real estate property data.
 * Works in conjunction with PostsRepository.
 */

import type { D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId, now } from '../utils';

// ============================================================
// Types
// ============================================================

export interface PropertyData {
    id: string;
    postId: string;
    price: number | null;
    currency: string;
    priceDisplay: string | null;
    location: string | null;
    lat: number | null;
    lng: number | null;
    type: string | null; // residential, commercial, etc.
    status: string; // for-sale, for-rent, sold
    bedrooms: number | null;
    bathrooms: number | null;
    area: number | null;
    areaUnit: string;
    features: string[];
    yearBuilt: number | null;
    virtualTourUrl: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreatePropertyDataInput {
    postId: string;
    price?: number;
    currency?: string;
    priceDisplay?: string;
    location?: string;
    lat?: number;
    lng?: number;
    type?: string;
    status?: string;
    bedrooms?: number;
    bathrooms?: number;
    area?: number;
    areaUnit?: string;
    features?: string[];
    yearBuilt?: number;
    virtualTourUrl?: string;
}

export interface UpdatePropertyDataInput extends Partial<Omit<CreatePropertyDataInput, 'postId'>> { }

export interface PropertyFilters {
    minPrice?: number;
    maxPrice?: number;
    type?: string;
    status?: string;
    minBedrooms?: number;
    minBathrooms?: number;
    location?: string;
}

// ============================================================
// Repository
// ============================================================

export class PropertyDataRepository {
    constructor(private db: D1Database) { }

    /**
     * Create property data for a post
     */
    async create(input: CreatePropertyDataInput): Promise<PropertyData> {
        const id = generateId('prop');
        const timestamp = now();

        await this.db
            .prepare(`
        INSERT INTO property_data (
          id, post_id, price, currency, price_display, location, lat, lng,
          type, status, bedrooms, bathrooms, area, area_unit, features,
          year_built, virtual_tour_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
            .bind(
                id,
                input.postId,
                input.price ?? null,
                input.currency ?? 'USD',
                input.priceDisplay ?? null,
                input.location ?? null,
                input.lat ?? null,
                input.lng ?? null,
                input.type ?? 'residential',
                input.status ?? 'for-sale',
                input.bedrooms ?? null,
                input.bathrooms ?? null,
                input.area ?? null,
                input.areaUnit ?? 'm2',
                JSON.stringify(input.features ?? []),
                input.yearBuilt ?? null,
                input.virtualTourUrl ?? null,
                timestamp,
                timestamp
            )
            .run();

        const data = await this.findByPostId(input.postId);
        if (!data) throw new Error('Failed to create property data');
        return data;
    }

    /**
     * Find property data by post ID
     */
    async findByPostId(postId: string): Promise<PropertyData | null> {
        const result = await this.db
            .prepare('SELECT * FROM property_data WHERE post_id = ?')
            .bind(postId)
            .first<Record<string, unknown>>();

        return result ? this.mapPropertyData(result) : null;
    }

    /**
     * Update property data
     */
    async update(postId: string, input: UpdatePropertyDataInput): Promise<PropertyData | null> {
        const existing = await this.findByPostId(postId);
        if (!existing) return null;

        const updates: string[] = [];
        const values: unknown[] = [];

        const fields: Array<[keyof UpdatePropertyDataInput, string]> = [
            ['price', 'price'],
            ['currency', 'currency'],
            ['priceDisplay', 'price_display'],
            ['location', 'location'],
            ['lat', 'lat'],
            ['lng', 'lng'],
            ['type', 'type'],
            ['status', 'status'],
            ['bedrooms', 'bedrooms'],
            ['bathrooms', 'bathrooms'],
            ['area', 'area'],
            ['areaUnit', 'area_unit'],
            ['yearBuilt', 'year_built'],
            ['virtualTourUrl', 'virtual_tour_url'],
        ];

        for (const [key, column] of fields) {
            if (input[key] !== undefined) {
                updates.push(`${column} = ?`);
                values.push(input[key]);
            }
        }

        if (input.features !== undefined) {
            updates.push('features = ?');
            values.push(JSON.stringify(input.features));
        }

        if (updates.length === 0) return existing;

        updates.push('updated_at = ?');
        values.push(now());
        values.push(postId);

        await this.db
            .prepare(`UPDATE property_data SET ${updates.join(', ')} WHERE post_id = ?`)
            .bind(...values)
            .run();

        return this.findByPostId(postId);
    }

    /**
   * Delete property data
   */
    async delete(postId: string): Promise<boolean> {
        const result = await this.db
            .prepare('DELETE FROM property_data WHERE post_id = ?')
            .bind(postId)
            .run();
        return result.meta.changes > 0;
    }

    /**
     * Find properties with filters
     */
    async findProperties(
        filters: PropertyFilters = {},
        pagination: PaginationParams = {}
    ): Promise<{ properties: PropertyData[]; postIds: string[]; meta: ApiMeta }> {
        const conditions: string[] = [];
        const values: unknown[] = [];

        let query = `
      SELECT pd.* FROM property_data pd
      INNER JOIN posts p ON pd.post_id = p.id
      WHERE p.status = 'published'
    `;

        if (filters.minPrice !== undefined) {
            conditions.push('pd.price >= ?');
            values.push(filters.minPrice);
        }
        if (filters.maxPrice !== undefined) {
            conditions.push('pd.price <= ?');
            values.push(filters.maxPrice);
        }
        if (filters.type) {
            conditions.push('pd.type = ?');
            values.push(filters.type);
        }
        if (filters.status) {
            conditions.push('pd.status = ?');
            values.push(filters.status);
        }
        if (filters.location) {
            conditions.push('pd.location LIKE ?');
            values.push(`%${filters.location}%`);
        }

        if (conditions.length > 0) {
            query += ` AND ${conditions.join(' AND ')}`;
        }

        // Count
        const countQuery = query.replace('SELECT pd.*', 'SELECT COUNT(*) as count');
        const countResult = await this.db.prepare(countQuery).bind(...values).first<{ count: number }>();
        const total = countResult?.count ?? 0;

        // Pagination
        const page = pagination.page ?? 1;
        const perPage = pagination.perPage ?? 20;
        query += ` ORDER BY pd.created_at DESC LIMIT ? OFFSET ?`;
        values.push(perPage, (page - 1) * perPage);

        const result = await this.db.prepare(query).bind(...values).all<Record<string, unknown>>();
        const properties = (result.results || []).map(row => this.mapPropertyData(row));

        return {
            properties,
            postIds: properties.map(p => p.postId),
            meta: {
                total,
                page,
                perPage,
                totalPages: Math.ceil(total / perPage),
            },
        };
    }

    private mapPropertyData(row: Record<string, unknown>): PropertyData {
        return {
            id: row.id as string,
            postId: row.post_id as string,
            price: row.price as number | null,
            currency: (row.currency as string) ?? 'USD',
            priceDisplay: row.price_display as string | null,
            location: row.location as string | null,
            lat: row.lat as number | null,
            lng: row.lng as number | null,
            type: row.type as string | null,
            status: (row.status as string) ?? 'for-sale',
            bedrooms: row.bedrooms as number | null,
            bathrooms: row.bathrooms as number | null,
            area: row.area as number | null,
            areaUnit: (row.area_unit as string) ?? 'm2',
            features: JSON.parse((row.features as string) ?? '[]'),
            yearBuilt: row.year_built as number | null,
            virtualTourUrl: row.virtual_tour_url as string | null,
            createdAt: row.created_at as string,
            updatedAt: row.updated_at as string,
        };
    }
}
