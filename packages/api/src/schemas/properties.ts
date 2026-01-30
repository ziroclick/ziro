/**
 * Properties Schema
 * 
 * Zod validation for property management.
 */

import { z } from 'zod';
import { ziroNodeSchema, contentStatusSchema } from './content';

export const propertyTypeSchema = z.enum([
    'residential',
    'commercial',
    'land',
    'industrial',
    'other'
]);

export const propertyStatusSchema = z.enum([
    'for-sale',
    'for-rent',
    'sold',
    'rented'
]);

export const createPropertySchema = z.object({
    title: z.string().min(1, 'Title is required'),
    slug: z.string().optional(),
    content: z.array(ziroNodeSchema).optional(),
    excerpt: z.string().optional(),
    status: contentStatusSchema.default('published'),
    featuredImage: z.string().url().optional(),

    // Property specific
    price: z.number().min(0).optional(),
    currency: z.string().default('USD'),
    priceDisplay: z.string().optional(),
    location: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    type: propertyTypeSchema.default('residential'),
    propertyStatus: propertyStatusSchema.default('for-sale'),
    bedrooms: z.number().optional(),
    bathrooms: z.number().optional(),
    area: z.number().optional(),
    areaUnit: z.string().default('m2'),
    features: z.array(z.string()).optional(),
    yearBuilt: z.number().optional(),
    virtualTourUrl: z.string().url().optional(),

    // Taxonomies
    categories: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
});

export const updatePropertySchema = createPropertySchema.partial();

export const filterPropertiesSchema = z.object({
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    type: propertyTypeSchema.optional(),
    status: propertyStatusSchema.optional(),
    location: z.string().optional(),
    page: z.coerce.number().default(1),
    perPage: z.coerce.number().default(20),
});
