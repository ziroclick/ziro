/**
 * Mobile User Flows - Tests críticos en viewport 550x2000
 * Simula comportamiento real del usuario en móvil
 */

import { test, expect } from '@playwright/test';

const ADMIN_URL = process.env.ADMIN_URL || 'http://localhost:3000';
const API_URL = process.env.API_URL || 'http://localhost:8787';

test.describe('Mobile User Flows - Critical Paths', () => {
  let authToken: string;

  test.beforeAll(async () => {
    // Login una vez para todos los tests
    const loginResponse = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@ziro.local',
        password: 'admin123'
      })
    });

    if (loginResponse.ok) {
      const data = await loginResponse.json() as { token: string };
      authToken = data.token;
    }
  });

  test('Mobile Login → Dashboard → Create Post Flow', async ({ page }) => {
    // Navegar a admin en móvil
    await page.goto(ADMIN_URL);
    
    // Verificar que el layout móvil se carga
    await expect(page.locator('body')).toHaveCSS('width', '550px');
    
    // Login (si no está autenticado)
    if (await page.locator('input[type="email"]').isVisible()) {
      await page.fill('input[type="email"]', 'admin@ziro.app');
      await page.fill('input[type="password"]', 'admin123');
      await page.click('button[type="submit"]');
      await page.waitForURL('**/dashboard');
    }

    // Dashboard móvil - verificar elementos críticos
    await expect(page.locator('h1')).toContainText('Dashboard');
    
    // Verificar que las stats cargan (no mockeadas)
    const statsCards = page.locator('[data-testid="stat-card"]');
    await expect(statsCards.first()).toBeVisible();
    
    // Navegación móvil - menú hamburguesa
    const menuButton = page.locator('[data-testid="mobile-menu-button"]');
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();
    }

    // Crear nuevo post
    await page.click('[data-testid="nav-posts"]');
    await page.click('[data-testid="create-post-button"]');
    
    // Formulario de post en móvil
    await page.fill('[data-testid="post-title"]', 'Test Mobile Post ' + Date.now());
    await page.fill('[data-testid="post-content"]', 'This is a test post created from mobile E2E test.');
    
    // Publicar post
    await page.click('[data-testid="publish-button"]');
    await page.waitForSelector('[data-testid="success-message"]');
    
    // Verificar que el post aparece en la lista
    await page.goto(`${ADMIN_URL}/posts`);
    await expect(page.locator('text=Test Mobile Post')).toBeVisible();
  });

  test('Mobile Media Upload Flow', async ({ page }) => {
    await page.goto(ADMIN_URL);
    
    // Autenticar usando localStorage para velocidad
    await page.evaluate(([token]) => {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('auth_token', token);
      }
    }, [authToken]);
    
    await page.reload();
    await page.waitForURL('**/dashboard');
    
    // Navegar a media
    await page.click('[data-testid="nav-media"]');
    
    // Upload de archivo en móvil
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'test-image.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake-image-data')
    });
    
    // Esperar upload
    await page.waitForSelector('[data-testid="upload-progress"]', { state: 'hidden' });
    
    // Verificar que la imagen aparece en la galería móvil
    await expect(page.locator('[data-testid="media-item"]')).toBeVisible();
  });

  test('Mobile Social Publishing Flow', async ({ page }) => {
    await page.goto(ADMIN_URL);
    await page.evaluate(([token]) => {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('auth_token', token);
      }
    }, [authToken]);
    await page.reload();
    
    // Crear post para social publishing
    await page.click('[data-testid="nav-posts"]');
    await page.click('[data-testid="create-post-button"]');
    await page.fill('[data-testid="post-title"]', 'Social Test Post');
    await page.fill('[data-testid="post-content"]', 'Content for social media testing');
    await page.click('[data-testid="save-draft-button"]');
    
    // Navegar a social publishing
    await page.click('[data-testid="nav-social"]');
    
    // Verificar que las plataformas sociales cargan
    await expect(page.locator('[data-testid="platform-selector"]')).toBeVisible();
    
    // Seleccionar Twitter y adaptar contenido
    await page.click('[data-testid="platform-twitter"]');
    await page.click('[data-testid="adapt-content-button"]');
    
    // Verificar adaptación móvil
    const adaptedContent = page.locator('[data-testid="adapted-content"]');
    await expect(adaptedContent).toBeVisible();
    await expect(adaptedContent).toContainText('...');
  });

  test('Mobile Analytics Dashboard', async ({ page }) => {
    await page.goto(ADMIN_URL);
    await page.evaluate(([token]) => {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('auth_token', token);
      }
    }, [authToken]);
    await page.reload();
    
    // Navegar a analytics
    await page.click('[data-testid="nav-analytics"]');
    
    // Esperar que carguen los datos
    await page.waitForSelector('[data-testid="overview-stats"]');
    
    // Verificar gráficos en móvil (responsivos)
    const charts = page.locator('[data-testid="chart"]');
    await expect(charts.first()).toBeVisible();
    
    // Verificar que los datos no están mockeados
    const pageviewsStat = page.locator('[data-testid="stat-pageviews"]');
    const statValue = await pageviewsStat.textContent();
    expect(statValue).not.toBe('0');
    expect(statValue).not.toBe('--');
  });

  test('Mobile Settings & Configuration', async ({ page }) => {
    await page.goto(ADMIN_URL);
    await page.evaluate(([token]) => {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('auth_token', token);
      }
    }, [authToken]);
    await page.reload();
    
    // Navegar a settings
    await page.click('[data-testid="nav-settings"]');
    
    // Verificar secciones de settings
    await expect(page.locator('[data-testid="general-settings"]')).toBeVisible();
    await expect(page.locator('[data-testid="seo-settings"]')).toBeVisible();
    
    // Cambiar configuración
    await page.fill('[data-testid="site-title"]', 'ZIRO Mobile Test');
    await page.click('[data-testid="save-settings-button"]');
    
    // Verificar guardado
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    
    // Recargar y verificar persistencia
    await page.reload();
    await expect(page.locator('[data-testid="site-title"]')).toHaveValue('ZIRO Mobile Test');
  });

  test('Mobile Error Handling', async ({ page }) => {
    // Probar endpoint que no existe
    const response = await page.goto(`${API_URL}/api/nonexistent`);
    expect(response?.status()).toBe(404);
    
    // Probar error de autenticación
    const authResponse = await page.evaluate(async (url) => {
      const resp = await fetch(`${url}/api/users`, {
        headers: { 'Authorization': 'Bearer invalid-token' }
      });
      return { status: resp.status, data: await resp.json() };
    }, [API_URL]);
    
    expect(authResponse.status).toBe(401);
    expect(authResponse.data.error).toBeDefined();
    
    // Probar error de validación
    const validationResponse = await page.evaluate(async (url) => {
      const resp = await fetch(`${url}/api/posts`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ title: '' }) // Título vacío
      });
      return { status: resp.status, data: await resp.json() };
    }, [API_URL]);
    
    expect(validationResponse.status).toBe(400);
    expect(validationResponse.data.error).toContain('title');
  });
});

