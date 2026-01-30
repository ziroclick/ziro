/**
 * Database Utilities
 */

/**
 * Generate a unique ID with optional prefix
 */
export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

/**
 * Generate a URL-safe slug from a string
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 200);
}

/**
 * Get current ISO timestamp
 */
export function now(): string {
  return new Date().toISOString();
}

/**
 * Parse JSON safely, return default on error
 */
export function safeJsonParse<T>(json: string, defaultValue: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return defaultValue;
  }
}

/**
 * Convert snake_case database columns to camelCase
 */
export function toCamelCase<T = Record<string, unknown>>(obj: Record<string, unknown>): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
    result[camelKey] = value;
  }
  return result as unknown as T;
}

/**
 * Convert camelCase to snake_case for database
 */
export function toSnakeCase<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
    result[snakeKey] = value;
  }
  return result as T;
}

/**
 * Build WHERE clause from filters
 */
export function buildWhere(
  filters: Record<string, any>,
  allowedFields: string[]
): { clause: string; values: unknown[] } {
  const conditions: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || !allowedFields.includes(key)) continue;

    const snakeKey = key.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);

    if (value === null) {
      conditions.push(`${snakeKey} IS NULL`);
    } else if (Array.isArray(value)) {
      const placeholders = value.map(() => '?').join(', ');
      conditions.push(`${snakeKey} IN (${placeholders})`);
      values.push(...value);
    } else {
      conditions.push(`${snakeKey} = ?`);
      values.push(value);
    }
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
}

/**
 * Build ORDER BY clause
 */
export function buildOrderBy(
  orderBy: string | undefined,
  order: 'asc' | 'desc' = 'desc',
  allowedFields: string[]
): string {
  if (!orderBy || !allowedFields.includes(orderBy)) {
    return '';
  }
  const snakeKey = orderBy.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);
  return `ORDER BY ${snakeKey} ${order.toUpperCase()}`;
}

/**
 * Build LIMIT/OFFSET clause for pagination
 */
export function buildPagination(page = 1, perPage = 20): { clause: string; offset: number } {
  const safePage = Math.max(1, page);
  const safePerPage = Math.min(100, Math.max(1, perPage));
  const offset = (safePage - 1) * safePerPage;

  return {
    clause: `LIMIT ${safePerPage} OFFSET ${offset}`,
    offset,
  };
}
