import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { ApiError } from '../middleware/error';
import { requireAuth } from '../middleware/auth';
import { encryptData, decryptData, getEncryptionKey } from '../utils/crypto';
import { logger } from '../lib/logger';

const marketplace = new Hono<{ Bindings: Env }>();

// ============================================================
// MercadoLibre API Functions
// ============================================================

async function refreshMeliToken(refreshToken: string, meliConfig: { apiUrl: string; clientId: string; clientSecret: string }) {
  const response = await fetch(`${meliConfig.apiUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: meliConfig.clientId,
      client_secret: meliConfig.clientSecret,
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to refresh token');
  }

  return await response.json() as any;
}

// ============================================================
// Initialize Database Tables (Temporary for testing)
// ============================================================

async function ensureMarketplaceTables(db: any) {
  try {
    // Create oauth_states table if not exists
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS oauth_states (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `).run();

    // Create marketplace_tokens table if not exists
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS marketplace_tokens (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        marketplace TEXT NOT NULL,
        user_id TEXT NOT NULL,
        access_token TEXT NOT NULL,
        refresh_token TEXT,
        expires_at TEXT NOT NULL,
        refresh_expires_at TEXT,
        scopes TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `).run();

    // Create marketplace_products table if not exists
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS marketplace_products (
        id TEXT PRIMARY KEY,
        product_id TEXT NOT NULL,
        organization_id TEXT NOT NULL,
        marketplace TEXT NOT NULL,
        marketplace_item_id TEXT,
        marketplace_category_id TEXT,
        marketplace_listing_type TEXT,
        marketplace_buying_mode TEXT,
        marketplace_condition TEXT,
        marketplace_attributes TEXT,
        marketplace_shipping_mode TEXT,
        sync_status TEXT DEFAULT 'pending',
        last_sync_at TEXT,
        sync_error TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `).run();

    logger.info('Marketplace tables ensured');
  } catch (error) {
    logger.error('Error creating marketplace tables:', error);
    throw error;
  }
}

// ============================================================
// MercadoLibre OAuth Configuration
// ============================================================

interface MeliTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  user_id: string;
}

interface MeliUserInfo {
  id: string;
  nickname: string;
  email?: string;
  site_id: string;
}

const getMeliConfig = (env: Env) => ({
  authUrl: 'https://auth.mercadolibre.com.ar/authorization',
  tokenUrl: 'https://api.mercadolibre.com/oauth/token',
  apiUrl: 'https://api.mercadolibre.com',
  redirectUri: env.MELI_REDIRECT_URI || 'https://meli.ziro.click/redirect',
  scopes: ['read', 'write', 'offline_access'],
});

/**
 * GET /api/marketplace/mercadolibre/auth
 * Inicia flujo OAuth para MercadoLibre
 */
marketplace.get('/mercadolibre/auth', requireAuth(), async (c) => {
  const orgId = c.get('tenantId') || c.get('userId'); // Fallback for testing
  const meliConfig = getMeliConfig(c.env);

  // Ensure database tables exist (temporary for testing)
  await ensureMarketplaceTables(c.env.DB);

  // Generate state for security
  const state = `${orgId}_${c.get('userId')}_${Date.now()}`;

  // Save state in D1 for validation
  await c.env.DB.prepare(`
    INSERT OR REPLACE INTO oauth_states (id, organization_id, user_id, expires_at)
    VALUES (?, ?, ?, datetime('now', '+10 minutes'))
  `).bind(state, orgId.toString(), c.get('userId')).run();

  // Construir URL de autorización
  const authUrl = new URL(meliConfig.authUrl);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', c.env.MELI_CLIENT_ID || '');
  authUrl.searchParams.set('redirect_uri', meliConfig.redirectUri);
  authUrl.searchParams.set('scope', meliConfig.scopes.join(' '));
  authUrl.searchParams.set('state', state);

  return c.json({
    success: true,
    data: {
      authUrl: authUrl.toString(),
      state,
      redirectUri: meliConfig.redirectUri,
    },
  });
});

