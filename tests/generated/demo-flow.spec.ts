// @ts-nocheck
import { test, expect } from '@playwright/test';

// Run tests serially as they depend on each other (User Creation -> Blog Post -> Public View)
// test.describe.configure({ mode: 'serial' });

test.describe('E2E Demo Flow', () => {

  test.beforeEach(async ({ page }) => {
    // Bypass rate limits
    await page.setExtraHTTPHeaders({
      'x-e2e-test': 'true'
    });
    // Log browser errors
    page.on('console', msg => console.log(`BROWSER LOG: ${msg.text()}`));
    page.on('pageerror', err => console.log(`BROWSER ERROR: ${err.message}`));
  });

  test('Admin Creates Demo User', async ({ page }) => {
    // Login as admin
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill('admin@ziro.local');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('/');

    // Navigate to Users page
    await page.goto('/admin/users');
    await page.waitForURL('/admin/users');

    // Wait for hydration
    await page.waitForTimeout(2000);

    // Click Add User (handle potential multiple buttons or icon spacing)
    await page.getByText('Add User').first().click({ force: true });

    // specific wait for modal
    await page.waitForSelector('text=Add New User');

    // Fill form (Using placeholders or precise labels)
    await page.getByPlaceholder('Full name').fill('Demo User');
    await page.getByPlaceholder('email@example.com').fill('demo.user@ziro.click');
    await page.locator('#user-role').selectOption('editor');

    // Create
    await page.getByRole('button', { name: 'Create User' }).click();

    // Verify user creation
    await page.waitForSelector('text=demo.user@ziro.click');

    // In a real scenario, we'd extract the PIN from the modal via clipboard or UI, 
    // but for this demo we assume success if the user appears in the list.
    console.log('Demo User Created');
  });

  test('Admin Creates Blog Post', async ({ page }) => {
    // Login as admin
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill('admin@ziro.local');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('/');

    // Navigate to Posts page
    await page.goto('/admin/posts');
    await page.getByRole('link', { name: 'New Post' }).click();

    // Fill post form
    // Note: Assuming specific selectors for the post editor based on common patterns
    await page.getByPlaceholder('Enter post title...').fill('Sentinel Demo Post');

    // For content, it might be a rich text editor or textarea. Using generic fallback.
    // If it's a Tiptap/ProseMirror editor, we might need a specific locator.
    // Let's assume a simple textarea for now or try to find by label "Content"
    try {
      await page.locator('.ProseMirror').fill('This is the demo content for Sentinel.');
    } catch (e) {
      await page.getByRole('textbox', { name: 'Content' }).fill('This is the demo content for Sentinel.');
    }

    // Publish
    await page.getByRole('button', { name: 'Publish' }).click();

    // Verify post is published
    await page.waitForSelector('text=Sentinel Demo Post');
    console.log('Post Published');
  });

  test('Public User Views Post', async ({ page }) => {
    // Navigate to public blog
    await page.goto('/blog');

    // Search for the post (using placeholder as label didn't exist)
    await page.getByPlaceholder('Search articles...').fill('Sentinel Demo Post');
    // Using simple wait instead of press Enter if search is real-time, or press Enter if needed. 
    // The code showed a search input but no form submit, usually real-time or Enter.
    // Let's press Enter to be safe.
    await page.keyboard.press('Enter');

    // Verify post card appears
    await page.waitForSelector('text=Sentinel Demo Post');

    // Click the card to view full article
    await page.getByText('Sentinel Demo Post').click();

    // Verify content matches
    await page.waitForSelector('text=This is the demo content for Sentinel.');

    // Validate we're on the post page
    const url = page.url();
    expect(url).toContain('/blog/');
    expect(url).toContain('sentinel-demo-post');
  });
});