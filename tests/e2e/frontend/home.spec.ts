import { test, expect } from '@playwright/test';

test.describe('Frontend - Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('should display homepage', async ({ page }) => {
    await expect(page).toHaveTitle(/ZIRO/i);
  });

  test('should display hero section', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('should display navigation header', async ({ page }) => {
    await expect(page.getByRole('navigation')).toBeVisible();
    await expect(page.getByRole('link', { name: /blog/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /about/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /contact/i })).toBeVisible();
  });

  test('should have theme toggle', async ({ page }) => {
    await expect(page.getByRole('button', { name: /theme/i })).toBeVisible();
  });

  test('should display featured posts', async ({ page }) => {
    await expect(page.getByText(/recent posts/i)).toBeVisible();
  });

  test('should display footer', async ({ page }) => {
    await expect(page.locator('footer')).toBeVisible();
  });
});

test.describe('Frontend - Blog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/blog');
  });

  test('should display blog listing', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /blog/i })).toBeVisible();
  });

  test('should display search input', async ({ page }) => {
    await expect(page.getByPlaceholder(/search/i)).toBeVisible();
  });

  test('should display category filter', async ({ page }) => {
    await expect(page.getByText(/categories/i)).toBeVisible();
  });

  test('should display post cards', async ({ page }) => {
    const postCards = page.locator('article');
    await expect(postCards.first()).toBeVisible();
  });

  test('post cards should be clickable', async ({ page }) => {
    const firstPost = page.locator('article a').first();
    await expect(firstPost).toBeVisible();
  });
});

test.describe('Frontend - Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/search');
  });

  test('should display search page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /search/i })).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.getByPlaceholder(/search/i)).toBeVisible();
  });

  test('should show suggestions', async ({ page }) => {
    await expect(page.getByText(/start typing/i)).toBeVisible();
  });

  test('should search and display results', async ({ page }) => {
    await page.getByPlaceholder(/search/i).fill('ZIRO');
    // Wait for results
    await page.waitForTimeout(500);
    await expect(page.getByText(/results/i)).toBeVisible();
  });
});

test.describe('Frontend - About', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/about');
  });

  test('should display about page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /about/i })).toBeVisible();
  });

  test('should display team section or mission', async ({ page }) => {
    // About page should have some content
    await expect(page.locator('main')).toBeVisible();
  });
});

test.describe('Frontend - Contact', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/contact');
  });

  test('should display contact page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /contact/i })).toBeVisible();
  });

  test('should display contact form', async ({ page }) => {
    await expect(page.getByLabel(/name/i)).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/message/i)).toBeVisible();
  });

  test('should have submit button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /send/i })).toBeVisible();
  });
});

test.describe('Frontend - Error Pages', () => {
  test('should display 404 for non-existent page', async ({ page }) => {
    await page.goto('http://localhost:3000/non-existent-page-12345');
    await expect(page.getByText('404')).toBeVisible();
    await expect(page.getByText(/not found/i)).toBeVisible();
  });

  test('404 page should have go home link', async ({ page }) => {
    await page.goto('http://localhost:3000/non-existent-page-12345');
    await expect(page.getByRole('link', { name: /go home/i })).toBeVisible();
  });

  test('404 page should have go back button', async ({ page }) => {
    await page.goto('http://localhost:3000/non-existent-page-12345');
    await expect(page.getByRole('button', { name: /go back/i })).toBeVisible();
  });
});
