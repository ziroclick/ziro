/**
 * Automated D1 Backup Handler
 * Runs daily via Cloudflare Cron Triggers
 */

import type { Env } from '@ziro/types';
import { exportDatabase, scheduleBackup } from '../utils/backup';

export async function handleScheduledBackup(env: Env) {
    console.log('Starting scheduled D1 backup...');

    try {
        // Perform backup
        await scheduleBackup(env.DB, env.R2, {
            interval: 24 * 60 * 60 * 1000, // 24 hours
            retention: 7, // Keep 7 days
        });

        console.log('✅ Backup completed successfully');
        return { success: true, timestamp: new Date().toISOString() };
    } catch (error) {
        console.error('❌ Backup failed:', error);

        // Log error to R2 for debugging
        try {
            await env.R2.put(
                `backups/errors/${new Date().toISOString()}.json`,
                JSON.stringify({
                    error: error instanceof Error ? error.message : String(error),
                    stack: error instanceof Error ? error.stack : undefined,
                    timestamp: new Date().toISOString(),
                })
            );
        } catch { }

        throw error;
    }
}

/**
 * Manual backup trigger endpoint (admin only)
 */
export async function triggerManualBackup(env: Env) {
    const backup = await exportDatabase(env.DB);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `manual-backup-${timestamp}.json`;

    await env.R2.put(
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
                type: 'manual',
            },
        }
    );

    return {
        success: true,
        filename,
        stats: {
            tables: backup.metadata.tableCount,
            rows: backup.metadata.rowCount,
        },
    };
}
