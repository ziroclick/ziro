/**
 * Authentication Middleware
 */

import type { Context, Next } from 'hono';
import type { Env, UserRole, JWTPayload } from '@ziro/types';
import { ApiError } from './error';
import type { Organization } from './tenant';

// Simple JWT implementation for Workers (no external deps)
const encoder = new TextEncoder();

async function _verifyJWTInternal(token: string, secret: string): Promise<{ success: boolean; payload?: JWTPayload; error?: string }> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { success: false, error: 'Invalid token format (parts length)' };
    }
    const [headerB64, payloadB64, signatureB64] = parts;

    if (!headerB64 || !payloadB64 || !signatureB64) {
      return { success: false, error: 'Invalid token parts' };
    }

    // Verify signature
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret || ''),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signature = base64UrlDecode(signatureB64);
    const data = encoder.encode(`${headerB64}.${payloadB64}`);

    const valid = await crypto.subtle.verify('HMAC', key, signature, data);
    if (!valid) {
      return { success: false, error: 'Signature invalid' };
    }

    // Decode payload
    const payload = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'))) as JWTPayload;

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return { success: false, error: `Token expired (exp: ${payload.exp}, now: ${Math.floor(Date.now() / 1000)})` };
    }

    return { success: true, payload };
  } catch (e: any) {
    return { success: false, error: `Exception: ${e.message}` };
  }
}

export async function createJWT(payload: Omit<JWTPayload, 'iat' | 'exp'>, secret: string, expiresIn = 900): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);

  const fullPayload: JWTPayload = {
    ...payload,
    iat: now,
    exp: now + expiresIn,
  };

  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(fullPayload));

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const data = encoder.encode(`${headerB64}.${payloadB64}`);
  const signature = await crypto.subtle.sign('HMAC', key, data);
  const signatureB64 = base64UrlEncode(String.fromCharCode(...new Uint8Array(signature)));

  return `${headerB64}.${payloadB64}.${signatureB64}`;
}

function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str + '='.repeat((4 - str.length % 4) % 4);
  const binary = atob(padded.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

// Hash password using Web Crypto
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );

  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');
  const hashHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');

  return `${saltHex}:${hashHex}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [saltHex, hashHex] = storedHash.split(':');
  if (!saltHex || !hashHex) return false;

  const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map(byte => parseInt(byte, 16)));

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );

  const computedHex = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');

  return computedHex === hashHex;
}

// Extend Hono context with user
declare module 'hono' {
  interface ContextVariableMap {
    user: JWTPayload;
    userId: string;
    tenant: Organization | null;
    tenantId: string | null;
  }
}

/**
 * Authentication middleware - requires valid JWT
 */
export function requireAuth() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const authHeader = c.req.header('Authorization');

    if (!authHeader?.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Missing or invalid authorization header');
    }

    const token = authHeader.slice(7);
    const result = await _verifyJWTInternal(token, c.env.JWT_SECRET);

    if (!result.success || !result.payload) {
      throw ApiError.unauthorized(`Invalid or expired token: ${result.error}`);
    }

    c.set('user', result.payload);
    c.set('userId', result.payload.sub);

    return next();
  };
}

/**
 * Role-based authorization middleware
 */
export function requireRole(roles: UserRole[]) {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const user = c.get('user');

    if (!user) {
      throw ApiError.unauthorized();
    }

    if (!roles.includes(user.role as UserRole)) {
      throw ApiError.forbidden(`Required role: ${roles.join(' or ')}`);
    }

    return next();
  };
}

/**
 * Optional auth - sets user if token present, but doesn't require it
 */
export function optionalAuth() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const authHeader = c.req.header('Authorization');

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const result = await _verifyJWTInternal(token, c.env.JWT_SECRET);

      if (result.success && result.payload) {
        c.set('user', result.payload);
        c.set('userId', result.payload.sub);
      }
    }

    return next();
  };
}

/**
 * Platform Admin authorization middleware
 * Only allows users with platform_admin role
 * This bypasses tenant requirements since platform admins manage all tenants
 */
export function requirePlatformAdmin() {
  return async (c: Context<{ Bindings: Env }>, next: Next) => {
    const user = c.get('user');

    if (!user) {
      throw ApiError.unauthorized('Authentication required');
    }

    if (user.role !== 'platform_admin') {
      throw ApiError.forbidden('Platform administrator access required');
    }

    return next();
  };
}

// ============================================================
// JWT Helper Functions (exports for routes)
// ============================================================

/**
 * Sign (create) a JWT token
 */
export async function signJWT(payload: Omit<JWTPayload, 'iat' | 'exp'>, secret: string, expiresIn = 604800): Promise<string> {
  return createJWT(payload, secret, expiresIn);
}

/**
 * Verify a JWT token and return payload
 */
export async function verifyJWT(token: string, secret: string): Promise<{ success: boolean; payload?: JWTPayload; error?: string }> {
  return _verifyJWTInternal(token, secret);
}

