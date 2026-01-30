/**
 * Products Routes - Enterprise Product Management
 * 
 * Uses unified posts architecture with specialized product_data table
 * for efficient queries like "Products under $50" or "Products on sale"
 */

import { Hono } from 'hono';
import type { Env, PostStatus, ZiroNode } from '@ziro/types';
import {
  PostsRepository,
  ProductDataRepository,
  TermsRepository
} from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, optionalAuth } from '../middleware/auth';

const products = new Hono<{ Bindings: Env }>();

// ============================================================
// Types
// ============================================================

interface CreateProductInput {
  title: string;
  slug?: string;
  content?: ZiroNode[];
  excerpt?: string;
  status?: PostStatus;
  featuredImage?: string;
  // Product-specific data
  price?: number;
  salePrice?: number;
  currency?: string;
  priceDisplay?: string;
  sku?: string;
  barcode?: string;
  manageStock?: boolean;
  stockQuantity?: number;
  stockStatus?: 'instock' | 'outofstock' | 'onbackorder' | 'preorder';
  productType?: 'simple' | 'variable' | 'grouped' | 'virtual' | 'downloadable' | 'service' | 'subscription';
  virtual?: boolean;
  downloadable?: boolean;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
  shippingClass?: string;
  externalUrl?: string;
  buttonText?: string;
  // Taxonomies
  categories?: string[];
  tags?: string[];
}

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/products
 * List published products with advanced filtering
 */
products.get('/', optionalAuth(), async (c) => {
  const {
    minPrice,
    maxPrice,
    onSale,
    inStock,
    productType,
    sku,
    minRating,
    sort,
    sortDir,
    page = '1',
    perPage = '20',
  } = c.req.query();

  const productRepo = new ProductDataRepository(c.env.DB);

  const { products: productList, meta } = await productRepo.findProducts(
    {
      ...(minPrice && { minPrice: parseFloat(minPrice) }),
      ...(maxPrice && { maxPrice: parseFloat(maxPrice) }),
      ...(onSale === 'true' && { onSale: true }),
      ...(inStock === 'true' && { inStock: true }),
      ...(productType && { productType }),
      ...(sku && { sku }),
      ...(minRating && { minRating: parseFloat(minRating) }),
    },
    {
      page: parseInt(page),
      perPage: parseInt(perPage),
    },
    sort ? {
      field: sort as 'price' | 'salePrice' | 'rating' | 'sales' | 'date' | 'name',
      direction: (sortDir as 'asc' | 'desc') || 'asc',
    } : undefined
  );

  // Get post data for each product
  const postsRepo = new PostsRepository(c.env.DB);
  const enrichedProducts = await Promise.all(
    productList.map(async (product) => {
      const post = await postsRepo.findById(product.postId);
      return {
        id: product.postId,
        slug: post?.slug,
        title: post?.title,
        excerpt: post?.excerpt,
        featuredImage: post?.featuredImage,
        status: post?.status,
        publishedAt: post?.publishedAt,
        // Product data
        product: {
          price: product.price,
          salePrice: product.salePrice,
          currency: product.currency,
          priceDisplay: product.priceDisplay,
          sku: product.sku,
          stockStatus: product.stockStatus,
          stockQuantity: product.manageStock ? product.stockQuantity : null,
          productType: product.productType,
          averageRating: product.averageRating,
          reviewCount: product.reviewCount,
          // Calculate discount percentage
          discountPercent: product.salePrice && product.price
            ? Math.round((product.price - product.salePrice) / product.price * 100)
            : null,
        },
      };
    })
  );

  c.header('X-Total-Count', String(meta.total));
  c.header('X-Page', String(meta.page));
  c.header('X-Per-Page', String(meta.perPage));

  return c.json({
    success: true,
    data: enrichedProducts,
    meta,
  });
});

/**
 * GET /api/products/filters
 * Get available filter options
 */
