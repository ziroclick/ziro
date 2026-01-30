/**
 * API Health Check - Valida que todas las rutas estén montadas
 * Ejecuta antes que los tests E2E para detectar problemas de configuración
 */

import { test, expect } from '@playwright/test';

const API_URL = process.env.API_URL || 'http://localhost:8787';

// Lista completa de endpoints que deberían existir
const EXPECTED_ENDPOINTS = [
  // Core CMS - 100% funcional
  { method: 'GET', path: '/api/auth/me', auth: true },
  { method: 'GET', path: '/api/posts', auth: false },
  { method: 'GET', path: '/api/posts?type=page', auth: false },
  { method: 'GET', path: '/api/media', auth: true },
  { method: 'GET', path: '/api/categories', auth: false },
  { method: 'GET', path: '/api/tags', auth: false },
  { method: 'GET', path: '/api/comments', auth: false },
  { method: 'GET', path: '/api/users', auth: true },
  { method: 'GET', path: '/api/events', auth: false },
  { method: 'GET', path: '/api/products', auth: false },
  { method: 'GET', path: '/api/search?q=test', auth: false },
  { method: 'GET', path: '/api/locales', auth: false },
  
  // Enterprise - Parcialmente funcional
  { method: 'GET', path: '/api/analytics/dashboard/overview', auth: true },
  { method: 'GET', path: '/api/newsletter/admin/subscribers', auth: true },
  { method: 'GET', path: '/api/social-posts/specs', auth: false },
  { method: 'GET', path: '/api/social-posts/post/test-id', auth: false },
  
  // Tools - Parcialmente funcional
  { method: 'GET', path: '/api/import/jobs', auth: true },
  { method: 'GET', path: '/api/import/status/test-job', auth: true },
  { method: 'GET', path: '/api/options', auth: false },
  { method: 'GET', path: '/api/sitemap.xml', auth: false },
];

test.describe('API Health Check - Route Validation', () => {
  let authToken: string;

  test.beforeAll(async () => {
    // Obtener token de autenticación para endpoints protegidos
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ziro.local',
        password: 'admin123'
      })
    });
    
    if (response.ok) {
      const data = await response.json() as { token: string };
      authToken = data.token;
    }
  });

  test('All expected endpoints should respond (not 404)', async () => {
    const results: Array<{
      endpoint: string;
      status: number;
      success: boolean;
      error?: string;
    }> = [];

    for (const endpoint of EXPECTED_ENDPOINTS) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        if (endpoint.auth && authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }

        const response = await fetch(`${API_URL}${endpoint.path}`, {
          method: endpoint.method,
          headers,
        });

        const success = response.status !== 404;
        
        results.push({
          endpoint: `${endpoint.method} ${endpoint.path}`,
          status: response.status,
          success,
          error: success ? undefined : `Route not mounted (404)`
        } as {
          endpoint: string;
          status: number;
          success: boolean;
          error?: string;
        });

        // Si falla un endpoint crítico, lo reportamos inmediatamente
        if (!success) {
          console.error(`❌ ${endpoint.method} ${endpoint.path} -> ${response.status}`);
        } else {
          console.log(`✅ ${endpoint.method} ${endpoint.path} -> ${response.status}`);
        }

      } catch (error) {
        results.push({
          endpoint: `${endpoint.method} ${endpoint.path}`,
          status: 0,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        console.error(`❌ ${endpoint.method} ${endpoint.path} -> ERROR: ${error}`);
      }
    }

    // Calcular tasa de éxito
    const successCount = results.filter(r => r.success).length;
    const successRate = (successCount / results.length * 100).toFixed(1);

    console.log(`\n📊 API Health Summary: ${successCount}/${results.length} (${successRate}%) endpoints reachable`);

    // Mostrar endpoints fallidos
    const failed = results.filter(r => !r.success);
    if (failed.length > 0) {
      console.log('\n❌ Failed endpoints:');
      failed.forEach(f => {
        console.log(`   ${f.endpoint} -> ${f.error || f.status}`);
      });
    }

    // Assert que al menos el 80% de los endpoints funcionen
    expect(successCount).toBeGreaterThan(results.length * 0.8);

    // Si hay endpoints críticos caídos, mostrarlos claramente
    const criticalFailures = failed.filter(f => 
      f.endpoint.includes('/api/auth/') || 
      f.endpoint.includes('/api/posts') ||
      f.endpoint.includes('/api/media')
    );

    if (criticalFailures.length > 0) {
      console.log('\n🚨 CRITICAL: Core CMS endpoints failing!');
      criticalFailures.forEach(f => {
        console.log(`   ${f.endpoint}`);
      });
    }

    expect(criticalFailures.length).toBe(0);
  });

  test('API should respond with proper JSON format', async () => {
    const endpointsToTest = [
      '/api/posts',
      '/api/categories', 
      '/api/tags',
      '/api/search?q=test'
    ];

    for (const path of endpointsToTest) {
      const response = await fetch(`${API_URL}${path}`);
      
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        expect(contentType).toContain('application/json');
        
        const data = await response.json();
        expect(data).toBeDefined();
        expect(typeof data).toBe('object');
      }
    }
  });

  test('CORS headers should be properly configured', async () => {
    const response = await fetch(`${API_URL}/api/posts`, {
      headers: { Origin: 'http://localhost:3000' }
    });

    if (response.ok) {
      const corsHeader = response.headers.get('access-control-allow-origin');
      expect(corsHeader).toBeTruthy();
    }
  });
});
