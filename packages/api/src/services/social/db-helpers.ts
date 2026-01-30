/**
 * Social Database Helpers
 * Centralized schema management to avoid duplication
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type D1DB = { prepare: (sql: string) => { run: () => Promise<any> } };

/**
 * Ensures social_posts table exists
 * Call once at route initialization, not on every request
 */
export async function ensureSocialPostsTable(db: D1DB): Promise<void> {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS social_posts (
            id TEXT PRIMARY KEY,
            post_id TEXT NOT NULL,
            user_id TEXT,
            platform TEXT NOT NULL,
            content TEXT NOT NULL,
            media TEXT DEFAULT '[]',
            adapted_media TEXT DEFAULT '{}',
            status TEXT DEFAULT 'draft',
            scheduled_at TEXT,
            published_at TEXT,
            social_post_id TEXT,
            social_post_url TEXT,
            error TEXT,
            analytics TEXT DEFAULT '{}',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(post_id, platform)
        )
    `).run();
}

/**
 * Ensures scheduled_posts table exists
 */
export async function ensureScheduledPostsTable(db: D1DB): Promise<void> {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS scheduled_posts (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            platform TEXT NOT NULL,
            content TEXT NOT NULL,
            image TEXT,
            link TEXT,
            scheduled_time TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            post_url TEXT,
            error TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `).run();
}

/**
 * Ensures social_accounts table exists
 * Note: This is also in routes/social/config.ts - consider consolidating
 */
export async function ensureSocialAccountsTable(db: D1DB): Promise<void> {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS social_accounts (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            platform TEXT NOT NULL,
            platform_user_id TEXT,
            platform_username TEXT NOT NULL,
            access_token TEXT NOT NULL,
            refresh_token TEXT,
            expires_at TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, platform)
        )
    `).run();
}

// Cache to prevent running CREATE TABLE on every request
const tablesInitialized = new Set<string>();

/**
 * Initialize all social tables (call once per worker lifecycle)
 */
export async function initSocialTables(db: D1DB): Promise<void> {
    const key = 'social_all';
    if (tablesInitialized.has(key)) return;

    await Promise.all([
        ensureSocialPostsTable(db),
        ensureScheduledPostsTable(db),
        ensureSocialAccountsTable(db),
    ]);

    tablesInitialized.add(key);
}
