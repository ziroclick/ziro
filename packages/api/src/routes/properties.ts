/**
 * Properties Routes - Real Estate Management
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import {
    PostsRepository,
    PropertyDataRepository,
    TermsRepository
} from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { createPropertySchema, updatePropertySchema, filterPropertiesSchema } from '../schemas/properties';

const properties = new Hono<{ Bindings: Env }>();

/**
 * GET /api/properties
 * List properties
 */
properties.get('/', optionalAuth(), async (c) => {
    const query = c.req.query();
    // Safe parse query params
    const filters = filterPropertiesSchema.parse(query);

    // Clean filters
    const repoFilters: any = {};
    if (filters.minPrice !== undefined) repoFilters.minPrice = filters.minPrice;
    if (filters.maxPrice !== undefined) repoFilters.maxPrice = filters.maxPrice;
    if (filters.type !== undefined) repoFilters.type = filters.type;
    if (filters.status !== undefined) repoFilters.status = filters.status;
    if (filters.location !== undefined) repoFilters.location = filters.location;

    const propertyRepo = new PropertyDataRepository(c.env.DB);
    const { properties: propertyList, meta } = await propertyRepo.findProperties(
        repoFilters,
        {
            page: filters.page,
            perPage: filters.perPage,
        }
    );

    const postsRepo = new PostsRepository(c.env.DB);
    const enrichedProperties = await Promise.all(
        propertyList.map(async (prop) => {
            const post = await postsRepo.findById(prop.postId);
            return {
                id: prop.postId,
                slug: post?.slug,
                title: post?.title,
                excerpt: post?.excerpt,
                featuredImage: post?.featuredImage,
                status: post?.status,
                publishedAt: post?.publishedAt,
                property: prop,
            };
        })
    );

    return c.json({
        success: true,
        data: enrichedProperties,
        meta,
    });
});

/**
 * GET /api/properties/:id
 * Get single property
 */
properties.get('/:id', optionalAuth(), async (c) => {
    const id = c.req.param('id');
    const postsRepo = new PostsRepository(c.env.DB);

    const tenantId = c.get('tenantId') || 'org_default';

    let post = await postsRepo.findById(id);
    if (!post) {
        // Try by slug? Properties might use ID usually, but support slug if needed
        post = await postsRepo.findBySlug(id, tenantId, 'property');
    }

    if (!post) {
        throw ApiError.notFound('Property');
    }

    const propertyRepo = new PropertyDataRepository(c.env.DB);
    const propertyData = await propertyRepo.findByPostId(post.id);

    if (!propertyData) {
        // Fallback if data missing but post exists (shouldn't happen)
        throw ApiError.notFound('Property data');
    }

    const termsRepo = new TermsRepository(c.env.DB, tenantId);
    const terms = await termsRepo.getForPost(post.id);

    return c.json({
        success: true,
        data: {
            id: post.id,
            slug: post.slug,
            title: post.title,
            content: postsRepo.getContent(post),
            excerpt: post.excerpt,
            featuredImage: post.featuredImage,
            status: post.status,
            publishedAt: post.publishedAt,
            terms,
            property: propertyData,
        },
    });
});

/**
 * POST /api/properties
 * Create a property
 */
properties.post('/', requireAuth(), async (c) => {
    const userId = c.get('userId');
    const body = await c.req.json();

    const input = createPropertySchema.parse(body);
    const tenantId = c.get('tenantId') || 'org_default';

    const postsRepo = new PostsRepository(c.env.DB);
    const post = await postsRepo.create({
        type: 'property' as any, // Cast as 'property' might not be in the stricter type yet
        title: input.title,
        authorId: userId,
        organizationId: tenantId,
        ...(input.slug && { slug: input.slug }),
        ...(input.content && { content: input.content as any }), // Cast to avoid recursive type issues
        ...(input.excerpt && { excerpt: input.excerpt }),
        ...(input.status && { status: input.status as any }),
        ...(input.featuredImage && { featuredImage: input.featuredImage }),
    });

    const propertyRepo = new PropertyDataRepository(c.env.DB);
    // Filter undefined values to satisfy exactOptionalPropertyTypes
    const propertyDataInput: any = {
        postId: post.id,
        ...(input.price !== undefined && { price: input.price }),
        ...(input.currency !== undefined && { currency: input.currency }),
        ...(input.priceDisplay !== undefined && { priceDisplay: input.priceDisplay }),
        ...(input.location !== undefined && { location: input.location }),
        ...(input.lat !== undefined && { lat: input.lat }),
        ...(input.lng !== undefined && { lng: input.lng }),
        ...(input.type !== undefined && { type: input.type }),
        ...(input.propertyStatus !== undefined && { status: input.propertyStatus }),
        ...(input.bedrooms !== undefined && { bedrooms: input.bedrooms }),
        ...(input.bathrooms !== undefined && { bathrooms: input.bathrooms }),
        ...(input.area !== undefined && { area: input.area }),
        ...(input.areaUnit !== undefined && { areaUnit: input.areaUnit }),
        ...(input.features !== undefined && { features: input.features }),
        ...(input.yearBuilt !== undefined && { yearBuilt: input.yearBuilt }),
        ...(input.virtualTourUrl !== undefined && { virtualTourUrl: input.virtualTourUrl }),
    };

    const propertyData = await propertyRepo.create(propertyDataInput);

    // Handle terms
    if (input.categories?.length || input.tags?.length) {
        const termsRepo = new TermsRepository(c.env.DB, tenantId);
        if (input.categories?.length) {
            await termsRepo.setForPost(post.id, 'property_cat', input.categories);
        }
        if (input.tags?.length) {
            await termsRepo.setForPost(post.id, 'property_tag', input.tags);
        }
    }

    return c.json({
        success: true,
        data: {
            id: post.id,
            slug: post.slug,
            title: post.title,
            property: propertyData,
        },
    }, 201);
});

