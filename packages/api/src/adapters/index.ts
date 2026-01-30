/**
 * ZIRO - Platform Adapters Index
 * 
 * Registers all platform adapters with the registry
 */

import { PlatformRegistry } from '../services/platform-registry';
import { MercadoLibreAdapter } from './mercadolibre';

// =============================================================================
// REGISTER ALL ADAPTERS
// =============================================================================

export function registerAllAdapters(): void {
    // Marketplaces
    PlatformRegistry.register(MercadoLibreAdapter);

    // TODO: Add more adapters
    // PlatformRegistry.register(WallapopAdapter);
    // PlatformRegistry.register(IdealistaAdapter);

    // Social Networks
    // PlatformRegistry.register(TwitterAdapter);
    // PlatformRegistry.register(FacebookAdapter);
    // PlatformRegistry.register(InstagramAdapter);

    // Publishing Platforms
    // PlatformRegistry.register(MediumAdapter);
    // PlatformRegistry.register(DevtoAdapter);
}

// Auto-register on import
registerAllAdapters();

// Re-export adapters for direct use
export { MercadoLibreAdapter };

// Re-export registry
export { PlatformRegistry };