products.get('/filters', async (c) => {
  const productRepo = new ProductDataRepository(c.env.DB);
  const priceRange = await productRepo.getPriceRange();

  return c.json({
    success: true,
    data: {
      priceRange,
      stockStatuses: ['instock', 'outofstock', 'onbackorder', 'preorder'],
      productTypes: ['simple', 'variable', 'grouped', 'virtual', 'downloadable', 'service', 'subscription'],
    },
  });
});

/**
 * GET /api/products/on-sale
 * Convenience endpoint for products on sale
 */
products.get('/on-sale', async (c) => {
  const limit = parseInt(c.req.query('limit') || '10');

  const productRepo = new ProductDataRepository(c.env.DB);
  const { products: productList } = await productRepo.findOnSale({ perPage: limit });

  const postsRepo = new PostsRepository(c.env.DB);
  const enrichedProducts = await Promise.all(
    productList.map(async (product) => {
      const post = await postsRepo.findById(product.postId);
      return {
        id: product.postId,
        slug: post?.slug,
        title: post?.title,
        featuredImage: post?.featuredImage,
        price: product.price,
        salePrice: product.salePrice,
        currency: product.currency,
        discountPercent: product.salePrice && product.price
          ? Math.round((product.price - product.salePrice) / product.price * 100)
          : null,
      };
    })
  );

  return c.json({
    success: true,
    data: enrichedProducts,
  });
});

/**
 * GET /api/products/top-rated
 * Get top rated products
 */
products.get('/top-rated', async (c) => {
  const limit = parseInt(c.req.query('limit') || '10');

  const productRepo = new ProductDataRepository(c.env.DB);
  const productList = await productRepo.findTopRated(limit);

  const postsRepo = new PostsRepository(c.env.DB);
  const enrichedProducts = await Promise.all(
    productList.map(async (product) => {
      const post = await postsRepo.findById(product.postId);
      return {
        id: product.postId,
        slug: post?.slug,
        title: post?.title,
        featuredImage: post?.featuredImage,
        price: product.price,
        salePrice: product.salePrice,
        averageRating: product.averageRating,
        reviewCount: product.reviewCount,
      };
    })
  );

  return c.json({
    success: true,
    data: enrichedProducts,
  });
});

/**
 * GET /api/products/best-sellers
 * Get best selling products
 */
products.get('/best-sellers', async (c) => {
  const limit = parseInt(c.req.query('limit') || '10');

  const productRepo = new ProductDataRepository(c.env.DB);
  const productList = await productRepo.findBestSellers(limit);

  const postsRepo = new PostsRepository(c.env.DB);
  const enrichedProducts = await Promise.all(
    productList.map(async (product) => {
      const post = await postsRepo.findById(product.postId);
      return {
        id: product.postId,
        slug: post?.slug,
        title: post?.title,
        featuredImage: post?.featuredImage,
        price: product.price,
        salePrice: product.salePrice,
        totalSales: product.totalSales,
      };
    })
  );

  return c.json({
    success: true,
    data: enrichedProducts,
  });
});

/**
 * GET /api/products/price-range/:min/:max
 * Find products in price range
 */
products.get('/price-range/:min/:max', async (c) => {
  const min = parseFloat(c.req.param('min'));
  const max = parseFloat(c.req.param('max'));
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '20');

  const productRepo = new ProductDataRepository(c.env.DB);
  const { products: productList, meta } = await productRepo.findByPriceRange(
    min,
    max,
    { page, perPage }
  );

  const postsRepo = new PostsRepository(c.env.DB);
  const enrichedProducts = await Promise.all(
    productList.map(async (product) => {
      const post = await postsRepo.findById(product.postId);
      return {
        id: product.postId,
        slug: post?.slug,
        title: post?.title,
        featuredImage: post?.featuredImage,
        price: product.price,
        salePrice: product.salePrice,
        currency: product.currency,
      };
    })
  );

  return c.json({
    success: true,
    data: enrichedProducts,
    meta,
  });
});

/**
 * GET /api/products/:id
 * Get single product by ID or slug
 */
