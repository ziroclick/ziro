/**
 * D1 Database Backup Utility
 * Exports database to JSON for backup purposes
 */

import type { D1Database } from '@cloudflare/workers-types';

export interface BackupOptions {
    tables?: string[];
    compress?: boolean;
}

export interface BackupMetadata {
    timestamp: string;
    database: string;
    version: string;
    tableCount: number;
    rowCount: number;
}

export interface BackupData {
    metadata: BackupMetadata;
    tables: Record<string, any[]>;
}

/**
 * Export entire database to JSON
 */
export async function exportDatabase(
    db: D1Database,
    options: BackupOptions = {}
): Promise<BackupData> {
    const { tables: tablesToExport } = options;

    // Get all table names
    const { results: allTables } = await db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        .all();

    const tableNames = tablesToExport || allTables.map((t: any) => t.name);
    const backup: BackupData = {
        metadata: {
            timestamp: new Date().toISOString(),
            database: 'ziro-db',
            version: '1.0',
            tableCount: tableNames.length,
            rowCount: 0,
        },
        tables: {},
    };

    // Export each table
    for (const tableName of tableNames) {
        const { results } = await db.prepare(`SELECT * FROM ${tableName}`).all();
        backup.tables[tableName] = results;
        backup.metadata.rowCount += results.length;
    }

    return backup;
}

/**
 * Import database from JSON backup
 */
export async function importDatabase(
    db: D1Database,
    backup: BackupData,
    options: { clearExisting?: boolean } = {}
): Promise<{ imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    for (const [tableName, rows] of Object.entries(backup.tables)) {
        try {
            // Clear existing data if requested
            if (options.clearExisting) {
                await db.prepare(`DELETE FROM ${tableName}`).run();
            }

            // Insert rows in batches
            const batchSize = 100;
            for (let i = 0; i < rows.length; i += batchSize) {
                const batch = rows.slice(i, i + batchSize);

                for (const row of batch) {
                    const columns = Object.keys(row);
                    const placeholders = columns.map(() => '?').join(',');
                    const values = Object.values(row);

                    await db
                        .prepare(
                            `INSERT OR REPLACE INTO ${tableName} (${columns.join(',')}) VALUES (${placeholders})`
                        )
                        .bind(...values)
                        .run();

                    imported++;
                }
            }
        } catch (error: any) {
            errors.push(`Table ${tableName}: ${error.message}`);
        }
    }

    return { imported, errors };
}

/**
 * Schedule automatic backups
 */
export async function scheduleBackup(
    db: D1Database,
    r2: R2Bucket,
    options: { interval?: number; retention?: number } = {}
): Promise<void> {
    const { retention = 7 } = options; // Keep 7 days

    const backup = await exportDatabase(db);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup-${timestamp}.json`;

    // Upload to R2
    await r2.put(
        `backups/${filename}`,
        JSON.stringify(backup, null, 2),
        {
            httpMetadata: {
                contentType: 'application/json',
            },
            customMetadata: {
                created: backup.metadata.timestamp,
                tables: String(backup.metadata.tableCount),
                rows: String(backup.metadata.rowCount),
            },
        }
    );

    // Cleanup old backups
    await cleanupOldBackups(r2, retention);
}

/**
 * Remove backups older than retention period
 */
async function cleanupOldBackups(r2: R2Bucket, retentionDays: number): Promise<void> {
    const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
    const { objects } = await r2.list({ prefix: 'backups/' });

    for (const obj of objects) {
        if (obj.uploaded.getTime() < cutoff) {
            await r2.delete(obj.key);
        }
    }
}
