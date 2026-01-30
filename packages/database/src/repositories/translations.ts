/**
 * Translations Repository
 */

import type { D1Database, Translation } from '@ziro/types';
import { generateId, now, toCamelCase } from '../utils';

export interface CreateTranslationInput {
    postId: string;
    localeId: string;
    translatedPostId: string;
}

export class TranslationsRepository {
    constructor(private db: D1Database) { }

    /**
     * Create a translation link
     */
    async create(input: CreateTranslationInput): Promise<Translation> {
        const id = generateId('trn');
        const timestamp = now();

        await this.db
            .prepare(
                `INSERT INTO translations (id, post_id, locale_id, translated_post_id, created_at)
         VALUES (?, ?, ?, ?, ?)`
            )
            .bind(
                id,
                input.postId,
                input.localeId,
                input.translatedPostId,
                timestamp
            )
            .run();

        const translation = await this.findById(id);
        if (!translation) throw new Error('Failed to create translation');
        return translation;
    }

    /**
     * Find translation by ID
     */
    async findById(id: string): Promise<Translation | null> {
        const result = await this.db
            .prepare('SELECT * FROM translations WHERE id = ?')
            .bind(id)
            .first<Record<string, unknown>>();

        return result ? this.mapTranslation(result) : null;
    }

    /**
     * Find translations for a post
     */
    async findByPostId(postId: string): Promise<Translation[]> {
        const result = await this.db
            .prepare(`
        SELECT t.*, l.code as locale_code, l.name as locale_name, l.flag as locale_flag
        FROM translations t
        JOIN locales l ON t.locale_id = l.id
        WHERE t.post_id = ?
      `)
            .bind(postId)
            .all<Record<string, unknown>>();

        return result.results.map((row) => this.mapTranslation(row));
    }

    /**
     * Find specific translation for a post and locale
     */
    async findByPostAndLocale(postId: string, localeId: string): Promise<Translation | null> {
        const result = await this.db
            .prepare('SELECT * FROM translations WHERE post_id = ? AND locale_id = ?')
            .bind(postId, localeId)
            .first<Record<string, unknown>>();

        return result ? this.mapTranslation(result) : null;
    }

    /**
     * Delete a translation link
     */
    async delete(id: string): Promise<boolean> {
        const result = await this.db
            .prepare('DELETE FROM translations WHERE id = ?')
            .bind(id)
            .run();

        return result.meta.changes > 0;
    }

    /**
     * Delete all translations for a post
     */
    async deleteByPostId(postId: string): Promise<boolean> {
        const result = await this.db
            .prepare('DELETE FROM translations WHERE post_id = ?')
            .bind(postId)
            .run();

        return result.meta.changes > 0;
    }

    private mapTranslation(row: Record<string, unknown>): Translation {
        return toCamelCase<Translation>(row);
    }
}