test.describe('Mobile Performance & Responsiveness', () => {
  test('Mobile layout should be responsive', async ({ page }) => {
    await page.goto(ADMIN_URL);
    
    // Verificar viewport móvil
    const viewport = page.viewportSize();
    expect(viewport?.width).toBe(550);
    expect(viewport?.height).toBe(2000);
    
    // Verificar que no hay horizontal scroll
    const bodyWidth = await page.evaluate(() => {
      return typeof document !== 'undefined' ? document.body.scrollWidth : 0;
    });
    const clientWidth = await page.evaluate(() => {
      return typeof document !== 'undefined' ? document.body.clientWidth : 0;
    });
    expect(bodyWidth).toBe(clientWidth);
    
    // Verificar elementos móviles
    const mobileMenu = page.locator('[data-testid="mobile-menu-button"]');
    const desktopMenu = page.locator('[data-testid="desktop-menu"]');
    
    if (await mobileMenu.isVisible()) {
      expect(await desktopMenu.isVisible()).toBeFalsy();
    }
  });

  test('Mobile touch interactions', async ({ page }) => {
    await page.goto(ADMIN_URL);
    
    // Probar tap en elementos táctiles
    const button = page.locator('button').first();
    await button.tap();
    
    // Probar swipe gestures si existen
    const swipeable = page.locator('[data-testid="swipeable"]');
    if (await swipeable.isVisible()) {
      // Simular swipe con drag and drop
      await swipeable.hover();
      await page.mouse.down();
      await page.mouse.move(100, 0);
      await page.mouse.up();
    }
  });

  test('Mobile performance metrics', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto(ADMIN_URL);
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    // El mobile debería cargar en menos de 3 segundos
    expect(loadTime).toBeLessThan(3000);
    
    // Verificar Core Web Vitals básicos
    const metrics = await page.evaluate(() => {
      if (typeof performance !== 'undefined' && (performance as any).timing) {
        const timing = (performance as any).timing;
        return {
          domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
          loadComplete: timing.loadEventEnd - timing.navigationStart,
        };
      }
      return { domContentLoaded: 0, loadComplete: 0 };
    });
    
    expect(metrics.domContentLoaded).toBeLessThan(2000);
    expect(metrics.loadComplete).toBeLessThan(3000);
  });
});
