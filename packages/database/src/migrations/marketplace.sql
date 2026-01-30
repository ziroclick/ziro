-- Marketplace Integration Tables
-- For MercadoLibre and future marketplace integrations

-- OAuth States for security validation
CREATE TABLE IF NOT EXISTS oauth_states (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Marketplace Tokens (encrypted storage)
CREATE TABLE IF NOT EXISTS marketplace_tokens (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  marketplace TEXT NOT NULL, -- 'mercadolibre', 'amazon', etc.
  user_id TEXT NOT NULL,
  access_token TEXT NOT NULL, -- encrypted
  refresh_token TEXT, -- encrypted
  expires_at TEXT NOT NULL,
  refresh_expires_at TEXT,
  scopes TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

-- Marketplace Product Mappings
CREATE TABLE IF NOT EXISTS marketplace_products (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  organization_id TEXT NOT NULL,
  marketplace TEXT NOT NULL,
  marketplace_item_id TEXT, -- ML item_id, Amazon ASIN, etc.
  marketplace_category_id TEXT,
  marketplace_listing_type TEXT, -- 'gold_special', 'free', etc.
  marketplace_buying_mode TEXT, -- 'buy_it_now', 'auction', etc.
  marketplace_condition TEXT, -- 'new', 'used', etc.
  marketplace_attributes TEXT, -- JSON for category-specific fields
  marketplace_shipping_mode TEXT, -- 'me2', 'not_specified', etc.
  sync_status TEXT DEFAULT 'pending', -- 'synced', 'pending', 'error', 'disabled'
  last_sync_at TEXT,
  sync_error TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES posts(id),
  FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_oauth_states_expires ON oauth_states(expires_at);
CREATE INDEX IF NOT EXISTS idx_marketplace_tokens_org ON marketplace_tokens(organization_id, marketplace);
CREATE INDEX IF NOT EXISTS idx_marketplace_products_org ON marketplace_products(organization_id, marketplace);
CREATE INDEX IF NOT EXISTS idx_marketplace_products_sync ON marketplace_products(sync_status, last_sync_at);

-- Cleanup for expired states
CREATE TRIGGER IF NOT EXISTS cleanup_oauth_states
AFTER INSERT ON oauth_states
BEGIN
  DELETE FROM oauth_states WHERE expires_at < datetime('now');
END;
