/**
 * ZIRO E2E Test Fixtures & Helpers
 * Reusable utilities for both Admin and Guest tests
 */
import { test as base, expect, Page } from '@playwright/test';

// ============================================================
// CUSTOM TEST FIXTURES
// ============================================================

interface TestFixtures {
  adminPage: Page;
  guestPage: Page;
}

export const test = base.extend<TestFixtures>({
  // Admin page with authentication
  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: 'tests/setup/.auth/admin.json',
      viewport: { width: 550, height: 2500 },
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  // Guest page without authentication
  guestPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      viewport: { width: 550, height: 2500 },
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Wait for page to be fully loaded
 */
export async function waitForPageLoad(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
}

/**
 * Login as admin user
 */
export async function loginAsAdmin(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByPlaceholder(/email/i).fill('admin@ziro.local');
  await page.getByPlaceholder(/password/i).fill('admin123');
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL('/', { timeout: 15000 });
}

/**
 * Create a new post via UI
 */
export async function createPost(
  page: Page,
  title: string,
  content?: string
): Promise<void> {
  await page.goto('/posts/new');
  await page.getByPlaceholder(/post title/i).fill(title);
  if (content) {
    await page.getByPlaceholder(/start writing/i).fill(content);
  }
  await page.getByRole('button', { name: /save/i }).click();
}

/**
 * Navigate to admin section
 */
export async function goToAdminSection(
  page: Page,
  section: 'dashboard' | 'posts' | 'pages' | 'media' | 'comments' | 'settings' | 'users'
): Promise<void> {
  const paths = {
    dashboard: '/',
    posts: '/posts',
    pages: '/pages',
    media: '/media',
    comments: '/comments',
    settings: '/settings',
    users: '/users',
  } as const;
  await page.goto(paths[section]);
  await waitForPageLoad(page);
}

/**
 * Check if element is visible with retry
 */
export async function isVisibleWithRetry(
  page: Page,
  selector: string,
  timeout = 5000
): Promise<boolean> {
  try {
    await page.locator(selector).waitFor({ state: 'visible', timeout });
    return true;
  } catch (_error) {
    return false;
  }
}

/**
 * Get toast message text
 */
export async function getToastMessage(page: Page): Promise<string | null> {
  const toast = page.locator('[class*="toast"], [role="alert"]');
  if (await toast.count() > 0) {
    return await toast.first().textContent();
  }
  return null;
}

/**
 * Fill and submit contact form
 */
export async function fillContactForm(
  page: Page,
  data: { name: string; email: string; message: string }
): Promise<void> {
  await page.getByLabel(/name/i).fill(data.name);
  await page.getByLabel(/email/i).fill(data.email);
  await page.getByLabel(/message/i).fill(data.message);
  await page.getByRole('button', { name: /send|submit/i }).click();
}

/**
 * Search in blog/posts
 */
export async function searchPosts(page: Page, query: string): Promise<void> {
  await page.getByPlaceholder(/search/i).fill(query);
  await page.waitForTimeout(500); // Debounce
}

/**
 * Filter by category
 */
export async function filterByCategory(
  page: Page,
  category: string
): Promise<void> {
  await page.getByRole('button', { name: new RegExp(category, 'i') }).click();
  await page.waitForTimeout(300);
}

/**
 * Change language via switcher
 */
export async function changeLanguage(
  page: Page,
  langCode: 'en' | 'es' | 'fr'
): Promise<void> {
  const flags: Record<string, string> = {
    en: '🇬🇧',
    es: '🇪🇸',
    fr: '🇫🇷',
  };
  const flag = flags[langCode];
  if (flag) {
    const langButton = page.locator('button').filter({ hasText: flag });
    if (await langButton.count() > 0) {
      await langButton.click();
      await page.waitForTimeout(500);
    }
  }
}

/**
 * Check page performance metrics
 * Measures load time using simple timing approach
 */
export async function checkPagePerformance(
  page: Page,
  url: string
): Promise<{ loadTime: number }> {
  const start = Date.now();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const loadTime = Date.now() - start;
  return { loadTime };
}

/**
 * Take screenshot with timestamp
 */
export async function takeTimestampedScreenshot(
  page: Page,
  name: string
): Promise<void> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  await page.screenshot({ path: `reports/qa/screenshots/${name}-${timestamp}.png` });
}

/**
 * Check if mobile menu is needed
 */
export async function isMobileMenuVisible(page: Page): Promise<boolean> {
  const menuButton = page.getByRole('button', { name: /menu/i });
  return await menuButton.isVisible();
}

/**
 * Open mobile menu if needed
 */
export async function openMobileMenu(page: Page): Promise<void> {
  const menuButton = page.getByRole('button', { name: /menu/i });
  if (await menuButton.isVisible()) {
    await menuButton.click();
    await page.waitForTimeout(300);
  }
}

// ============================================================
// TEST DATA FACTORIES
// ============================================================

export const testData = {
  posts: {
    valid: {
      title: 'Test Post Title',
      content: 'This is test content for the post.',
      excerpt: 'Test excerpt',
    },
    draft: {
      title: 'Draft Post',
      content: 'Draft content',
      status: 'draft',
    },
  },

  users: {
    admin: {
      email: 'admin@ziro.local',
      password: 'admin123',
      name: 'Admin User',
    },
    editor: {
      email: 'editor@ziro.local',
      password: 'editor123',
      name: 'Editor User',
    },
  },

  contact: {
    valid: {
      name: 'Test User',
      email: 'test@example.com',
      message: 'This is a test message from automated tests.',
    },
    invalid: {
      name: '',
      email: 'invalid-email',
      message: '',
    },
  },

  categories: ['Tutorial', 'Technology', 'SEO', 'i18n', 'Migration'],

  languages: [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
  ],
};

// Re-export expect for convenience
export { expect };
