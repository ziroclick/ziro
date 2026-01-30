/**
 * Product Data Repository
 * 
 * Enterprise-grade repository for managing product-specific data.
 * Works in conjunction with PostsRepository for the unified content model.
 */

import type { D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId, now } from '../utils';

// ============================================================
// Types
// ============================================================

export interface ProductData {
  id: string;
  postId: string;
  price: number | null;
  salePrice: number | null;
  costPrice: number | null;
  currency: string;
  priceDisplay: string | null;
  taxClass: string;
  taxStatus: 'taxable' | 'shipping' | 'none';
  sku: string | null;
  barcode: string | null;
  manageStock: boolean;
  stockQuantity: number;
  stockStatus: 'instock' | 'outofstock' | 'onbackorder' | 'preorder';
  backordersAllowed: boolean;
  lowStockThreshold: number;
  productType: 'simple' | 'variable' | 'grouped' | 'virtual' | 'downloadable' | 'service' | 'subscription';
  virtual: boolean;
  downloadable: boolean;
  weight: number | null;
  weightUnit: string;
  length: number | null;
  width: number | null;
  height: number | null;
  dimensionUnit: string;
  shippingClass: string | null;
  subscriptionPeriod: string | null;
  subscriptionInterval: number;
  subscriptionTrialPeriod: string | null;
  subscriptionTrialLength: number | null;
  downloadLimit: number;
  downloadExpiry: number;
  downloadFiles: DownloadFile[];
  externalUrl: string | null;
  buttonText: string | null;
  reviewsAllowed: boolean;
  averageRating: number;
  reviewCount: number;
  totalSales: number;
  createdAt: string;
  updatedAt: string;
}

export interface DownloadFile {
  id: string;
  name: string;
  url: string;
}

export interface CreateProductDataInput {
  postId: string;
  price?: number;
  salePrice?: number;
  costPrice?: number;
  currency?: string;
  priceDisplay?: string;
  taxClass?: string;
  taxStatus?: 'taxable' | 'shipping' | 'none';
  sku?: string;
  barcode?: string;
  manageStock?: boolean;
  stockQuantity?: number;
  stockStatus?: 'instock' | 'outofstock' | 'onbackorder' | 'preorder';
  backordersAllowed?: boolean;
  lowStockThreshold?: number;
  productType?: 'simple' | 'variable' | 'grouped' | 'virtual' | 'downloadable' | 'service' | 'subscription';
  virtual?: boolean;
  downloadable?: boolean;
  weight?: number;
  weightUnit?: string;
  length?: number;
  width?: number;
  height?: number;
  dimensionUnit?: string;
  shippingClass?: string;
  downloadFiles?: DownloadFile[];
  externalUrl?: string;
  buttonText?: string;
  reviewsAllowed?: boolean;
}

export interface UpdateProductDataInput extends Partial<Omit<CreateProductDataInput, 'postId'>> {
  averageRating?: number;
  reviewCount?: number;
  totalSales?: number;
}

export interface ProductFilters {
  minPrice?: number;
  maxPrice?: number;
  onSale?: boolean;
  inStock?: boolean;
  productType?: string;
  sku?: string;
  hasReviews?: boolean;
  minRating?: number;
}

export interface ProductSortOptions {
  field: 'price' | 'salePrice' | 'rating' | 'sales' | 'date' | 'name';
  direction: 'asc' | 'desc';
}

// ============================================================
// Repository
// ============================================================

export class ProductDataRepository {
  constructor(private db: D1Database) {}