products.get('/:idOrSlug', optionalAuth(), async (c) => {
  const idOrSlug = c.req.param('idOrSlug');
  const user = c.get('user');

  const postsRepo = new PostsRepository(c.env.DB);

  const tenantId = c.get('tenantId') || 'org_default';

  // Try by ID first, then by slug
  let post = await postsRepo.findById(idOrSlug);
  if (!post) {
    post = await postsRepo.findBySlug(idOrSlug, tenantId, 'product');
  }

  if (!post) {
    throw ApiError.notFound('Product');
  }

  // Check access for non-published
  if (post.status !== 'published' && !user) {
    throw ApiError.notFound('Product');
  }

  const productRepo = new ProductDataRepository(c.env.DB);
  const productData = await productRepo.findByPostId(post.id);

  if (!productData) {
    throw ApiError.notFound('Product data');
  }

  // Get terms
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
      product: productData,
    },
  });
});

// ============================================================
// Admin Endpoints
// ============================================================

/**
 * POST /api/products
 * Create a new product
 */
products.post('/', requireAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<CreateProductInput>();

  if (!body.title) {
    throw ApiError.badRequest('Title is required');
  }

  const tenantId = c.get('tenantId') || 'org_default';

  // Create the post
  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.create({
    type: 'product',
    title: body.title,
    authorId: userId,
    organizationId: tenantId,
    ...(body.slug && { slug: body.slug }),
    ...(body.content && { content: body.content }),
    ...(body.excerpt && { excerpt: body.excerpt }),
    ...(body.status && { status: body.status }),
    ...(body.featuredImage && { featuredImage: body.featuredImage }),
  });

  // Create product data
  const productRepo = new ProductDataRepository(c.env.DB);
  const productData = await productRepo.create({
    postId: post.id,
    ...(body.price !== undefined && { price: body.price }),
    ...(body.salePrice !== undefined && { salePrice: body.salePrice }),
    ...(body.currency && { currency: body.currency }),
    ...(body.priceDisplay && { priceDisplay: body.priceDisplay }),
    ...(body.sku && { sku: body.sku }),
    ...(body.barcode && { barcode: body.barcode }),
    ...(body.manageStock !== undefined && { manageStock: body.manageStock }),
    ...(body.stockQuantity !== undefined && { stockQuantity: body.stockQuantity }),
    ...(body.stockStatus && { stockStatus: body.stockStatus }),
    ...(body.productType && { productType: body.productType }),
    ...(body.virtual !== undefined && { virtual: body.virtual }),
    ...(body.downloadable !== undefined && { downloadable: body.downloadable }),
    ...(body.weight !== undefined && { weight: body.weight }),
    ...(body.length !== undefined && { length: body.length }),
    ...(body.width !== undefined && { width: body.width }),
    ...(body.height !== undefined && { height: body.height }),
    ...(body.shippingClass && { shippingClass: body.shippingClass }),
    ...(body.externalUrl && { externalUrl: body.externalUrl }),
    ...(body.buttonText && { buttonText: body.buttonText }),
  });

  // Set terms if provided
  if (body.categories?.length || body.tags?.length) {
    const termsRepo = new TermsRepository(c.env.DB, tenantId);
    if (body.categories?.length) {
      await termsRepo.setForPost(post.id, 'product_cat', body.categories);
    }
    if (body.tags?.length) {
      await termsRepo.setForPost(post.id, 'product_tag', body.tags);
    }
  }

  return c.json({
    success: true,
    data: {
      id: post.id,
      slug: post.slug,
      title: post.title,
      product: productData,
    },
  }, 201);
});

/**
 * PUT /api/products/:id
 * Update a product
 */
