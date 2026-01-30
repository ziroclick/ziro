import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Domain Settings | ZIRO Admin', () => {

  test.use({ storageState: 'auth.json' });

  test('Add a Custom Domain', async ({ page }) => {
    await page.goto('/admin/domains');

    // Ensure user is authenticated
    await expect(page).toHaveURL('/admin/domains');

    // Fill domain name
    await sentinel.fill(page.getByLabel('Domain Name'), 'mysite.com');

    // Click Add button
    await sentinel.click(page.getByRole('button', { name: 'Add' }));

    // Verify domain is saved and DNS records displayed
    await expect(page.getByText('DNS records for mysite.com')).toBeVisible();

    // Verify toast notification
    await expect(page.getByText('Domain added successfully')).toBeVisible();
  });

  test('Add Custom Domain - Invalid Format', async ({ page }) => {
    await page.goto('/admin/domains');

    // Fill invalid domain
    await sentinel.fill(page.getByLabel('Domain Name'), 'invalid-domain');

    // Click Add button
    await sentinel.click(page.getByRole('button', { name: 'Add' }));

    // Verify error message
    await expect(page.getByText('Invalid domain format. Please enter a valid domain (e.g., mysite.com)')).toBeVisible();
  });

  test('Add Custom Domain - Already Exists', async ({ page }) => {
    await page.goto('/admin/domains');

    // Fill domain that already exists
    await sentinel.fill(page.getByLabel('Domain Name'), 'existing-domain.com');

    // Click Add button
    await sentinel.click(page.getByRole('button', { name: 'Add' }));

    // Verify error message
    await expect(page.getByText('Domain already exists')).toBeVisible();
  });

  test('Add Custom Domain - Empty Domain', async ({ page }) => {
    await page.goto('/admin/domains');

    // Click Add button without entering domain
    await sentinel.click(page.getByRole('button', { name: 'Add' }));

    // Verify validation error
    await expect(page.getByText('Domain is required')).toBeVisible();
  });

  test('Verify a Custom Domain', async ({ page }) => {
    await page.goto('/admin/domains');

    // Assume domain 'mysite.com' is already added (mocked state)
    await page.reload();

    // Click Verify Domain button
    await sentinel.click(page.getByRole('button', { name: 'Verify Domain' }));

    // Verify domain verification success
    await expect(page.getByText('Domain verified successfully')).toBeVisible();

    // Verify toast notification
    await expect(page.getByText('Domain verified')).toBeVisible();
  });

  test('Verify Custom Domain - DNS Misconfigured', async ({ page }) => {
    await page.goto('/admin/domains');

    // Assume domain 'mysite.com' is added
    await page.reload();

    // Click Verify Domain button
    await sentinel.click(page.getByRole('button', { name: 'Verify Domain' }));

    // Verify DNS error message
    await expect(page.getByText('DNS records not configured correctly')).toBeVisible();
  });

  test('Verify Custom Domain - No Domain Set', async ({ page }) => {
    await page.goto('/admin/domains');

    // Click Verify Domain button without domain set
    await sentinel.click(page.getByRole('button', { name: 'Verify Domain' }));

    // Verify "No domain to verify" message
    await expect(page.getByText('No domain to verify')).toBeVisible();
  });

  test('Remove a Custom Domain', async ({ page }) => {
    await page.goto('/admin/domains');

    // Assume domain 'mysite.com' is added
    await page.reload();

    // Click Remove Domain button
    await sentinel.click(page.getByRole('button', { name: 'Remove Domain' }));

    // Confirm modal appears
    await expect(page.getByText('Are you sure you want to remove this domain?')).toBeVisible();

    // Confirm removal
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    // Verify domain removed and reverted to default subdomain
    await expect(page.getByText('Default subdomain restored')).toBeVisible();

    // Verify toast notification
    await expect(page.getByText('Domain removed')).toBeVisible();
  });

  test('Remove Custom Domain - No Domain Set', async ({ page }) => {
    await page.goto('/admin/domains');

    // Click Remove Domain button without domain set
    await sentinel.click(page.getByRole('button', { name: 'Remove Domain' }));

    // Verify "No domain to remove" message
    await expect(page.getByText('No domain to remove')).toBeVisible();
  });

  test('Remove Custom Domain - Confirmation Modal', async ({ page }) => {
    await page.goto('/admin/domains');

    // Assume domain 'mysite.com' is added
    await page.reload();

    // Click Remove Domain button
    await sentinel.click(page.getByRole('button', { name: 'Remove Domain' }));

    // Confirm modal appears
    await expect(page.getByText('Are you sure you want to remove this domain?')).toBeVisible();
  });

  test('Network Error - Domain Status Load Failure', async ({ page }) => {
    await page.route('**/domains/status', route => {
      route.abort();
    });

    await page.goto('/admin/domains');

    // Verify network error message
    await expect(page.getByText('Failed to load domain status. Please try again later.')).toBeVisible();
  });

  test('Validation Error - Invalid Domain Format', async ({ page }) => {
    await page.goto('/admin/domains');

    // Fill invalid domain
    await sentinel.fill(page.getByLabel('Domain Name'), 'invalid-domain');

    // Click Add button
    await sentinel.click(page.getByRole('button', { name: 'Add' }));

    // Verify validation error
    await expect(page.getByText('Invalid domain format. Please enter a valid domain (e.g., mysite.com)')).toBeVisible();
  });

  test('Auth Error - User Not Logged In', async ({ page }) => {
    await page.goto('/admin/domains');

    // Verify redirected to login
    await expect(page).toHaveURL('/login');

    // Verify auth error message
    await expect(page.getByText('You must be logged in to manage domains')).toBeVisible();
  });

  test('Verification Error - Domain Verification Failure', async ({ page }) => {
    await page.route('**/domains/verify', route => {
      route.fulfill({ status: 400, json: { error: 'Domain verification failed' } });
    });

    await page.goto('/admin/domains');

    // Assume domain 'mysite.com' is added
    await page.reload();

    // Click Verify Domain button
    await sentinel.click(page.getByRole('button', { name: 'Verify Domain' }));

    // Verify verification error
    await expect(page.getByText('Domain verification failed. Please check your DNS records and try again')).toBeVisible();
  });

  test('Deletion Error - Domain Removal Failure', async ({ page }) => {
    await page.route('**/domains/remove', route => {
      route.abort();
    });

    await page.goto('/admin/domains');

    // Assume domain 'mysite.com' is added
    await page.reload();

    // Click Remove Domain button
    await sentinel.click(page.getByRole('button', { name: 'Remove Domain' }));

    // Confirm modal appears
    await expect(page.getByText('Are you sure you want to remove this domain?')).toBeVisible();

    // Confirm removal
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    // Verify deletion error
    await expect(page.getByText('Failed to remove domain. Please try again later')).toBeVisible();
  });
});