/**
 * GET /api/marketplace/mercadolibre/callback
 * Recibe callback de OAuth desde MercadoLibre
 */
marketplace.get('/mercadolibre/callback', async (c) => {
  const { code, state, error } = c.req.query();

  // logger.info('OAuth Callback received', { code: code?.substring(0, 20) + '...', state, error }); 
  // Commented out to avoid logging potential sensitive info in prod unless needed

  if (error) {
    throw ApiError.badRequest(`OAuth error: ${error}`);
  }

  if (!code || !state) {
    throw ApiError.badRequest('Missing required parameters: code and state');
  }

  // Validar state y obtener datos
  const stateData = await c.env.DB.prepare(`
    SELECT organization_id, user_id FROM oauth_states 
    WHERE id = ? AND expires_at > datetime('now')
  `).bind(state).first<{ organization_id: string; user_id: string }>();

  if (!stateData) {
    throw ApiError.unauthorized('Invalid or expired state');
  }

  // Limpiar state
  await c.env.DB.prepare(`
    DELETE FROM oauth_states WHERE id = ?
  `).bind(state).run();

  const meliConfig = getMeliConfig(c.env);

  try {
    // Intercambiar code por access_token
    const tokenResponse = await fetch(meliConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        client_id: c.env.MELI_CLIENT_ID,
        client_secret: c.env.MELI_CLIENT_SECRET,
        code,
        redirect_uri: meliConfig.redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      logger.error('Token exchange failed', { error: errorText });
      throw ApiError.badRequest('Failed to exchange authorization code');
    }

    const tokenData = await tokenResponse.json() as MeliTokenResponse;

    // Encriptar tokens para almacenamiento seguro
    const encryptionKey = await getEncryptionKey(c.env);
    const encryptedAccessToken = await encryptData(tokenData.access_token, encryptionKey);
    const encryptedRefreshToken = tokenData.refresh_token
      ? await encryptData(tokenData.refresh_token, encryptionKey)
      : '';

    // Guardar tokens en D1
    const tokenId = `ml_token_${stateData.organization_id}_${tokenData.user_id}`;
    const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString();
    const refreshExpiresAt = tokenData.refresh_token
      ? new Date(Date.now() + (6 * 30 * 24 * 60 * 60 * 1000)).toISOString() // 6 months
      : null;

    await c.env.DB.prepare(`
      INSERT OR REPLACE INTO marketplace_tokens (
        id, organization_id, marketplace, user_id, 
        access_token, refresh_token, expires_at, refresh_expires_at, scopes, created_at
      )
      VALUES (?, ?, 'mercadolibre', ?, ?, ?, ?, ?, ?, datetime('now'))
    `).bind(
      tokenId,
      stateData.organization_id.toString(),
      tokenData.user_id.toString(),
      encryptedAccessToken,
      encryptedRefreshToken,
      expiresAt,
      refreshExpiresAt,
      meliConfig.scopes.join(',')
    ).run();

    logger.info('Token stored successfully for org', { orgId: String(stateData.organization_id) });

    // Obtener info del usuario de ML
    const userResponse = await fetch(`${meliConfig.apiUrl}/users/me`, {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    const userInfo = await userResponse.json() as MeliUserInfo;

    return c.json({
      success: true,
      data: {
        connected: true,
        marketplace: 'mercadolibre',
        user: {
          id: tokenData.user_id,
          nickname: userInfo.nickname,
          email: userInfo.email,
          site_id: userInfo.site_id,
        },
        token: {
          expires_at: expiresAt,
          scopes: meliConfig.scopes,
        },
      },
    });

  } catch (error) {
    logger.error('OAuth processing error', error);
    throw ApiError.internal('Failed to process OAuth callback');
  }
});

/**
 * POST /api/marketplace/mercadolibre/refresh
 * Refresca access token usando refresh token
 */
marketplace.post('/mercadolibre/refresh', requireAuth(), async (c) => {
  const orgId = c.get('tenantId') || c.get('userId');
  const meliConfig = getMeliConfig(c.env);

  // Obtener token actual
  const token = await c.env.DB.prepare(`
    SELECT access_token, refresh_token, refresh_expires_at FROM marketplace_tokens
    WHERE organization_id = ? AND marketplace = 'mercadolibre'
    ORDER BY created_at DESC LIMIT 1
  `).bind(orgId.toString()).first<{ access_token: string; refresh_token: string; refresh_expires_at: string }>();

  if (!token || !token.refresh_token) {
    throw ApiError.badRequest('No refresh token available');
  }

  // Verificar si refresh token expiró
  if (token.refresh_expires_at && new Date(token.refresh_expires_at) < new Date()) {
    throw ApiError.unauthorized('Refresh token expired');
  }

  try {
    // Desencriptar refresh token
    const encryptionKey = await getEncryptionKey(c.env);
    const refreshToken = await decryptData(token.refresh_token, encryptionKey);

    // Refrescar token
    const refreshResponse = await fetch(meliConfig.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'refresh_token',
        client_id: c.env.MELI_CLIENT_ID,
        client_secret: c.env.MELI_CLIENT_SECRET,
        refresh_token: refreshToken,
      }),
    });

    if (!refreshResponse.ok) {
      const errorText = await refreshResponse.text();
      logger.error('Token refresh failed', { error: errorText });
      throw ApiError.badRequest('Failed to refresh token');
    }

    const newTokenData = await refreshResponse.json() as MeliTokenResponse;

    // Encriptar nuevos tokens
    const newEncryptedAccessToken = await encryptData(newTokenData.access_token, encryptionKey);
    const newEncryptedRefreshToken = newTokenData.refresh_token
      ? await encryptData(newTokenData.refresh_token, encryptionKey)
      : token.refresh_token; // Keep old refresh token if not provided

    // Actualizar tokens en D1
    const newExpiresAt = new Date(Date.now() + (newTokenData.expires_in * 1000)).toISOString();
    const newRefreshExpiresAt = newTokenData.refresh_token
      ? new Date(Date.now() + (6 * 30 * 24 * 60 * 60 * 1000)).toISOString()
      : token.refresh_expires_at;

    await c.env.DB.prepare(`
      UPDATE marketplace_tokens 
      SET access_token = ?, refresh_token = ?, expires_at = ?, refresh_expires_at = ?, updated_at = datetime('now')
      WHERE organization_id = ? AND marketplace = 'mercadolibre'
      ORDER BY created_at DESC LIMIT 1
    `).bind(
      newEncryptedAccessToken,
      newEncryptedRefreshToken,
      newExpiresAt,
      newRefreshExpiresAt,
      orgId.toString()
    ).run();

    return c.json({
      success: true,
      data: {
        token: {
          expires_at: newExpiresAt,
          refreshed: true,
        },
      },
    });

  } catch (error) {
    logger.error('Token refresh error', error);
    throw ApiError.internal('Failed to refresh token');
  }
});

