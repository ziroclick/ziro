import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Billing Settings', () => {

  test.use({ storageState: 'auth.json' });

  test('View Current Subscription Plan', async ({ page }) => {
    await page.goto('/settings/billing');

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Check if subscription data is available
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    const price = await page.locator('[data-testid="plan-price"]').textContent();
    const status = await page.locator('[data-testid="subscription-status"]').textContent();

    expect(planName).not.toBe('');
    expect(price).not.toBe('');
    expect(status).not.toBe('');

    // Verify free plan edge case
    if (planName?.toLowerCase().includes('free')) {
      const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
      await expect(upgradeButton).toBeVisible();
    }
  });

  test('Upgrade to a New Plan', async ({ page }) => {
    await page.goto('/settings/billing');

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Check if user is on a plan that can be upgraded
    const currentPlan = await page.locator('[data-testid="plan-name"]').textContent();
    if (currentPlan?.toLowerCase().includes('free') || currentPlan?.toLowerCase().includes('basic')) {
      // Click Upgrade button
      await sentinel.click(page.getByRole('button', { name: 'Upgrade' }));

      // Verify redirect to Stripe checkout
      await expect(page).toHaveURL(/checkout\.stripe\.com/);

      // Simulate successful checkout
      await page.goto('/settings/billing');

      // Verify user remains on billing page
      await expect(page.getByText('You are now on the upgraded plan')).toBeVisible();
    } else {
      // User is on highest plan
      const message = await page.locator('[data-testid="upgrade-message"]').textContent();
      expect(message).toBe('You\'re on the highest plan available');
    }
  });

  test('Manage Subscription via Customer Portal', async ({ page }) => {
    await page.goto('/settings/billing');

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Check if user has an active subscription
    const subscriptionStatus = await page.locator('[data-testid="subscription-status"]').textContent();
    if (subscriptionStatus?.toLowerCase().includes('active') || subscriptionStatus?.toLowerCase().includes('trialing')) {
      // Click Manage Billing button
      await sentinel.click(page.getByRole('button', { name: 'Manage Billing' }));

      // Verify redirect to Stripe customer portal
      await expect(page).toHaveURL(/customer\.stripe\.com/);
    } else {
      // No active subscription
      const errorMessage = await page.locator('[data-testid="no-subscription-error"]').textContent();
      expect(errorMessage).toBe('No active subscription found');
    }
  });

  test('Handle Network Error - Subscription Data Fails to Load', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock network error for subscription data
    await page.route('/tenant/me', route => {
      route.abort('network error');
    });

    // Wait for error state
    await page.waitForSelector('[data-testid="subscription-error"]', { state: 'visible' });

    // Verify fallback message and refresh button
    const errorMessage = await page.locator('[data-testid="subscription-error"]').textContent();
    expect(errorMessage).toBe('Subscription data not available');

    const refreshButton = page.getByRole('button', { name: 'Refresh' });
    await expect(refreshButton).toBeVisible();
  });

  test('Handle Stripe Checkout Failure', async ({ page }) => {
    await page.goto('/settings/billing');

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Mock Stripe checkout failure
    await page.route('/stripe/checkout', route => {
      route.abort('internal server error');
    });

    // Click Upgrade button
    await sentinel.click(page.getByRole('button', { name: 'Upgrade' }));

    // Verify error toast
    const toast = page.locator('[data-testid="toast-error"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Stripe error occurred');

    // Verify user remains on current page
    await expect(page).toHaveURL('/settings/billing');
  });

  test('Handle No Active Subscription', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock no active subscription
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'canceled',
          stripe_customer_id: null
        }
      });
    });

    // Wait for empty state
    await page.waitForSelector('[data-testid="no-subscription-empty-state"]', { state: 'visible' });

    // Verify "You don't have an active subscription" message
    const emptyStateMessage = await page.locator('[data-testid="no-subscription-empty-state"]').textContent();
    expect(emptyStateMessage).toBe('You don\'t have an active subscription');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Invalid Plan Selection', async ({ page }) => {
    await page.goto('/settings/billing');

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Mock invalid plan selection
    await page.route('/stripe/plans', route => {
      route.fulfill({
        json: [
          { id: 'invalid-plan-id', name: 'Invalid Plan', price: 0, features: [] }
        ]
      });
    });

    // Verify validation error toast
    const toast = page.locator('[data-testid="toast-error"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Invalid plan selection');
  });

  test('Handle Auth Error - Redirect to Login', async ({ page }) => {
    // Mock unauthenticated state
    await page.route('/tenant/me', route => {
      route.abort('unauthorized');
    });

    // Navigate to billing settings
    await page.goto('/settings/billing');

    // Verify redirect to login
    await expect(page).toHaveURL('/login');
  });

  test('Handle Empty State - No Subscription Data', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock empty subscription data
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'inactive',
          stripe_customer_id: null,
          plan: null
        }
      });
    });

    // Wait for empty state
    await page.waitForSelector('[data-testid="no-subscription-empty-state"]', { state: 'visible' });

    // Verify "You don't have an active subscription" message
    const emptyStateMessage = await page.locator('[data-testid="no-subscription-empty-state"]').textContent();
    expect(emptyStateMessage).toBe('You don\'t have an active subscription');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Trial Warning', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock trial subscription
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'trialing',
          stripe_customer_id: 'cus_123',
          plan: 'trial-plan'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify trial warning
    const trialWarning = page.locator('[data-testid="trial-warning"]').textContent();
    expect(trialWarning).toContain('Changes may affect your trial period');
  });

  test('Handle Loading States', async ({ page }) => {
    await page.goto('/settings/billing');

    // Verify loading state
    await expect(page.locator('[data-testid="subscription-loading"]')).toBeVisible();

    // Wait for data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify data is displayed
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).not.toBe('');
  });

  test('Handle Edge Case - User on Free Plan', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock free plan
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: 'cus_123',
          plan: 'free'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify free plan UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Free');

    // Verify limited features
    const features = await page.locator('[data-testid="plan-features"]').textContent();
    expect(features).toContain('Basic features');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - User on Highest Plan', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock highest plan
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: 'cus_123',
          plan: 'premium-highest'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify "You're on the highest plan available" message
    const message = await page.locator('[data-testid="upgrade-message"]').textContent();
    expect(message).toBe('You\'re on the highest plan available');
  });

  test('Handle Edge Case - User on Trial', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock trial plan
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'trialing',
          stripe_customer_id: 'cus_123',
          plan: 'trial-plan'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify trial warning
    const trialWarning = page.locator('[data-testid="trial-warning"]').textContent();
    expect(trialWarning).toContain('Changes may affect your trial period');
  });

  test('Handle Edge Case - No Stripe Customer ID', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock no stripe customer ID
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: null,
          plan: 'basic'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify fallback UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Basic');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - Invalid Plan ID', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock invalid plan ID
    await page.route('/stripe/plans', route => {
      route.fulfill({
        json: [
          { id: 'invalid-plan-id', name: 'Invalid Plan', price: 0, features: [] }
        ]
      });
    });

    // Verify validation error toast
    const toast = page.locator('[data-testid="toast-error"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Invalid plan selection');
  });

  test('Handle Edge Case - No Subscription Status', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock no subscription status
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: null,
          stripe_customer_id: 'cus_123',
          plan: 'basic'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify fallback UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Basic');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - Empty Subscription Data', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock empty subscription data
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: '',
          stripe_customer_id: '',
          plan: ''
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify empty state
    const emptyStateMessage = await page.locator('[data-testid="no-subscription-empty-state"]').textContent();
    expect(emptyStateMessage).toBe('You don\'t have an active subscription');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - Invalid Subscription Status', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock invalid subscription status
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'invalid-status',
          stripe_customer_id: 'cus_123',
          plan: 'basic'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify fallback UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Basic');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - No Plan Data', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock no plan data
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: 'cus_123',
          plan: null
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify fallback UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Basic');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - Invalid Plan Name', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock invalid plan name
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: 'cus_123',
          plan: 'invalid-plan-name'
        }
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify fallback UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Basic');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - Invalid Plan Price', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock invalid plan price
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: 'cus_123',
          plan: 'basic'
        }
      });
    });

    // Mock invalid plan price
    await page.route('/stripe/plans', route => {
      route.fulfill({
        json: [
          { id: 'basic', name: 'Basic', price: null, features: [] }
        ]
      });
    });

    // Wait for subscription data to load
    await page.waitForSelector('[data-testid="subscription-loading"]', { state: 'hidden' });

    // Verify fallback UI
    const planName = await page.locator('[data-testid="plan-name"]').textContent();
    expect(planName).toBe('Basic');

    // Verify Upgrade button
    const upgradeButton = page.getByRole('button', { name: 'Upgrade' });
    await expect(upgradeButton).toBeVisible();
  });

  test('Handle Edge Case - Invalid Plan Features', async ({ page }) => {
    await page.goto('/settings/billing');

    // Mock invalid plan features
    await page.route('/tenant/me', route => {
      route.fulfill({
        json: {
          subscription_status: 'active',
          stripe_customer_id: 'cus_123',
          plan: 'basic'
        }
      });
    });

    // Mock invalid plan features
    await page.route('/stripe/plans', route => {
      route.fulfill({
        json: [
          { id: 'basic', name: 'Basic', price: 0, features: null }