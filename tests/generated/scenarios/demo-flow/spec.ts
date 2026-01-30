import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('E2E Demo Flow', () => {

  test('Admin Creates Demo User', async ({ page }) => {
    // Login as Admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@ziro.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to Users page
    await page.goto('/admin/users');
    await sentinel.click(page.getByRole('button', { name: 'Add User' }));

    // Fill the form
    await sentinel.fill(page.getByLabel('Email'), 'demo.user@ziro.click');
    await sentinel.selectOption(page.getByLabel('Role'), 'Editor');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Store auto-generated password/PIN (assuming it's displayed or accessible)
    const passwordLocator = page.getByText(/Password: \w+/);
    const passwordText = await passwordLocator.textContent();
    const password = passwordText?.split('Password: ')[1];
    expect(password).toBeTruthy();
    // Store password for later use (you may want to persist it in a test context or global state)
    // For now, we'll just log it for verification
    console.log('Generated Password/PIN:', password);
  });

  test('Admin Creates Blog Post', async ({ page }) => {
    // Login as Admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@ziro.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to Posts page
    await page.goto('/admin/posts');
    await sentinel.click(page.getByRole('link', { name: 'New Post' }));

    // Fill the post form
    await sentinel.fill(page.getByLabel('Title'), 'Sentinel Demo Post');
    // Assuming there's a content editor, we'll assume it's handled by a textarea or rich editor
    // For simplicity, we'll assume a basic textarea or use a placeholder
    await sentinel.fill(page.getByLabel('Content'), 'This is the content for the Sentinel Demo Post.');
    await sentinel.selectOption(page.getByLabel('Status'), 'Published');
    await sentinel.click(page.getByRole('button', { name: 'Publish' }));

    // Note the post URL/Slug
    const slugLocator = page.getByText(/\/blog\/\w+/);
    const slug = await slugLocator.textContent();
    expect(slug).toBeTruthy();
    console.log('Post URL/Slug:', slug);
  });

  test('Public User Views Post', async ({ page }) => {
    // Navigate to public blog page
    await page.goto('/blog');

    // Search for the post
    await page.getByLabel('Search').fill('Sentinel Demo Post');
    await page.getByLabel('Search').press('Enter');

    // Wait for the post card to appear and click it
    const postCard = page.getByRole('article', { name: 'Sentinel Demo Post' });
    await expect(postCard).toBeVisible();
    await postCard.click();

    // Verify the content matches what was entered by the admin
    const articleTitle = await page.getByRole('heading', { level: 1 }).textContent();
    const articleContent = await page.getByText('This is the content for the Sentinel Demo Post.').textContent();

    expect(articleTitle).toBe('Sentinel Demo Post');
    expect(articleContent).toBe('This is the content for the Sentinel Demo Post.');
  });
});