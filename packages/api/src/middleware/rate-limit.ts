/**
 * Rate Limiting Middleware
 * 
 * Uses KV to track request counts per IP.
 * Free tier friendly - minimal KV writes.
 */

import type { Context, Next } from 'hono';
import type { Env } from '@ziro/types';
import { ApiError } from './error';

interface RateLimitConfig {
  requests: number;
  window: number; // seconds
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  'POST:/api/auth/login': { requests: 5, window: 60 },
  'POST:/api/auth/register': { requests: 3, window: 60 },
  'POST:/api/media/upload': { requests: 20, window: 3600 },
  'POST:/api/import/wordpress': { requests: 5, window: 3600 },
  'default': { requests: 100, window: 60 },
};

const MEMORY_STORE = new Map<string, { count: number; reset: number }>();

export function rateLimiter() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    // 1. Setup & Bypass Checks
    const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
    const method = c.req.method;
    const path = c.req.path;
    const routeKey = `${method}:${path}`;
    const config = RATE_LIMITS[routeKey] || RATE_LIMITS['default'];

    if (!config) return next();
    if (c.env.ENVIRONMENT !== 'production' && c.req.header('x-e2e-test') === 'true') return next();

    // 2. IN-MEMORY RATE LIMITING (Global Strategy)
    // We use in-memory storage for ALL environments to strictly minimize KV usage.
    // Tradeoff: Limits are per-worker-isolate, effectively allowing (limit * isolates) requests.
    // Benefit: Zero KV writes/reads for normal traffic.
    const tenant = c.req.header('x-tenant-id') || 'public';
    const key = `ratelimit:${tenant}:${ip}:${routeKey}`;
    const now = Math.floor(Date.now() / 1000);

    const current = MEMORY_STORE.get(key);

    if (current && current.reset > now) {
      if (current.count >= config.requests) {
        const retryAfter = current.reset - now;
        c.header('Retry-After', String(retryAfter));
        c.header('X-RateLimit-Limit', String(config.requests));
        c.header('X-RateLimit-Remaining', '0');
        c.header('X-RateLimit-Reset', String(current.reset));
        throw ApiError.tooManyRequests(`Rate limit exceeded.`);
      }
      // Increment
      current.count++;
      c.header('X-RateLimit-Limit', String(config.requests));
      c.header('X-RateLimit-Remaining', String(config.requests - current.count));
      c.header('X-RateLimit-Reset', String(current.reset));
    } else {
      // Reset/Init
      const reset = now + config.window;
      MEMORY_STORE.set(key, { count: 1, reset });

      // Lazy Cleanup: Delete old keys occasionally (1% chance) to prevent memory leaks
      if (Math.random() < 0.01) {
        for (const [k, v] of MEMORY_STORE.entries()) {
          if (v.reset < now) MEMORY_STORE.delete(k);
        }
      }

      c.header('X-RateLimit-Limit', String(config.requests));
      c.header('X-RateLimit-Remaining', String(config.requests - 1));
      c.header('X-RateLimit-Reset', String(reset));
    }

    return next();
  };
}
