import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('User Signup Flow', () => {
  test('User Signs Up with Organization Details', async ({ page }) => {
    // Navigate to signup step 1 (organization details)
    await page.goto('/signup/organization');

    // Fill organization name
    await sentinel.fill(page.getByLabel('Organization Name'), 'TestOrg');

    // Validate auto-generated slug
    const slugInput = page.getByTestId('organization-slug');
    await expect(slugInput).toHaveValue('testorg');

    // Attempt to submit with empty organization name
    await sentinel.fill(page.getByLabel('Organization Name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Next' }));

    // Validate error message for empty organization name
    const errorMessage = page.getByText('Please enter organization details');
    await expect(errorMessage).toBeVisible();

    // Clear and fill valid organization name
    await sentinel.fill(page.getByLabel('Organization Name'), 'ValidOrg');
    await sentinel.click(page.getByRole('button', { name: 'Next' }));

    // Validate slug is auto-generated
    const generatedSlug = page.getByTestId('organization-slug');
    await expect(generatedSlug).toHaveValue('validorg');

    // Test edge case: user edits the auto-generated slug
    await sentinel.fill(page.getByTestId('organization-slug'), 'edited-slug');
    await sentinel.click(page.getByRole('button', { name: 'Next' }));

    // Validate slug is now manually edited
    const slugValue = page.getByTestId('organization-slug');
    await expect(slugValue).toHaveValue('edited-slug');
  });

  test('User Completes Account Creation', async ({ page }) => {
    // Navigate to signup step 2 (user details)
    await page.goto('/signup/user');

    // Fill required fields
    await sentinel.fill(page.getByLabel('Email'), 'user@example.com');
    await sentinel.fill(page.getByLabel('Password'), '123456');
    await sentinel.fill(page.getByLabel('Username'), 'testuser');

    // Validate form submission
    await sentinel.click(page.getByRole('button', { name: 'Sign Up' }));

    // Validate successful submission
    const successMessage = page.getByText('Account created successfully');
    await expect(successMessage).toBeVisible();

    // Test edge case: empty username (optional field)
    await sentinel.fill(page.getByLabel('Username'), '');
    await sentinel.click(page.getByRole('button', { name: 'Sign Up' }));

    // Validate form submission with empty username
    await expect(page.getByText('Account created successfully')).toBeVisible();

    // Test error case: invalid password (not 6 digits or not numeric)
    await sentinel.fill(page.getByLabel('Password'), '12345');
    await sentinel.click(page.getByRole('button', { name: 'Sign Up' }));

    // Validate error message for invalid password
    const passwordError = page.getByText('Password must be a 6-digit PIN');
    await expect(passwordError).toBeVisible();

    // Test error case: empty email
    await sentinel.fill(page.getByLabel('Email'), '');
    await sentinel.click(page.getByRole('button', { name: 'Sign Up' }));

    // Validate error message for empty email
    const emailError = page.getByText('Email is required');
    await expect(emailError).toBeVisible();
  });

  test('System Handles Signup Success', async ({ page }) => {
    // Navigate to signup step 2
    await page.goto('/signup/user');

    // Fill required fields
    await sentinel.fill(page.getByLabel('Email'), 'user@example.com');
    await sentinel.fill(page.getByLabel('Password'), '123456');
    await sentinel.fill(page.getByLabel('Username'), 'testuser');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Sign Up' }));

    // Validate successful signup and auto-login
    const welcomePage = page.getByText('Welcome to ZIRO CMS');
    await expect(welcomePage).toBeVisible();

    // Test API failure scenario
    // Mock API call to simulate failure
    await page.route('/platform/signup', async (route) => {
      route.abort();
    });

    // Attempt to submit again
    await sentinel.click(page.getByRole('button', { name: 'Sign Up' }));

    // Validate error message for API failure
    const apiErrorMessage = page.getByText('Signup failed. Please try again.');
    await expect(apiErrorMessage).toBeVisible();

    // Validate form state is preserved
    const emailInput = page.getByLabel('Email');
    await expect(emailInput).toHaveValue('user@example.com');

    // Test edge case: user already authenticated
    // Simulate authenticated user
    await page.evaluate(() => {
      localStorage.setItem('authToken', 'fake-token');
    });

    // Navigate to signup page
    await page.goto('/signup/organization');

    // Validate redirect to dashboard
    const dashboard = page.getByText('Dashboard');
    await expect(dashboard).toBeVisible();
  });
});