  /**
   * Create product data for a post
   */
  async create(input: CreateProductDataInput): Promise<ProductData> {
    const id = generateId('prod');
    const timestamp = now();

    await this.db
      .prepare(`
        INSERT INTO product_data (
          id, post_id, price, sale_price, cost_price, currency, price_display,
          tax_class, tax_status, sku, barcode, manage_stock, stock_quantity,
          stock_status, backorders_allowed, low_stock_threshold, product_type,
          virtual, downloadable, weight, weight_unit, length, width, height,
          dimension_unit, shipping_class, download_limit, download_expiry,
          download_files, external_url, button_text, reviews_allowed,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        id,
        input.postId,
        input.price ?? null,
        input.salePrice ?? null,
        input.costPrice ?? null,
        input.currency ?? 'USD',
        input.priceDisplay ?? null,
        input.taxClass ?? 'standard',
        input.taxStatus ?? 'taxable',
        input.sku ?? null,
        input.barcode ?? null,
        input.manageStock ? 1 : 0,
        input.stockQuantity ?? 0,
        input.stockStatus ?? 'instock',
        input.backordersAllowed ? 1 : 0,
        input.lowStockThreshold ?? 5,
        input.productType ?? 'simple',
        input.virtual ? 1 : 0,
        input.downloadable ? 1 : 0,
        input.weight ?? null,
        input.weightUnit ?? 'kg',
        input.length ?? null,
        input.width ?? null,
        input.height ?? null,
        input.dimensionUnit ?? 'cm',
        input.shippingClass ?? null,
        -1, // download_limit
        -1, // download_expiry
        JSON.stringify(input.downloadFiles ?? []),
        input.externalUrl ?? null,
        input.buttonText ?? null,
        input.reviewsAllowed !== false ? 1 : 0,
        timestamp,
        timestamp
      )
      .run();

    const productData = await this.findByPostId(input.postId);
    if (!productData) throw new Error('Failed to create product data');
    return productData;
  }

  /**
   * Find product data by post ID
   */
  async findByPostId(postId: string): Promise<ProductData | null> {
    const result = await this.db
      .prepare('SELECT * FROM product_data WHERE post_id = ?')
      .bind(postId)
      .first<Record<string, unknown>>();

    return result ? this.mapProductData(result) : null;
  }

  /**
   * Find product by SKU
   */
  async findBySku(sku: string): Promise<ProductData | null> {
    const result = await this.db
      .prepare('SELECT * FROM product_data WHERE sku = ?')
      .bind(sku)
      .first<Record<string, unknown>>();

    return result ? this.mapProductData(result) : null;
  }

  /**
   * Update product data
   */
  async update(postId: string, input: UpdateProductDataInput): Promise<ProductData | null> {
    const existing = await this.findByPostId(postId);
    if (!existing) return null;

    const updates: string[] = [];
    const values: unknown[] = [];

    // Numeric and string fields
    const simpleFields: Array<[keyof UpdateProductDataInput, string]> = [
      ['price', 'price'],
      ['salePrice', 'sale_price'],
      ['costPrice', 'cost_price'],
      ['currency', 'currency'],
      ['priceDisplay', 'price_display'],
      ['taxClass', 'tax_class'],
      ['taxStatus', 'tax_status'],
      ['sku', 'sku'],
      ['barcode', 'barcode'],
      ['stockQuantity', 'stock_quantity'],
      ['stockStatus', 'stock_status'],
      ['lowStockThreshold', 'low_stock_threshold'],
      ['productType', 'product_type'],
      ['weight', 'weight'],
      ['weightUnit', 'weight_unit'],
      ['length', 'length'],
      ['width', 'width'],
      ['height', 'height'],
      ['dimensionUnit', 'dimension_unit'],
      ['shippingClass', 'shipping_class'],
      ['externalUrl', 'external_url'],
      ['buttonText', 'button_text'],
      ['averageRating', 'average_rating'],
      ['reviewCount', 'review_count'],
      ['totalSales', 'total_sales'],
    ];

    for (const [key, column] of simpleFields) {
      if (input[key] !== undefined) {
        updates.push(`${column} = ?`);
        values.push(input[key]);
      }
    }

    // Boolean fields
    const boolFields: Array<[keyof UpdateProductDataInput, string]> = [
      ['manageStock', 'manage_stock'],
      ['backordersAllowed', 'backorders_allowed'],
      ['virtual', 'virtual'],
      ['downloadable', 'downloadable'],
      ['reviewsAllowed', 'reviews_allowed'],
    ];

    for (const [key, column] of boolFields) {
      if (input[key] !== undefined) {
        updates.push(`${column} = ?`);
        values.push(input[key] ? 1 : 0);
      }
    }

    // JSON field
    if (input.downloadFiles !== undefined) {
      updates.push('download_files = ?');
      values.push(JSON.stringify(input.downloadFiles));
    }

    if (updates.length === 0) return existing;

    updates.push('updated_at = ?');
    values.push(now());
    values.push(postId);

    await this.db
      .prepare(`UPDATE product_data SET ${updates.join(', ')} WHERE post_id = ?`)
      .bind(...values)
      .run();

    return this.findByPostId(postId);
  }

  /**
   * Delete product data
   */
  async delete(postId: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM product_data WHERE post_id = ?')
      .bind(postId)
      .run();
    return result.meta.changes > 0;
  }

  /**
   * Find products with filters
   */
  async findProducts(
    filters: ProductFilters = {},
    pagination: PaginationParams = {},
    sort?: ProductSortOptions
  ): Promise<{ products: ProductData[]; postIds: string[]; meta: ApiMeta }> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    let query = `
      SELECT pd.* FROM product_data pd
      INNER JOIN posts p ON pd.post_id = p.id
      WHERE p.status = 'published' AND p.type = 'product'
    `;

    if (filters.minPrice !== undefined) {
      conditions.push('(pd.sale_price >= ? OR (pd.sale_price IS NULL AND pd.price >= ?))');
      values.push(filters.minPrice, filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      conditions.push('(pd.sale_price <= ? OR (pd.sale_price IS NULL AND pd.price <= ?))');
      values.push(filters.maxPrice, filters.maxPrice);
    }

    if (filters.onSale) {
      conditions.push('pd.sale_price IS NOT NULL AND pd.sale_price < pd.price');
    }

    if (filters.inStock) {
      conditions.push("pd.stock_status = 'instock'");
    }

    if (filters.productType) {
      conditions.push('pd.product_type = ?');
      values.push(filters.productType);
    }

    if (filters.sku) {
      conditions.push('pd.sku LIKE ?');
      values.push(`%${filters.sku}%`);
    }

    if (filters.hasReviews) {
      conditions.push('pd.review_count > 0');
    }

    if (filters.minRating !== undefined) {
      conditions.push('pd.average_rating >= ?');
      values.push(filters.minRating);
    }

    if (conditions.length > 0) {
      query += ` AND ${conditions.join(' AND ')}`;
    }

    // Count total
    const countQuery = query.replace('SELECT pd.*', 'SELECT COUNT(*) as count');
    const countResult = await this.db
      .prepare(countQuery)
      .bind(...values)
      .first<{ count: number }>();
    
    const total = countResult?.count ?? 0;

    // Add sorting
    const sortMap: Record<string, string> = {
      'price': 'COALESCE(pd.sale_price, pd.price)',
      'salePrice': 'pd.sale_price',
      'rating': 'pd.average_rating',
      'sales': 'pd.total_sales',
      'date': 'pd.created_at',
      'name': 'p.title',
    };

    const sortField = sort?.field ? sortMap[sort.field] || 'pd.created_at' : 'pd.created_at';
    const sortDir = sort?.direction || 'desc';
    query += ` ORDER BY ${sortField} ${sortDir.toUpperCase()}`;

    // Add pagination
    const page = pagination.page ?? 1;
    const perPage = pagination.perPage ?? 20;
    query += ` LIMIT ? OFFSET ?`;
    values.push(perPage, (page - 1) * perPage);

    const result = await this.db
      .prepare(query)
      .bind(...values)
      .all<Record<string, unknown>>();

    const products = result.results.map(row => this.mapProductData(row));

    return {
      products,
      postIds: products.map(p => p.postId),
      meta: {
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * Find products on sale
   */
  async findOnSale(
    pagination: PaginationParams = {}
  ): Promise<{ products: ProductData[]; postIds: string[]; meta: ApiMeta }> {
    return this.findProducts({ onSale: true, inStock: true }, pagination, { field: 'price', direction: 'asc' });
  }

  /**
   * Find products in price range
   */
  async findByPriceRange(
    minPrice: number,
    maxPrice: number,
    pagination: PaginationParams = {}
  ): Promise<{ products: ProductData[]; postIds: string[]; meta: ApiMeta }> {
    return this.findProducts({ minPrice, maxPrice, inStock: true }, pagination);
  }

  /**
   * Find top rated products
   */
  async findTopRated(
    limit: number = 10
  ): Promise<ProductData[]> {
    const result = await this.db
      .prepare(`
        SELECT pd.* FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product'
          AND pd.review_count >= 3
        ORDER BY pd.average_rating DESC, pd.review_count DESC
        LIMIT ?
      `)
      .bind(limit)
      .all<Record<string, unknown>>();

    return result.results.map(row => this.mapProductData(row));
  }

  /**
   * Find best selling products
   */
  async findBestSellers(
    limit: number = 10
  ): Promise<ProductData[]> {
    const result = await this.db
      .prepare(`
        SELECT pd.* FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product'
          AND pd.stock_status = 'instock'
        ORDER BY pd.total_sales DESC
        LIMIT ?
      `)
      .bind(limit)
      .all<Record<string, unknown>>();

    return result.results.map(row => this.mapProductData(row));
  }

  /**
   * Find low stock products (for admin alerts)
   */
  async findLowStock(): Promise<ProductData[]> {
    const result = await this.db
      .prepare(`
        SELECT pd.* FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.type = 'product'
          AND pd.manage_stock = 1
          AND pd.stock_quantity <= pd.low_stock_threshold
          AND pd.stock_quantity > 0
        ORDER BY pd.stock_quantity ASC
      `)
      .all<Record<string, unknown>>();

    return result.results.map(row => this.mapProductData(row));
  }

  /**
   * Update stock quantity
   */
  async updateStock(postId: string, quantity: number): Promise<void> {
    const stockStatus = quantity > 0 ? 'instock' : 'outofstock';
    
    await this.db
      .prepare('UPDATE product_data SET stock_quantity = ?, stock_status = ?, updated_at = ? WHERE post_id = ?')
      .bind(quantity, stockStatus, now(), postId)
      .run();
  }

  /**
   * Decrease stock (for orders)
   */
  async decreaseStock(postId: string, quantity: number = 1): Promise<boolean> {
    const result = await this.db
      .prepare(`
        UPDATE product_data 
        SET stock_quantity = CASE 
          WHEN manage_stock = 1 THEN MAX(0, stock_quantity - ?)
          ELSE stock_quantity
        END,
        stock_status = CASE
          WHEN manage_stock = 1 AND stock_quantity - ? <= 0 THEN 'outofstock'
          ELSE stock_status
        END,
        total_sales = total_sales + ?,
        updated_at = ?
        WHERE post_id = ?
      `)
      .bind(quantity, quantity, quantity, now(), postId)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Update rating (called after new review)
   */
  async updateRating(postId: string, averageRating: number, reviewCount: number): Promise<void> {
    await this.db
      .prepare('UPDATE product_data SET average_rating = ?, review_count = ?, updated_at = ? WHERE post_id = ?')
      .bind(averageRating, reviewCount, now(), postId)
      .run();
  }

  /**
   * Get price range for all products (for filters)
   */
  async getPriceRange(): Promise<{ min: number; max: number }> {
    const result = await this.db
      .prepare(`
        SELECT 
          MIN(COALESCE(sale_price, price)) as min_price,
          MAX(COALESCE(sale_price, price)) as max_price
        FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product'
          AND (price IS NOT NULL OR sale_price IS NOT NULL)
      `)
      .first<{ min_price: number; max_price: number }>();

    return {
      min: result?.min_price ?? 0,
      max: result?.max_price ?? 0,
    };
  }

  /**
   * Get product statistics
   */
  async getStats(): Promise<{
    total: number;
    inStock: number;
    outOfStock: number;
    lowStock: number;
    onSale: number;
    totalValue: number;
  }> {
    const results = await this.db.batch([
      this.db.prepare(`
        SELECT COUNT(*) as count FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product'
      `),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product' AND pd.stock_status = 'instock'
      `),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product' AND pd.stock_status = 'outofstock'
      `),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM product_data
        WHERE manage_stock = 1 AND stock_quantity <= low_stock_threshold AND stock_quantity > 0
      `),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM product_data pd
        INNER JOIN posts p ON pd.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'product' 
          AND pd.sale_price IS NOT NULL AND pd.sale_price < pd.price
      `),
      this.db.prepare(`
        SELECT SUM(COALESCE(price, 0) * COALESCE(stock_quantity, 0)) as total FROM product_data
        WHERE manage_stock = 1
      `),
    ]);

    const getCount = (r: unknown): number => {
      const res = r as { results?: Array<{ count?: number; total?: number }> };
      return res?.results?.[0]?.count ?? res?.results?.[0]?.total ?? 0;
    };

    return {
      total: getCount(results[0]),
      inStock: getCount(results[1]),
      outOfStock: getCount(results[2]),
      lowStock: getCount(results[3]),
      onSale: getCount(results[4]),
      totalValue: getCount(results[5]),
    };
  }

  /**
   * Map database row to ProductData object
   */
  private mapProductData(row: Record<string, unknown>): ProductData {
    return {
      id: row.id as string,
      postId: row.post_id as string,
      price: row.price as number | null,
      salePrice: row.sale_price as number | null,
      costPrice: row.cost_price as number | null,
      currency: (row.currency as string) ?? 'USD',
      priceDisplay: row.price_display as string | null,
      taxClass: (row.tax_class as string) ?? 'standard',
      taxStatus: (row.tax_status as 'taxable' | 'shipping' | 'none') ?? 'taxable',
      sku: row.sku as string | null,
      barcode: row.barcode as string | null,
      manageStock: Boolean(row.manage_stock),
      stockQuantity: (row.stock_quantity as number) ?? 0,
      stockStatus: (row.stock_status as ProductData['stockStatus']) ?? 'instock',
      backordersAllowed: Boolean(row.backorders_allowed),
      lowStockThreshold: (row.low_stock_threshold as number) ?? 5,
      productType: (row.product_type as ProductData['productType']) ?? 'simple',
      virtual: Boolean(row.virtual),
      downloadable: Boolean(row.downloadable),
      weight: row.weight as number | null,
      weightUnit: (row.weight_unit as string) ?? 'kg',
      length: row.length as number | null,
      width: row.width as number | null,
      height: row.height as number | null,
      dimensionUnit: (row.dimension_unit as string) ?? 'cm',
      shippingClass: row.shipping_class as string | null,
      subscriptionPeriod: row.subscription_period as string | null,
      subscriptionInterval: (row.subscription_interval as number) ?? 1,
      subscriptionTrialPeriod: row.subscription_trial_period as string | null,
      subscriptionTrialLength: row.subscription_trial_length as number | null,
      downloadLimit: (row.download_limit as number) ?? -1,
      downloadExpiry: (row.download_expiry as number) ?? -1,
      downloadFiles: JSON.parse((row.download_files as string) ?? '[]'),
      externalUrl: row.external_url as string | null,
      buttonText: row.button_text as string | null,
      reviewsAllowed: row.reviews_allowed !== 0,
      averageRating: (row.average_rating as number) ?? 0,
      reviewCount: (row.review_count as number) ?? 0,
      totalSales: (row.total_sales as number) ?? 0,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
