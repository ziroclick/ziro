import { test, expect } from '@playwright/test';

test.describe('Users Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/users');
  });

  test('should display users page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
    await expect(page.getByText('Manage your team and permissions')).toBeVisible();
  });

  test('should have Add User button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /add user/i })).toBeVisible();
  });

  test('should display role filter tabs', async ({ page }) => {
    await expect(page.getByRole('button', { name: /all users/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /admin/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /editor/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /author/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /viewer/i })).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.getByPlaceholder(/search users/i)).toBeVisible();
  });

  test('should display user cards in grid', async ({ page }) => {
    await expect(page.locator('.glass-card').first()).toBeVisible();
  });

  test('should show user role badges', async ({ page }) => {
    // At least one role badge should be visible
    const roleBadge = page.locator('text=/admin|editor|author|viewer/i').first();
    await expect(roleBadge).toBeVisible();
  });

  test('should open Add User modal', async ({ page }) => {
    await page.getByRole('button', { name: /add user/i }).click();
    await expect(page.getByText('Add New User')).toBeVisible();
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Role')).toBeVisible();
  });

  test('should close modal on cancel', async ({ page }) => {
    await page.getByRole('button', { name: /add user/i }).click();
    await page.getByRole('button', { name: /cancel/i }).click();
    await expect(page.getByText('Add New User')).not.toBeVisible();
  });

  test('should filter users by role', async ({ page }) => {
    await page.getByRole('button', { name: /admin/i }).click();
    // Should filter to show only admins
  });
});
