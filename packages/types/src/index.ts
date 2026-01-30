/**
 * ZIRO CMS - Core Types
 * 
 * Re-exports all types from domain-specific files.
 * Import from '@ziro/types' for all type needs.
 */

// Database types (User, Post, Media, Terms, etc.)
export * from './database.types';

// Commerce types (Products, Events, Registrations)
export * from './commerce.types';

// API types (Responses, Auth, Import/Export)
export * from './api.types';

// Social types (Accounts, Scheduled Posts)
export * from './social.types';

// Content types (ZiroNode, Blocks, Components)
export * from './content.types';

// Config types (Site, Theme, Layouts, Templates)
export * from './config.types';

// Widget types
export * from './widgets';

// ============================================================
// Environment Types (Cloudflare Workers)
// ============================================================

// Re-export all Cloudflare types from the official package
export type {
  D1Database,
  D1PreparedStatement,
  D1Result,
  D1ExecResult,
  R2Bucket,
  R2Object,
  R2ObjectBody,
  R2PutOptions,
  R2GetOptions,
  R2ListOptions,
  R2Objects,
  R2HTTPMetadata,
  R2Conditional,
  KVNamespace,
  VectorizeIndex,
  VectorizeQueryOptions,
  VectorizeMatches,
  VectorizeMatch,
  VectorizeVector,
  VectorizeVectorMutation,
  Ai,
  ScheduledEvent,
  ExecutionContext,
  MessageBatch,
} from '@cloudflare/workers-types';

import type {
  D1Database,
  R2Bucket,
  KVNamespace,
  VectorizeIndex,
  Ai,
  Queue,
} from '@cloudflare/workers-types';

export interface Env {
  DB: D1Database;
  R2: R2Bucket;
  KV: KVNamespace;
  AI: Ai;
  QUEUE: Queue;
  VECTORIZE?: VectorizeIndex;
  JWT_SECRET: string;
  // Stripe
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  // Email
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  // AI
  OPENAI_API_KEY?: string;
  // URLs
  ADMIN_URL?: string;
  API_URL?: string;
  PUBLIC_URL?: string;
  ENVIRONMENT?: string;
  // Mercado Libre
  MELI_CLIENT_ID?: string;
  MELI_CLIENT_SECRET?: string;
  MELI_REDIRECT_URI?: string;
  // Twitter/X
  TWITTER_CLIENT_ID?: string;
  TWITTER_CLIENT_SECRET?: string;
  TWITTER_REDIRECT_URI?: string;
  // LinkedIn
  LINKEDIN_CLIENT_ID?: string;
  LINKEDIN_CLIENT_SECRET?: string;
  LINKEDIN_REDIRECT_URI?: string;
  // WhatsApp
  WHATSAPP_VERIFY_TOKEN?: string;
  WHATSAPP_TOKEN?: string;
  WHATSAPP_PHONE_ID?: string;
  // Cloudflare for SaaS (Custom Domains)
  CLOUDFLARE_API_TOKEN?: string;
  CLOUDFLARE_ZONE_ID?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
}

// ============================================================
// MCP Types (Model Context Protocol for LLM Integration)
// ============================================================

export interface MCPTool {
  name: string;
  description: string;
  parameters: MCPParameter[];
}

export interface MCPParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
}

export interface MCPResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export interface Site {
  id: string;
  organization_id: string;
  domain: string;
  primary_language: string;
  created_at: string;
  updated_at: string;
}

export interface Form {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  fields: any[]; // TODO: Define strict Field type
  settings: Record<string, any>;
  status: 'draft' | 'active' | 'archived';
  submissions_count: number;
  created_at: string;
  updated_at: string;
}

export interface FormSubmission {
  id: string;
  organization_id: string;
  form_id: string;
  data: Record<string, any>;
  ip_address: string | null;
  user_agent: string | null;
  referrer: string | null;
  status: 'new' | 'read' | 'spam';
  created_at: string;
}