/**
 * GET /api/marketplace/mercadolibre/status
 * Verifica estado de conexión con MercadoLibre
 */
marketplace.get('/mercadolibre/status', requireAuth(), async (c) => {
  const orgId = c.get('tenantId') || c.get('userId');
  const meliConfig = getMeliConfig(c.env);

  const token = await c.env.DB.prepare(`
    SELECT access_token, expires_at, created_at FROM marketplace_tokens
    WHERE organization_id = ? AND marketplace = 'mercadolibre'
    ORDER BY created_at DESC LIMIT 1
  `).bind(orgId.toString()).first<{ access_token: string; expires_at: string; created_at: string }>();

  if (!token) {
    return c.json({
      success: true,
      data: {
        connected: false,
        marketplace: 'mercadolibre',
      },
    });
  }

  // Verificar si token está expirado
  const isExpired = new Date(token.expires_at) < new Date();

  if (isExpired) {
    // Token expired - client should call refresh endpoint explicitly
    return c.json({
      success: true,
      data: {
        connected: false,
        marketplace: 'mercadolibre',
        expired: true,
        needs_refresh: true,
      },
    });
  }

  // Obtener info del usuario para validar conexión
  try {
    const encryptionKey = await getEncryptionKey(c.env);
    const accessToken = await decryptData(token.access_token, encryptionKey);

    const userResponse = await fetch(`${meliConfig.apiUrl}/users/me`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!userResponse.ok) {
      throw new Error('Token invalid');
    }

    const userInfo = await userResponse.json() as MeliUserInfo;

    return c.json({
      success: true,
      data: {
        connected: true,
        marketplace: 'mercadolibre',
        user: {
          id: userInfo.id,
          nickname: userInfo.nickname,
          site_id: userInfo.site_id,
        },
        token: {
          expires_at: token.expires_at,
        },
      },
    });

  } catch (error) {
    // Token inválido, limpiar y retornar desconectado
    await c.env.DB.prepare(`
      DELETE FROM marketplace_tokens 
      WHERE organization_id = ? AND marketplace = 'mercadolibre'
    `).bind(orgId.toString()).run();

    return c.json({
      success: true,
      data: {
        connected: false,
        marketplace: 'mercadolibre',
        error: 'Token invalid',
      },
    });
  }
});