products.put('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const body = await c.req.json<Partial<CreateProductInput>>();

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Product');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only edit your own products');
  }

  // Update post
  const postUpdates: Record<string, unknown> = {};
  if (body.title !== undefined) postUpdates.title = body.title;
  if (body.slug !== undefined) postUpdates.slug = body.slug;
  if (body.content !== undefined) postUpdates.content = body.content;
  if (body.excerpt !== undefined) postUpdates.excerpt = body.excerpt;
  if (body.status !== undefined) postUpdates.status = body.status;
  if (body.featuredImage !== undefined) postUpdates.featuredImage = body.featuredImage;

  if (Object.keys(postUpdates).length > 0) {
    await postsRepo.update(id, postUpdates as any);
  }

  // Update product data
  const productRepo = new ProductDataRepository(c.env.DB);
  const productUpdates: Record<string, unknown> = {};

  const productFields = [
    'price', 'salePrice', 'currency', 'priceDisplay', 'sku', 'barcode',
    'manageStock', 'stockQuantity', 'stockStatus', 'productType',
    'virtual', 'downloadable', 'weight', 'length', 'width', 'height',
    'shippingClass', 'externalUrl', 'buttonText',
  ];

  for (const field of productFields) {
    if ((body as any)[field] !== undefined) {
      productUpdates[field] = (body as any)[field];
    }
  }

  if (Object.keys(productUpdates).length > 0) {
    await productRepo.update(id, productUpdates as any);
  }

  // Update terms
  const tenantId = c.get('tenantId') || 'org_default';
  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  if (body.categories) {
    await termsRepo.setForPost(id, 'product_cat', body.categories);
  }
  if (body.tags) {
    await termsRepo.setForPost(id, 'product_tag', body.tags);
  }

  // Return updated data
  const updatedPost = await postsRepo.findById(id);
  const updatedProductData = await productRepo.findByPostId(id);

  return c.json({
    success: true,
    data: {
      id: updatedPost?.id,
      slug: updatedPost?.slug,
      title: updatedPost?.title,
      product: updatedProductData,
    },
  });
});

/**
 * DELETE /api/products/:id
 * Delete a product
 */
products.delete('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const permanent = c.req.query('permanent') === 'true';

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Product');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only delete your own products');
  }

  if (permanent && user.role !== 'admin') {
    throw ApiError.forbidden('Only admins can permanently delete products');
  }

  // Delete product data first
  if (permanent) {
    const productRepo = new ProductDataRepository(c.env.DB);
    await productRepo.delete(id);
  }

  await postsRepo.delete(id, permanent);

  return c.json({
    success: true,
    data: { message: permanent ? 'Product permanently deleted' : 'Product moved to trash' },
  });
});

/**
 * GET /api/products/stats
 * Get product statistics
 */
products.get('/stats', requireAuth(), async (c) => {
  const productRepo = new ProductDataRepository(c.env.DB);
  const stats = await productRepo.getStats();

  return c.json({
    success: true,
    data: stats,
  });
});

/**
 * GET /api/products/low-stock
 * Get products with low stock (admin alert)
 */
products.get('/low-stock', requireAuth(), async (c) => {
  const productRepo = new ProductDataRepository(c.env.DB);
  const productList = await productRepo.findLowStock();

  const postsRepo = new PostsRepository(c.env.DB);
  const enrichedProducts = await Promise.all(
    productList.map(async (product) => {
      const post = await postsRepo.findById(product.postId);
      return {
        id: product.postId,
        slug: post?.slug,
        title: post?.title,
        sku: product.sku,
        stockQuantity: product.stockQuantity,
        lowStockThreshold: product.lowStockThreshold,
      };
    })
  );

  return c.json({
    success: true,
    data: enrichedProducts,
  });
});

/**
 * POST /api/products/:id/stock
 * Update product stock
 */
products.post('/:id/stock', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const { quantity, action = 'set' } = await c.req.json<{
    quantity: number;
    action?: 'set' | 'add' | 'subtract';
  }>();

  const productRepo = new ProductDataRepository(c.env.DB);
  const product = await productRepo.findByPostId(id);

  if (!product) {
    throw ApiError.notFound('Product');
  }

  let newQuantity = quantity;
  if (action === 'add') {
    newQuantity = product.stockQuantity + quantity;
  } else if (action === 'subtract') {
    newQuantity = Math.max(0, product.stockQuantity - quantity);
  }

  await productRepo.updateStock(id, newQuantity);

  return c.json({
    success: true,
    data: {
      previousQuantity: product.stockQuantity,
      newQuantity,
      stockStatus: newQuantity > 0 ? 'instock' : 'outofstock',
    },
  });
});

export { products as productsRoutes };
