import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Users Management', () => {

  test.beforeEach(async ({ page }) => {
    // Setup: Login as admin user (assuming login is handled elsewhere)
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));
    await page.waitForURL('/dashboard');
  });

  test('Create a New User', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Open create user form
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Fill form with valid data
    await sentinel.fill(page.getByLabel('User Name'), 'John Doe');
    await sentinel.fill(page.getByLabel('Email'), 'john.doe@example.com');
    await sentinel.selectOption(page.getByLabel('Role'), 'viewer');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Verify user is created
    await page.waitForSelector('[data-testid=user-row]:has-text("John Doe")');
    await expect(page.getByText('User created successfully')).toBeVisible();

    // Verify temporary PIN is displayed
    await expect(page.getByText(/Temporary PIN: \d{6}/)).toBeVisible();
  });

  test('Create User with Validation Errors', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Open create user form
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Test missing name
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('Name and email are required')).toBeVisible();

    // Fill name, leave email empty
    await sentinel.fill(page.getByLabel('User Name'), 'Jane Doe');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('Name and email are required')).toBeVisible();

    // Fill email, leave name empty
    await sentinel.fill(page.getByLabel('User Name'), '');
    await sentinel.fill(page.getByLabel('Email'), 'jane.doe@example.com');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('Name and email are required')).toBeVisible();

    // Test invalid email format
    await sentinel.fill(page.getByLabel('User Name'), 'Jane Doe');
    await sentinel.fill(page.getByLabel('Email'), 'invalid-email');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();

    // Test duplicate email
    await sentinel.fill(page.getByLabel('Email'), 'existing@example.com');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('User with this email already exists')).toBeVisible();
  });

  test('Edit an Existing User', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Wait for users to load
    await page.waitForSelector('[data-testid=user-row]');

    // Get first user
    const userRow = page.getByTestId('user-row');
    await userRow.click();
    await page.waitForSelector('[data-testid=user-edit-modal]');

    // Fill edit form
    await sentinel.fill(page.getByLabel('User Name'), 'Updated Name');
    await sentinel.selectOption(page.getByLabel('Role'), 'editor');

    // Save changes
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Verify changes are saved
    await page.waitForSelector('[data-testid=user-row]:has-text("Updated Name")');
    await expect(page.getByText('User updated successfully')).toBeVisible();

    // Test failure case
    await sentinel.fill(page.getByLabel('User Name'), 'Invalid User');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));
    await expect(page.getByText('Failed to update user')).toBeVisible();
  });

  test('Delete a User', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Wait for users to load
    await page.waitForSelector('[data-testid=user-row]');

    // Get first user
    const userRow = page.getByTestId('user-row');
    await userRow.click();
    await page.waitForSelector('[data-testid=user-delete-button]');

    // Open delete modal
    await sentinel.click(page.getByRole('button', { name: 'Delete User' }));

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));

    // Verify user is deleted
    await page.waitForSelector('[data-testid=user-row]:not(:has-text("John Doe"))');
    await expect(page.getByText('User deleted successfully')).toBeVisible();

    // Test failure case
    await sentinel.click(page.getByRole('button', { name: 'Delete User' }));
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));
    await expect(page.getByText('Failed to delete user')).toBeVisible();
  });

  test('Search and Filter Users', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Test search functionality
    await sentinel.fill(page.getByLabel('Search Users'), 'john');
    await page.waitForSelector('[data-testid=user-row]:has-text("John")');

    // Test filter by role
    await page.getByLabel('Role Filter').click();
    await page.getByText('editor').click();
    await page.waitForSelector('[data-testid=user-row]:has-text("editor")');

    // Test "All" filter
    await page.getByLabel('Role Filter').click();
    await page.getByText('All').click();
    await page.waitForSelector('[data-testid=user-row]');
  });

  test('View User Details', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Wait for users to load
    await page.waitForSelector('[data-testid=user-row]');

    // Get first user
    const userRow = page.getByTestId('user-row');
    await userRow.click();
    await page.waitForSelector('[data-testid=user-details-modal]');

    // Verify user details are displayed
    await expect(page.getByText('Name: John Doe')).toBeVisible();
    await expect(page.getByText('Email: john.doe@example.com')).toBeVisible();
    await expect(page.getByText('Role: viewer')).toBeVisible();
    await expect(page.getByText('Created:')).toBeVisible();

    // Test platform admin highlighting
    await page.getByLabel('Role Filter').click();
    await page.getByText('platform_admin').click();
    await page.waitForSelector('[data-testid=user-row]:has-text("platform_admin")');
    await expect(page.getByTestId('user-row')).toHaveCSS('background-color', 'rgb(255, 200, 200)');
  });

  test('Handle Network Errors', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Mock API failure
    await page.route('/api/users', route => {
      route.abort();
    });

    // Attempt to load users
    await page.reload();

    // Verify error message
    await expect(page.getByText('Failed to load users')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('Handle Validation Errors', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Open create user form
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Test missing name
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('Name and email are required')).toBeVisible();

    // Test invalid email
    await sentinel.fill(page.getByLabel('User Name'), 'Jane Doe');
    await sentinel.fill(page.getByLabel('Email'), 'invalid-email');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();
  });

  test('Handle Authentication Errors', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Simulate unauthorized access
    await page.route('**', route => {
      if (route.request.url().includes('/api/users')) {
        route.fulfill({
          status: 403,
          body: JSON.stringify({ error: 'Forbidden' }),
        });
      } else {
        route.continue();
      }
    });

    // Attempt to perform user action
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Verify error message
    await expect(page.getByText('You don\'t have permission to perform this action')).toBeVisible();
  });

  test('Handle Password Generation Errors', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Open create user form
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Mock password generation failure
    await page.route('/api/users', route => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Failed to generate temporary password' }),
      });
    });

    // Attempt to create user
    await sentinel.fill(page.getByLabel('User Name'), 'John Doe');
    await sentinel.fill(page.getByLabel('Email'), 'john.doe@example.com');
    await sentinel.selectOption(page.getByLabel('Role'), 'viewer');
    await sentinel.click(page.getByRole('button', { name: 'Create User' }));

    // Verify error message
    await expect(page.getByText('Failed to generate temporary password')).toBeVisible();
  });

  test('Handle Role Compatibility Errors', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Open edit user form
    await page.waitForSelector('[data-testid=user-row]');
    await page.getByTestId('user-row').click();
    await page.waitForSelector('[data-testid=user-edit-modal]');

    // Attempt to change role to incompatible one
    await sentinel.selectOption(page.getByLabel('Role'), 'platform_admin');

    // Save changes
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Verify error message
    await expect(page.getByText('Role change not allowed')).toBeVisible();
  });

  test('Handle User Deletion Restrictions', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Open delete modal
    await page.getByTestId('user-row').click();
    await page.getByRole('button', { name: 'Delete User' }).click();

    // Confirm deletion
    await page.getByRole('button', { name: 'Confirm Delete' }).click();

    // Verify user is not deleted (due to active session or critical role)
    await expect(page.getByText('User deletion restricted')).toBeVisible();
  });

  test('Handle Search and Filter Failures', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Mock API failure for search
    await page.route('/api/users', route => {
      route.abort();
    });

    // Attempt search
    await sentinel.fill(page.getByLabel('Search Users'), 'john');
    await page.waitForSelector('[data-testid=user-row]');

    // Verify error message
    await expect(page.getByText('Failed to load users')).toBeVisible();
  });

  test('Handle User Detail Load Failures', async ({ page }) => {
    // Navigate to Users page
    await page.goto('/users');

    // Mock API failure for user details
    await page.route('/api/users/:id', route => {
      route.abort();
    });

    // Open user details
    await page.getByTestId('user-row').click();
    await page.waitForSelector('[data-testid=user-details-modal]');

    // Verify error message
    await expect(page.getByText('Failed to load user details')).toBeVisible();
  });
});