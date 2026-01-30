/**
 * Options Repository (Site Configuration)
 */

import type { Option, D1Database, SiteConfig, ThemeConfig, SeoConfig } from '@ziro/types';
import { safeJsonParse } from '../utils';

export class OptionsRepository {
  constructor(private db: D1Database, private tenantId: string) { }

  /**
   * Get a single option value
   */
  async get<T = unknown>(key: string, defaultValue?: T): Promise<T | undefined> {
    const result = await this.db
      .prepare('SELECT value FROM options WHERE organization_id = ? AND key = ?')
      .bind(this.tenantId, key)
      .first<{ value: string }>();

    if (!result) return defaultValue;
    return safeJsonParse<T>(result.value, defaultValue as T);
  }

  /**
   * Set a single option value
   */
  async set(key: string, value: unknown, autoload = true): Promise<void> {
    const jsonValue = JSON.stringify(value);

    await this.db
      .prepare(
        `INSERT INTO options (organization_id, key, value, autoload) VALUES (?, ?, ?, ?)
         ON CONFLICT(organization_id, key) DO UPDATE SET value = ?, autoload = ?`
      )
      .bind(this.tenantId, key, jsonValue, autoload ? 1 : 0, jsonValue, autoload ? 1 : 0)
      .run();
  }

  /**
   * Delete an option
   */
  async delete(key: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM options WHERE organization_id = ? AND key = ?')
      .bind(this.tenantId, key)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Get multiple options
   */
  async getMany(keys: string[]): Promise<Record<string, unknown>> {
    if (keys.length === 0) return {};

    const placeholders = keys.map(() => '?').join(', ');
    const result = await this.db
      .prepare(`SELECT key, value FROM options WHERE organization_id = ? AND key IN (${placeholders})`)
      .bind(this.tenantId, ...keys)
      .all<{ key: string; value: string }>();

    const options: Record<string, unknown> = {};
    for (const row of result.results) {
      options[row.key] = safeJsonParse(row.value, row.value);
    }
    return options;
  }

  /**
   * Set multiple options
   */
  async setMany(options: Record<string, unknown>, autoload = true): Promise<void> {
    const statements = Object.entries(options).map(([key, value]) => {
      const jsonValue = JSON.stringify(value);
      return this.db
        .prepare(
          `INSERT INTO options (organization_id, key, value, autoload) VALUES (?, ?, ?, ?)
           ON CONFLICT(organization_id, key) DO UPDATE SET value = ?, autoload = ?`
        )
        .bind(this.tenantId, key, jsonValue, autoload ? 1 : 0, jsonValue, autoload ? 1 : 0);
    });

    await this.db.batch(statements);
  }

  /**
   * Get all autoloaded options (for initial load)
   */
  async getAutoloaded(): Promise<Record<string, unknown>> {
    const result = await this.db
      .prepare('SELECT key, value FROM options WHERE organization_id = ? AND autoload = 1')
      .bind(this.tenantId)
      .all<{ key: string; value: string }>();

    const options: Record<string, unknown> = {};
    for (const row of result.results) {
      options[row.key] = safeJsonParse(row.value, row.value);
    }
    return options;
  }

  /**
   * Get all options
   */
  async getAll(): Promise<Option[]> {
    const result = await this.db
      .prepare('SELECT key, value, autoload FROM options WHERE organization_id = ? ORDER BY key')
      .bind(this.tenantId)
      .all<{ key: string; value: string; autoload: number }>();

    return result.results.map((row) => ({
      key: row.key,
      value: row.value,
      autoload: row.autoload === 1,
    }));
  }

  // ============================================================
  // Typed Configuration Helpers
  // ============================================================

  /**
   * Get full site configuration
   */
  async getSiteConfig(): Promise<SiteConfig> {
    const options = await this.getMany([
      'site_name',
      'site_description',
      'site_url',
      'site_locale',
      'site_timezone',
      'date_format',
      'time_format',
      'theme_primary_color',
      'theme_secondary_color',
      'theme_font_family',
      'theme_heading_font',
      'theme_border_radius',
      'theme_spacing',
      'seo_title_template',
      'seo_default_description',
      'seo_og_image',
      'seo_twitter_handle',
      'geo_enabled',
      'social_facebook',
      'social_twitter',
      'social_instagram',
      'social_linkedin',
      'social_youtube',
    ]);

    return {
      name: (options['site_name'] as string) ?? 'ZIRO Site',
      description: (options['site_description'] as string) ?? '',
      url: (options['site_url'] as string) ?? '',
      locale: (options['site_locale'] as string) ?? 'en',
      timezone: (options['site_timezone'] as string) ?? 'UTC',
      dateFormat: (options['date_format'] as string) ?? 'YYYY-MM-DD',
      timeFormat: (options['time_format'] as string) ?? 'HH:mm',
      theme: {
        primaryColor: (options['theme_primary_color'] as string) ?? '#3b82f6',
        secondaryColor: (options['theme_secondary_color'] as string) ?? '#10b981',
        fontFamily: (options['theme_font_family'] as string) ?? 'Inter, sans-serif',
        headingFont: (options['theme_heading_font'] as string) ?? 'Inter, sans-serif',
        borderRadius: (options['theme_border_radius'] as string) ?? '8px',
        spacing: (options['theme_spacing'] as string) ?? '16px',
      },
      seo: {
        titleTemplate: (options['seo_title_template'] as string) ?? '%title% | %site_name%',
        defaultDescription: (options['seo_default_description'] as string) ?? '',
        ogImage: (options['seo_og_image'] as string) ?? null,
        twitterHandle: (options['seo_twitter_handle'] as string) ?? null,
        geoEnabled: (options['geo_enabled'] as boolean) ?? true,
      },
      social: {
        facebook: (options['social_facebook'] as string) ?? null,
        twitter: (options['social_twitter'] as string) ?? null,
        instagram: (options['social_instagram'] as string) ?? null,
        linkedin: (options['social_linkedin'] as string) ?? null,
        youtube: (options['social_youtube'] as string) ?? null,
      },
    };
  }

  /**
   * Update site configuration
   */
  async updateSiteConfig(config: Partial<SiteConfig>): Promise<void> {
    const options: Record<string, unknown> = {};

    if (config.name !== undefined) options['site_name'] = config.name;
    if (config.description !== undefined) options['site_description'] = config.description;
    if (config.url !== undefined) options['site_url'] = config.url;
    if (config.locale !== undefined) options['site_locale'] = config.locale;
    if (config.timezone !== undefined) options['site_timezone'] = config.timezone;
    if (config.dateFormat !== undefined) options['date_format'] = config.dateFormat;
    if (config.timeFormat !== undefined) options['time_format'] = config.timeFormat;

    if (config.theme) {
      const theme = config.theme;
      if (theme.primaryColor !== undefined) options['theme_primary_color'] = theme.primaryColor;
      if (theme.secondaryColor !== undefined) options['theme_secondary_color'] = theme.secondaryColor;
      if (theme.fontFamily !== undefined) options['theme_font_family'] = theme.fontFamily;
      if (theme.headingFont !== undefined) options['theme_heading_font'] = theme.headingFont;
      if (theme.borderRadius !== undefined) options['theme_border_radius'] = theme.borderRadius;
      if (theme.spacing !== undefined) options['theme_spacing'] = theme.spacing;
    }

    if (config.seo) {
      const seo = config.seo;
      if (seo.titleTemplate !== undefined) options['seo_title_template'] = seo.titleTemplate;
      if (seo.defaultDescription !== undefined) options['seo_default_description'] = seo.defaultDescription;
      if (seo.ogImage !== undefined) options['seo_og_image'] = seo.ogImage;
      if (seo.twitterHandle !== undefined) options['seo_twitter_handle'] = seo.twitterHandle;
      if (seo.geoEnabled !== undefined) options['geo_enabled'] = seo.geoEnabled;
    }

    if (config.social) {
      const social = config.social;
      if (social.facebook !== undefined) options['social_facebook'] = social.facebook;
      if (social.twitter !== undefined) options['social_twitter'] = social.twitter;
      if (social.instagram !== undefined) options['social_instagram'] = social.instagram;
      if (social.linkedin !== undefined) options['social_linkedin'] = social.linkedin;
      if (social.youtube !== undefined) options['social_youtube'] = social.youtube;
    }

    if (Object.keys(options).length > 0) {
      await this.setMany(options);
    }
  }

  /**
   * Get theme configuration
   */
  async getThemeConfig(): Promise<ThemeConfig> {
    const options = await this.getMany([
      'theme_primary_color',
      'theme_secondary_color',
      'theme_font_family',
      'theme_heading_font',
      'theme_border_radius',
      'theme_spacing',
    ]);

    return {
      primaryColor: (options['theme_primary_color'] as string) ?? '#3b82f6',
      secondaryColor: (options['theme_secondary_color'] as string) ?? '#10b981',
      fontFamily: (options['theme_font_family'] as string) ?? 'Inter, sans-serif',
      headingFont: (options['theme_heading_font'] as string) ?? 'Inter, sans-serif',
      borderRadius: (options['theme_border_radius'] as string) ?? '8px',
      spacing: (options['theme_spacing'] as string) ?? '16px',
    };
  }

  /**
   * Get SEO configuration
   */
  async getSeoConfig(): Promise<SeoConfig> {
    const options = await this.getMany([
      'seo_title_template',
      'seo_default_description',
      'seo_og_image',
      'seo_twitter_handle',
      'seo_robots_txt',
      'seo_keywords',
      'geo_enabled',
    ]);

    return {
      titleTemplate: (options['seo_title_template'] as string) ?? '%title% | %site_name%',
      defaultDescription: (options['seo_default_description'] as string) ?? '',
      ogImage: (options['seo_og_image'] as string) ?? null,
      twitterHandle: (options['seo_twitter_handle'] as string) ?? null,
      robotsTxt: (options['seo_robots_txt'] as string) ?? null,
      keywords: (options['seo_keywords'] as string) ?? null,
      geoEnabled: (options['geo_enabled'] as boolean) ?? true,
    };
  }

  /**
   * Update SEO configuration
   */
  async updateSeoConfig(config: Partial<SeoConfig>): Promise<void> {
    const options: Record<string, unknown> = {};

    if (config.titleTemplate !== undefined) options['seo_title_template'] = config.titleTemplate;
    if (config.defaultDescription !== undefined) options['seo_default_description'] = config.defaultDescription;
    if (config.ogImage !== undefined) options['seo_og_image'] = config.ogImage;
    if (config.twitterHandle !== undefined) options['seo_twitter_handle'] = config.twitterHandle;
    if (config.robotsTxt !== undefined) options['seo_robots_txt'] = config.robotsTxt;
    if (config.keywords !== undefined) options['seo_keywords'] = config.keywords;
    if (config.geoEnabled !== undefined) options['geo_enabled'] = config.geoEnabled;

    if (Object.keys(options).length > 0) {
      await this.setMany(options);
    }
  }
}

