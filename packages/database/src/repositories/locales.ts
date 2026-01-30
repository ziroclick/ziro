/**
 * Locales Repository (i18n)
 * 
 * Handles all database operations for internationalization.
 */

import type { D1Database, Locale } from '@ziro/types';
import { generateId, now, toCamelCase } from '../utils';

export interface CreateLocaleInput {
  code: string;
  name?: string;
  nativeName?: string;
  flag?: string;
  direction?: 'ltr' | 'rtl';
  isDefault?: boolean;
  enabled?: boolean;
}

export interface UpdateLocaleInput {
  name?: string;
  nativeName?: string;
  flag?: string;
  direction?: 'ltr' | 'rtl';
  enabled?: boolean;
}

/** Pre-configured language data for common languages */
const LANGUAGES: Record<string, { name: string; nativeName: string; flag: string; direction: 'ltr' | 'rtl' }> = {
  en: { name: 'English', nativeName: 'English', flag: '🇺🇸', direction: 'ltr' },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', direction: 'ltr' },
  fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷', direction: 'ltr' },
  de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', direction: 'ltr' },
  it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', direction: 'ltr' },
  pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', direction: 'ltr' },
  nl: { name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', direction: 'ltr' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', direction: 'ltr' },
  zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳', direction: 'ltr' },
  ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', direction: 'ltr' },
  ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷', direction: 'ltr' },
  ar: { name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', direction: 'rtl' },
  he: { name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', direction: 'rtl' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', direction: 'ltr' },
  tr: { name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', direction: 'ltr' },
  pl: { name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', direction: 'ltr' },
  uk: { name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', direction: 'ltr' },
  vi: { name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', direction: 'ltr' },
  th: { name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', direction: 'ltr' },
  sv: { name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', direction: 'ltr' },
};

export class LocalesRepository {
  constructor(private db: D1Database) { }

  async create(input: CreateLocaleInput): Promise<Locale> {
    const id = generateId('loc');
    const timestamp = now();

    // Get language data if available
    const langData = LANGUAGES[input.code] || { name: undefined, nativeName: undefined, flag: undefined, direction: undefined };

    await this.db
      .prepare(
        `INSERT INTO locales (id, code, name, native_name, flag, direction, is_default, enabled, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.code,
        input.name || langData.name || input.code,
        input.nativeName || langData.nativeName || input.code,
        input.flag || langData.flag || '🏳️',
        input.direction || langData.direction || 'ltr',
        input.isDefault ? 1 : 0,
        input.enabled !== false ? 1 : 0,
        timestamp,
        timestamp
      )
      .run();

    const locale = await this.findById(id);
    if (!locale) throw new Error('Failed to create locale');
    return locale;
  }

  async findById(id: string): Promise<Locale | null> {
    const result = await this.db
      .prepare('SELECT * FROM locales WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();

    return result ? this.mapLocale(result) : null;
  }

  async findByCode(code: string): Promise<Locale | null> {
    const result = await this.db
      .prepare('SELECT * FROM locales WHERE code = ?')
      .bind(code)
      .first<Record<string, unknown>>();

    return result ? this.mapLocale(result) : null;
  }

  async list(): Promise<Locale[]> {
    const result = await this.db
      .prepare('SELECT * FROM locales ORDER BY is_default DESC, name ASC')
      .all<Record<string, unknown>>();

    return result.results.map((row) => this.mapLocale(row));
  }

  async listEnabled(): Promise<Locale[]> {
    const result = await this.db
      .prepare('SELECT * FROM locales WHERE enabled = 1 ORDER BY is_default DESC, name ASC')
      .all<Record<string, unknown>>();

    return result.results.map((row) => this.mapLocale(row));
  }

  async getDefault(): Promise<Locale | null> {
    const result = await this.db
      .prepare('SELECT * FROM locales WHERE is_default = 1')
      .first<Record<string, unknown>>();

    return result ? this.mapLocale(result) : null;
  }

  async update(id: string, input: UpdateLocaleInput): Promise<Locale | null> {
    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }
    if (input.nativeName !== undefined) {
      updates.push('native_name = ?');
      values.push(input.nativeName);
    }
    if (input.flag !== undefined) {
      updates.push('flag = ?');
      values.push(input.flag);
    }
    if (input.direction !== undefined) {
      updates.push('direction = ?');
      values.push(input.direction);
    }
    if (input.enabled !== undefined) {
      updates.push('enabled = ?');
      values.push(input.enabled ? 1 : 0);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push('updated_at = ?');
    values.push(now());
    values.push(id);

    await this.db
      .prepare(`UPDATE locales SET ${updates.join(', ')} WHERE id = ?`)
      .bind(...values)
      .run();

    return this.findById(id);
  }

  async setDefault(id: string): Promise<Locale | null> {
    // Remove default from all
    await this.db.prepare('UPDATE locales SET is_default = 0').run();

    // Set new default
    await this.db
      .prepare('UPDATE locales SET is_default = 1, updated_at = ? WHERE id = ?')
      .bind(now(), id)
      .run();

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    // Don't allow deleting default locale
    const locale = await this.findById(id);
    if (locale?.isDefault) {
      throw new Error('Cannot delete default locale');
    }

    const result = await this.db
      .prepare('DELETE FROM locales WHERE id = ?')
      .bind(id)
      .run();

    return result.meta.changes > 0;
  }

  async getAvailableLanguages(): Promise<Array<{ code: string; name: string; nativeName: string; flag: string }>> {
    return Object.entries(LANGUAGES).map(([code, data]) => ({
      code,
      name: data.name,
      nativeName: data.nativeName,
      flag: data.flag || '🏳️',
    }));
  }

  private mapLocale(row: Record<string, unknown>): Locale {
    return toCamelCase<Locale>(row);
  }
}