/**
 * PUT /api/properties/:id
 * Update property
 */
properties.put('/:id', requireAuth(), async (c) => {
    const id = c.req.param('id');
    const userId = c.get('userId');
    const user = c.get('user');
    const body = await c.req.json();

    const input = updatePropertySchema.parse(body);

    const postsRepo = new PostsRepository(c.env.DB);
    const existing = await postsRepo.findById(id);

    if (!existing) {
        throw ApiError.notFound('Property');
    }

    // Permission check
    if (user.role === 'author' && existing.authorId !== userId) {
        throw ApiError.forbidden('You can only edit your own properties');
    }

    // Update post
    const postUpdates: any = {};
    if (input.title) postUpdates.title = input.title;
    if (input.slug) postUpdates.slug = input.slug;
    if (input.content) postUpdates.content = input.content;
    if (input.excerpt) postUpdates.excerpt = input.excerpt;
    if (input.status) postUpdates.status = input.status;
    if (input.featuredImage) postUpdates.featuredImage = input.featuredImage;

    if (Object.keys(postUpdates).length > 0) {
        await postsRepo.update(id, postUpdates);
    }

    // Update property data
    const propertyRepo = new PropertyDataRepository(c.env.DB);
    const propertyUpdates: any = {};
    if (input.price !== undefined) propertyUpdates.price = input.price;
    if (input.currency !== undefined) propertyUpdates.currency = input.currency;
    if (input.priceDisplay !== undefined) propertyUpdates.priceDisplay = input.priceDisplay;
    if (input.location !== undefined) propertyUpdates.location = input.location;
    if (input.lat !== undefined) propertyUpdates.lat = input.lat;
    if (input.lng !== undefined) propertyUpdates.lng = input.lng;
    if (input.type !== undefined) propertyUpdates.type = input.type;
    if (input.propertyStatus !== undefined) propertyUpdates.status = input.propertyStatus;
    if (input.bedrooms !== undefined) propertyUpdates.bedrooms = input.bedrooms;
    if (input.bathrooms !== undefined) propertyUpdates.bathrooms = input.bathrooms;
    if (input.area !== undefined) propertyUpdates.area = input.area;
    if (input.areaUnit !== undefined) propertyUpdates.areaUnit = input.areaUnit;
    if (input.features !== undefined) propertyUpdates.features = input.features;
    if (input.yearBuilt !== undefined) propertyUpdates.yearBuilt = input.yearBuilt;
    if (input.virtualTourUrl !== undefined) propertyUpdates.virtualTourUrl = input.virtualTourUrl;

    await propertyRepo.update(id, propertyUpdates);

    // Terms
    const tenantId = c.get('tenantId') || 'org_default';
    const termsRepo = new TermsRepository(c.env.DB, tenantId);
    if (input.categories) {
        await termsRepo.setForPost(id, 'property_cat', input.categories);
    }
    if (input.tags) {
        await termsRepo.setForPost(id, 'property_tag', input.tags);
    }

    const updatedPost = await postsRepo.findById(id);
    const updatedProperty = await propertyRepo.findByPostId(id);

    return c.json({
        success: true,
        data: {
            id: updatedPost?.id,
            slug: updatedPost?.slug,
            title: updatedPost?.title,
            property: updatedProperty,
        },
    });
});

/**
 * DELETE /api/properties/:id
 */
properties.delete('/:id', requireAuth(), async (c) => {
    const id = c.req.param('id');
    const user = c.get('user');
    const permanent = c.req.query('permanent') === 'true';

    const postsRepo = new PostsRepository(c.env.DB);
    const existing = await postsRepo.findById(id);

    if (!existing) {
        throw ApiError.notFound('Property');
    }

    if (user.role === 'author' && existing.authorId !== user.sub) {
        throw ApiError.forbidden('You can only delete your own properties');
    }

    if (permanent && user.role !== 'admin') {
        throw ApiError.forbidden('Only admins can permanently delete');
    }

    if (permanent) {
        const propertyRepo = new PropertyDataRepository(c.env.DB);
        await propertyRepo.delete(id); // Delete property data first? Or cascade? DB has cascade, but safer to be explicit? 
        // Actually DB migration says ON DELETE CASCADE, so deleting post should suffice if DB supports it.
        // D1 Foreign Keys support is good but let's be safe.
    }

    await postsRepo.delete(id, permanent);

    return c.json({
        success: true,
        data: { message: permanent ? 'Property permanently deleted' : 'Property moved to trash' },
    });
});

export { properties as propertiesRoutes };
