import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login page with GLASS design', async ({ page }) => {
    // Check GLASS card exists
    await expect(page.locator('.glass-card')).toBeVisible();
    
    // Check logo and branding
    await expect(page.getByText('ZIRO CMS')).toBeVisible();
    await expect(page.getByText('Sign in to your account')).toBeVisible();
    
    // Check form elements
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
  });

  test('should show password toggle', async ({ page }) => {
    const passwordInput = page.getByLabel('Password');
    await expect(passwordInput).toHaveAttribute('type', 'password');
    
    // Toggle password visibility
    await page.getByRole('button', { name: /toggle password/i }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
  });

  test('should show validation error for empty fields', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).click();
    
    await expect(page.getByText(/please enter your email/i)).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.getByLabel('Email').fill('invalid@test.com');
    await page.getByLabel('Password').fill('wrongpassword');
    await page.getByRole('button', { name: /sign in/i }).click();
    
    await expect(page.getByText(/invalid email or password/i)).toBeVisible();
  });

  test('should have forgot password link', async ({ page }) => {
    await expect(page.getByRole('link', { name: /forgot password/i })).toBeVisible();
  });

  test('should have remember me checkbox', async ({ page }) => {
    await expect(page.getByLabel(/remember me/i)).toBeVisible();
  });
});
