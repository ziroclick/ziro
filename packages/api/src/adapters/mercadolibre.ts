/**
 * ZIRO - MercadoLibre Platform Adapter
 * 
 * Transforms Product verticals to MercadoLibre listing format
 */

import type {
    PlatformAdapter,
    VerticalBase,
    PlatformTokens,
    PublishResult,
} from '../types/verticals';
import { logger } from '../lib/logger';

// =============================================================================
// MERCADOLIBRE PAYLOAD TYPES
// =============================================================================

interface MeliPicture {
    source: string;
}

interface MeliAttribute {
    id: string;
    value_name: string;
}

interface MeliListingPayload {
    title: string;
    category_id: string;
    price: number;
    currency_id: string;
    available_quantity: number;
    buying_mode: 'buy_it_now' | 'auction';
    condition: 'new' | 'used' | 'not_specified';
    listing_type_id: 'gold_special' | 'gold_pro' | 'gold' | 'silver' | 'bronze' | 'free';
    description: { plain_text: string };
    pictures: MeliPicture[];
    attributes?: MeliAttribute[];
    shipping?: {
        mode: 'me2' | 'not_specified';
        local_pick_up: boolean;
        free_shipping: boolean;
    };
}

// =============================================================================
// MERCADOLIBRE ADAPTER
// =============================================================================

export const MercadoLibreAdapter: PlatformAdapter<MeliListingPayload> = {
    id: 'mercadolibre',
    name: 'MercadoLibre',
    type: 'marketplace',
    icon: 'meli-logo.svg',
    color: '#FFE600',

    supportedVerticals: ['product'],

    requiredFields: ['title', 'description', 'price', 'featuredImage'],

    extraFields: [
        {
            name: 'category_id',
            label: 'Categoría',
            type: 'text',
            required: true,
            helpText: 'ID de categoría de MercadoLibre (ej: MLA1055 para celulares)',
        },
        {
            name: 'condition',
            label: 'Condición',
            type: 'select',
            options: [
                { value: 'new', label: 'Nuevo' },
                { value: 'used', label: 'Usado' },
                { value: 'not_specified', label: 'No especificado' },
            ],
            required: true,
            default: 'new',
        },
        {
            name: 'listing_type',
            label: 'Tipo de publicación',
            type: 'select',
            options: [
                { value: 'gold_special', label: 'Premium (Oro Especial)' },
                { value: 'gold_pro', label: 'Clásica Pro (Oro Pro)' },
                { value: 'gold', label: 'Clásica (Oro)' },
                { value: 'silver', label: 'Básica (Plata)' },
                { value: 'free', label: 'Gratuita' },
            ],
            required: false,
            default: 'gold',
        },
        {
            name: 'available_quantity',
            label: 'Stock disponible',
            type: 'number',
            required: false,
            default: 1,
        },
        {
            name: 'free_shipping',
            label: 'Envío gratis',
            type: 'boolean',
            required: false,
            default: false,
        },
    ],

    limits: {
        titleMax: 60,
        descriptionMax: 50000,
        imagesMax: 10,
        priceMin: 1,
        priceMax: 999999999,
    },

    /**
     * Transform VerticalBase to MercadoLibre payload
     */
    transform(data: VerticalBase, extraData?: Record<string, any>): MeliListingPayload {
        const platformData = { ...data.platformData?.mercadolibre, ...extraData };

        // Truncate title to limit
        const title = (data.title || '').substring(0, 60);

        // Build pictures array
        const pictures: MeliPicture[] = [];
        if (data.featuredImage) {
            pictures.push({ source: data.featuredImage });
        }
        if (data.gallery) {
            for (const url of data.gallery.slice(0, 9)) { // Max 10 total
                pictures.push({ source: url });
            }
        }

        return {
            title,
            category_id: platformData.category_id || 'MLA1055', // Default category
            price: data.price || 0,
            currency_id: data.currency?.toUpperCase() || 'ARS',
            available_quantity: platformData.available_quantity || 1,
            buying_mode: 'buy_it_now',
            condition: platformData.condition || 'new',
            listing_type_id: platformData.listing_type || 'gold',
            description: {
                plain_text: (data.description || '').substring(0, 50000)
            },
            pictures,
            shipping: {
                mode: 'me2',
                local_pick_up: false,
                free_shipping: platformData.free_shipping || false,
            },
        };
    },

    /**
     * Validate product data for MercadoLibre
     */
    validate(data: VerticalBase, extraData?: Record<string, any>): string[] {
        const errors: string[] = [];
        const platformData = { ...data.platformData?.mercadolibre, ...extraData };

        // Required fields
        if (!data.title || data.title.trim().length === 0) {
            errors.push('El título es requerido');
        } else if (data.title.length > 60) {
            errors.push('El título no puede exceder 60 caracteres');
        }

        if (!data.description || data.description.trim().length === 0) {
            errors.push('La descripción es requerida');
        }

        if (!data.price || data.price <= 0) {
            errors.push('El precio debe ser mayor a 0');
        }

        if (!data.featuredImage) {
            errors.push('Se requiere al menos una imagen');
        }

        // Platform-specific required fields
        if (!platformData.category_id) {
            errors.push('La categoría de MercadoLibre es requerida');
        }

        if (!platformData.condition) {
            errors.push('La condición del producto es requerida');
        }

        return errors;
    },

    /**
     * Publish to MercadoLibre API
     */
    async publish(payload: MeliListingPayload, tokens: PlatformTokens): Promise<PublishResult> {
        try {
            const response = await fetch('https://api.mercadolibre.com/items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${tokens.accessToken}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json() as any;

            if (!response.ok) {
                logger.error('MercadoLibre publish error', {
                    status: response.status,
                    error: result
                });
                return {
                    success: false,
                    error: result.message || result.error || 'Error al publicar en MercadoLibre',
                };
            }

            return {
                success: true,
                externalId: result.id,
                externalUrl: result.permalink,
            };
        } catch (error: any) {
            logger.error('MercadoLibre publish exception', error);
            return {
                success: false,
                error: error.message || 'Error de conexión con MercadoLibre',
            };
        }
    },
};

// =============================================================================
// HELPER: Get MercadoLibre Categories
// =============================================================================

export async function getMeliCategories(
    siteId: string = 'MLA',
    accessToken: string
): Promise<any[]> {
    try {
        const response = await fetch(
            `https://api.mercadolibre.com/sites/${siteId}/categories`,
            {
                headers: { 'Authorization': `Bearer ${accessToken}` },
            }
        );
        return await response.json() as any[];
    } catch (error) {
        return [];
    }
}

/**
 * Search categories by name
 */
export async function searchMeliCategory(
    query: string,
    siteId: string = 'MLA',
    accessToken: string
): Promise<any[]> {
    try {
        const response = await fetch(
            `https://api.mercadolibre.com/sites/${siteId}/domain_discovery/search?q=${encodeURIComponent(query)}`,
            {
                headers: { 'Authorization': `Bearer ${accessToken}` },
            }
        );
        return await response.json() as any[];
    } catch (error) {
        return [];
    }
}