/**
 * POST /api/marketplace/mercadolibre/mock-token
 * TEMPORAL: Inyecta token de prueba para bypass OAuth (solo para desarrollo)
 */
marketplace.post('/mercadolibre/mock-token', requireAuth(), async (c) => {
  const orgId = c.get('tenantId') || c.get('userId');

  logger.info('Mock token endpoint called for org', { orgId: String(orgId) });

  // Ensure database tables exist (temporary for testing)
  await ensureMarketplaceTables(c.env.DB);

  try {
    logger.info('Creating mock tokens...');
    // Create mock token data
    const mockAccessToken = 'TEST_MELI_ACCESS_TOKEN_' + Date.now();
    const mockRefreshToken = 'TEST_MELI_REFRESH_TOKEN_' + Date.now();

    logger.info('Getting encryption key...');
    // Encrypt and store mock tokens
    const encryptionKey = await getEncryptionKey(c.env);
    logger.info('Encrypting tokens...');
    const encryptedAccessToken = await encryptData(mockAccessToken, encryptionKey);
    const encryptedRefreshToken = await encryptData(mockRefreshToken, encryptionKey);

    logger.info('Storing tokens in database...');
    // Store mock token in database
    await c.env.DB.prepare(`
      INSERT OR REPLACE INTO marketplace_tokens (
        id, organization_id, user_id, marketplace, access_token, refresh_token,
        scopes, expires_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', '+6 hours'), datetime('now'), datetime('now'))
    `).bind(
      `token_${orgId}_${Date.now()}`,
      orgId.toString(),
      orgId.toString(),
      'mercadolibre',
      encryptedAccessToken,
      encryptedRefreshToken,
      'read write offline_access'
    ).run();

    logger.info('Mock token injected successfully');
    return c.json({
      success: true,
      data: {
        message: 'Mock token injected successfully for testing',
        marketplace: 'mercadolibre',
        connected: true,
        expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      }
    });

  } catch (error) {
    logger.error('Mock token error', { error });
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('MOCK_TOKEN_FAILED', `Failed to inject mock token: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
  }
});

/**
 * POST /api/marketplace/mercadolibre/upload-product
 * Sube un producto mock a MercadoLibre
 */
marketplace.post('/mercadolibre/upload-product', requireAuth(), async (c) => {
  const orgId = c.get('tenantId') || c.get('userId');
  const meliConfig = getMeliConfig(c.env);

  // Ensure database tables exist (temporary for testing)
  await ensureMarketplaceTables(c.env.DB);

  // Get stored token for this organization
  const tokenRecord = await c.env.DB.prepare(`
    SELECT * FROM marketplace_tokens 
    WHERE organization_id = ? AND marketplace = 'mercadolibre'
    ORDER BY created_at DESC LIMIT 1
  `).bind(orgId.toString()).first() as any;

  if (!tokenRecord) {
    throw new ApiError('NOT_CONNECTED', 'No MercadoLibre connection found. Please complete OAuth first.', 400);
  }

  // Decrypt and validate token
  let accessToken;
  try {
    const encryptionKey = await getEncryptionKey(c.env);
    const decryptedData = await decryptData(tokenRecord.access_token, encryptionKey);
    accessToken = decryptedData;
  } catch (error) {
    throw new ApiError('TOKEN_DECRYPTION_FAILED', 'Failed to decrypt access token', 401);
  }

  // Check if this is a mock token for testing
  if (accessToken.startsWith('TEST_MELI_ACCESS_TOKEN_')) {
    // Simulate successful product upload for testing
    const productId = `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const mockMeliId = `MLA${Math.floor(Math.random() * 900000000) + 100000000}`;

    // Store product mapping in database
    await c.env.DB.prepare(`
      INSERT INTO marketplace_products (
        id, product_id, organization_id, marketplace, marketplace_item_id,
        marketplace_category_id, marketplace_listing_type, marketplace_buying_mode,
        marketplace_condition, sync_status, last_sync_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).bind(
      productId,
      productId,
      orgId.toString(),
      'mercadolibre',
      mockMeliId,
      'MLA3530',
      'gold_special',
      'buy_it_now',
      'new',
      'synced'
    ).run();

    return c.json({
      success: true,
      data: {
        message: 'Product uploaded successfully to MercadoLibre (SIMULATED)',
        product: {
          id: productId,
          meliId: mockMeliId,
          title: 'Producto de Prueba ZIRO CMS',
          categoryId: 'MLA3530',
          price: 99999,
          currencyId: 'ARS',
          availableQuantity: 10,
          buyingMode: 'buy_it_now',
          condition: 'new',
          listingTypeId: 'gold_special',
          permalink: `https://articulo.mercadolibre.com.ar/${mockMeliId}`,
          status: 'active'
        },
        connection: {
          marketplace: 'mercadolibre',
          connected: true,
          mode: 'simulation'
        }
      }
    });
  }

  // Check if token needs refresh
  const expiresAt = new Date(tokenRecord.expires_at);
  if (expiresAt <= new Date()) {
    if (tokenRecord.refresh_token) {
      try {
        const encryptionKey = await getEncryptionKey(c.env);
        const decryptedRefresh = await decryptData(tokenRecord.refresh_token, encryptionKey);
        const newTokenData = await refreshMeliToken(decryptedRefresh, {
          apiUrl: meliConfig.apiUrl,
          clientId: c.env.MELI_CLIENT_ID!,
          clientSecret: c.env.MELI_CLIENT_SECRET!
        }) as any;

        // Update stored token
        const encryptedNewToken = await encryptData(newTokenData.access_token, encryptionKey);
        const encryptedNewRefresh = await encryptData(newTokenData.refresh_token || decryptedRefresh, encryptionKey);

        await c.env.DB.prepare(`
          UPDATE marketplace_tokens 
          SET access_token = ?, refresh_token = ?, expires_at = datetime('now', '+6 hours'), updated_at = datetime('now')
          WHERE id = ?
        `).bind(
          encryptedNewToken,
          encryptedNewRefresh,
          tokenRecord.id.toString()
        ).run();

        accessToken = newTokenData.access_token;
      } catch (error) {
        throw new ApiError('TOKEN_REFRESH_FAILED', 'Failed to refresh access token', 401);
      }
    } else {
      throw new ApiError('TOKEN_EXPIRED', 'Access token expired and no refresh token available', 401);
    }
  }

  // Mock product data for testing
  const mockProduct = {
    title: "Producto de Prueba ZIRO CMS",
    category_id: "MLA3530", // Celulares
    price: 99999,
    currency_id: "ARS",
    available_quantity: 10,
    buying_mode: "buy_it_now",
    condition: "new",
    listing_type_id: "gold_special",
    description: "Este es un producto de prueba para demostrar la integración entre ZIRO CMS y MercadoLibre. Producto creado automáticamente para validar que la conexión OAuth y la API funcionan correctamente.",
    pictures: [
      {
        source: "https://http2.mlstatic.com/D_9237431-MLA72547864893_112023-O.jpg"
      }
    ],
    attributes: [
      {
        id: "BRAND",
        value_name: "ZIRO"
      },
      {
        id: "MODEL",
        value_name: "Test Integration v1.0"
      }
    ]
  };

  try {
    logger.info('Attempting to upload product to MercadoLibre...');
    // Post to MercadoLibre
    const response = await fetch(`${meliConfig.apiUrl}/items`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mockProduct),
    });

    if (!response.ok) {
      const errorData = await response.json() as any;
      logger.error('MercadoLibre API error during product upload', { status: String(response.status), errorData });
      throw new ApiError('MELI_API_ERROR', `MercadoLibre API error: ${errorData.message || 'Unknown error'}`, response.status);
    }

    const meliProduct = await response.json() as any;
    logger.info('Product uploaded successfully to MercadoLibre', { meliProductId: String(meliProduct.id) });

    // Store product mapping in database
    const productId = `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await c.env.DB.prepare(`
      INSERT INTO marketplace_products (
        id, product_id, organization_id, marketplace, marketplace_item_id,
        marketplace_category_id, marketplace_listing_type, marketplace_buying_mode,
        marketplace_condition, sync_status, last_sync_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).bind(
      productId,
      productId, // Assuming internal product ID is the same for now
      orgId.toString(),
      'mercadolibre',
      String(meliProduct.id),
      String(meliProduct.category_id),
      String(meliProduct.listing_type_id),
      String(meliProduct.buying_mode),
      String(meliProduct.condition),
      'synced'
    ).run();

    return c.json({
      success: true,
      data: {
        message: 'Product uploaded successfully to MercadoLibre',
        product: {
          id: productId,
          meliId: meliProduct.id,
          title: meliProduct.title,
          categoryId: meliProduct.category_id,
          price: meliProduct.price,
          currencyId: meliProduct.currency_id,
          availableQuantity: meliProduct.available_quantity,
          buyingMode: meliProduct.buying_mode,
          condition: meliProduct.condition,
          listingTypeId: meliProduct.listing_type_id,
          permalink: meliProduct.permalink,
          status: meliProduct.status
        },
        connection: {
          marketplace: 'mercadolibre',
          connected: true,
          mode: 'live'
        }
      }
    });

  } catch (error) {
    logger.error('Product upload error', { error: error instanceof Error ? error.message : String(error) });
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('UPLOAD_FAILED', `Failed to upload product: ${error instanceof Error ? error.message : 'Unknown error'}`, 500);
  }
});
marketplace.post('/mercadolibre/disconnect', requireAuth(), async (c) => {
  const orgId = c.get('tenantId') || c.get('userId'); // Fallback for testing

  // Eliminar tokens
  await c.env.DB.prepare(`
    DELETE FROM marketplace_tokens 
    WHERE organization_id = ? AND marketplace = 'mercadolibre'
  `).bind(orgId.toString()).run();

  // Eliminar productos sincronizados
  await c.env.DB.prepare(`
    DELETE FROM marketplace_products 
    WHERE organization_id = ? AND marketplace = 'mercadolibre'
  `).bind(orgId.toString()).run();

  return c.json({
    success: true,
    data: {
      disconnected: true,
      marketplace: 'mercadolibre',
    },
  });
});

export default marketplace;
