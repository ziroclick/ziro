/**
 * ZIRO - Platform Registry
 * 
 * Manages all platform adapters and provides unified publishing interface
 */

import type {
    PlatformAdapter,
    PlatformId,
    VerticalBase,
    VerticalType,
    PlatformConnection,
    PublishResult,
    PlatformTokens,
} from '../types/verticals';

// =============================================================================
// PLATFORM REGISTRY
// =============================================================================

class PlatformRegistryService {
    private adapters: Map<PlatformId, PlatformAdapter> = new Map();

    /**
     * Register a platform adapter
     */
    register(adapter: PlatformAdapter): void {
        this.adapters.set(adapter.id, adapter);
    }

    /**
     * Get adapter by platform ID
     */
    get(platformId: PlatformId): PlatformAdapter | undefined {
        return this.adapters.get(platformId);
    }

    /**
     * Get all registered adapters
     */
    getAll(): PlatformAdapter[] {
        return Array.from(this.adapters.values());
    }

    /**
     * Get adapters that support a specific vertical type
     */
    getForVertical(verticalType: VerticalType): PlatformAdapter[] {
        return this.getAll().filter(adapter =>
            adapter.supportedVerticals.includes(verticalType)
        );
    }

    /**
     * Validate content for a platform
     */
    validate(
        platformId: PlatformId,
        data: VerticalBase,
        extraData?: Record<string, any>
    ): { valid: boolean; errors: string[] } {
        const adapter = this.get(platformId);
        if (!adapter) {
            return { valid: false, errors: [`Platform "${platformId}" not found`] };
        }

        const errors = adapter.validate(data, extraData);
        return { valid: errors.length === 0, errors };
    }

    /**
     * Transform content for a platform
     */
    transform<T = any>(
        platformId: PlatformId,
        data: VerticalBase,
        extraData?: Record<string, any>
    ): T | null {
        const adapter = this.get(platformId);
        if (!adapter) return null;
        return adapter.transform(data, extraData) as T;
    }

    /**
     * Publish content to a platform
     */
    async publish(
        platformId: PlatformId,
        data: VerticalBase,
        tokens: PlatformTokens,
        extraData?: Record<string, any>
    ): Promise<PublishResult> {
        const adapter = this.get(platformId);
        if (!adapter) {
            return { success: false, error: `Platform "${platformId}" not found` };
        }

        // Validate first
        const validation = this.validate(platformId, data, extraData);
        if (!validation.valid) {
            return { success: false, error: validation.errors.join(', ') };
        }

        // Transform
        const payload = adapter.transform(data, extraData);

        // Publish if adapter supports it
        if (adapter.publish) {
            return adapter.publish(payload, tokens);
        }

        return { success: false, error: 'Adapter does not support direct publishing' };
    }

    /**
     * Get platform info for UI display
     */
    getPlatformInfo(platformId: PlatformId) {
        const adapter = this.get(platformId);
        if (!adapter) return null;

        return {
            id: adapter.id,
            name: adapter.name,
            type: adapter.type,
            icon: adapter.icon,
            color: adapter.color,
            supportedVerticals: adapter.supportedVerticals,
            requiredFields: adapter.requiredFields,
            extraFields: adapter.extraFields,
            limits: adapter.limits,
        };
    }

    /**
     * Get all platforms for UI display
     */
    getAllPlatformInfo() {
        return this.getAll().map(adapter => this.getPlatformInfo(adapter.id));
    }
}

// Singleton instance
export const PlatformRegistry = new PlatformRegistryService();

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Check if content meets platform requirements
 */
export function checkPlatformReadiness(
    data: VerticalBase,
    platformId: PlatformId,
    connection?: PlatformConnection
): {
    ready: boolean;
    connected: boolean;
    missingFields: string[];
    extraFieldsMissing: string[];
} {
    const adapter = PlatformRegistry.get(platformId);
    if (!adapter) {
        return {
            ready: false,
            connected: false,
            missingFields: ['Platform not found'],
            extraFieldsMissing: [],
        };
    }

    // Check required fields from VerticalBase
    const missingFields: string[] = [];
    for (const field of adapter.requiredFields) {
        const value = data[field];
        if (value === undefined || value === null || value === '') {
            missingFields.push(field);
        }
    }

    // Check extra platform-specific fields
    const extraFieldsMissing: string[] = [];
    const platformData = data.platformData?.[platformId] || {};
    for (const extraField of adapter.extraFields) {
        if (extraField.required && !platformData[extraField.name]) {
            extraFieldsMissing.push(extraField.label || extraField.name);
        }
    }

    const connected = connection?.status === 'active';
    const ready = connected && missingFields.length === 0 && extraFieldsMissing.length === 0;

    return {
        ready,
        connected,
        missingFields,
        extraFieldsMissing,
    };
}
