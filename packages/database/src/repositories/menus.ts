/**
 * Menus Repository (Navigation)
 */

import type { D1Database } from '@ziro/types';
import { generateId, safeJsonParse } from '../utils';

export interface Menu {
    id: string;
    name: string;
    location?: string;
    items: any[]; // JSON
}

export class MenusRepository {
    constructor(private db: D1Database, private tenantId: string) { }

    /**
     * Create a new menu
     */
    async create(name: string, location?: string, items: any[] = []): Promise<Menu> {
        const id = generateId('menu');
        const jsonItems = JSON.stringify(items);

        await this.db
            .prepare(
                `INSERT INTO menus (id, organization_id, name, location, items)
         VALUES (?, ?, ?, ?, ?)`
            )
            .bind(id, this.tenantId, name, location || null, jsonItems)
            .run();

        return {
            id,
            name,
            ...(location && { location }),
            items
        };
    }

    /**
     * Update a menu
     */
    async update(id: string, data: { name?: string; location?: string | null; items?: any[] }): Promise<void> {
        const updates: string[] = [];
        const values: any[] = [];

        if (data.name !== undefined) {
            updates.push('name = ?');
            values.push(data.name);
        }
        if (data.location !== undefined) {
            updates.push('location = ?');
            values.push(data.location);
        }
        if (data.items !== undefined) {
            updates.push('items = ?');
            values.push(JSON.stringify(data.items));
        }

        if (updates.length === 0) return;

        values.push(id);
        values.push(this.tenantId);

        await this.db
            .prepare(`UPDATE menus SET ${updates.join(', ')} WHERE id = ? AND organization_id = ?`)
            .bind(...values)
            .run();
    }

    /**
     * Delete a menu
     */
    async delete(id: string): Promise<boolean> {
        const result = await this.db
            .prepare('DELETE FROM menus WHERE id = ? AND organization_id = ?')
            .bind(id, this.tenantId)
            .run();

        return result.meta.changes > 0;
    }

    /**
     * Get menu by ID
     */
    async getById(id: string): Promise<Menu | null> {
        const result = await this.db
            .prepare('SELECT * FROM menus WHERE id = ? AND organization_id = ?')
            .bind(id, this.tenantId)
            .first<{ id: string; name: string; location: string; items: string }>();

        if (!result) return null;

        return {
            id: result.id,
            name: result.name,
            location: result.location,
            items: safeJsonParse(result.items, [])
        };
    }

    /**
     * Get menu by Location
     */
    async getByLocation(location: string): Promise<Menu | null> {
        const result = await this.db
            .prepare('SELECT * FROM menus WHERE location = ? AND organization_id = ?')
            .bind(location, this.tenantId)
            .first<{ id: string; name: string; location: string; items: string }>();

        if (!result) return null;

        return {
            id: result.id,
            name: result.name,
            location: result.location,
            items: safeJsonParse(result.items, [])
        };
    }

    /**
     * List all menus
     */
    async list(): Promise<Menu[]> {
        const result = await this.db
            .prepare('SELECT * FROM menus WHERE organization_id = ? ORDER BY name ASC')
            .bind(this.tenantId)
            .all<{ id: string; name: string; location: string; items: string }>();

        return result.results.map(row => ({
            id: row.id,
            name: row.name,
            location: row.location,
            items: safeJsonParse(row.items, [])
        }));
    }
}
