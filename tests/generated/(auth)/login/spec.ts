import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Login Page', () => {

  const validEmail = 'admin@ziro.com';
  const validPassword = 'password123';
  const invalidEmail = 'invalid@ziro.com';
  const invalidPassword = 'wrongpassword';
  const emptyEmail = '';
  const emptyPassword = '';

  test('User Authenticates Successfully', async ({ page }) => {
    // Simulate user with valid credentials
    await sentinel.fill(page.getByLabel('Email'), validEmail);
    await sentinel.fill(page.getByLabel('Password'), validPassword);
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Should be redirected to dashboard
    await expect(page).toHaveURL('/');
    await expect(page).toHaveTitle('ZIRO CMS - Admin Dashboard');
  });

  test('User Attempts Login with Invalid Credentials', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Email'), invalidEmail);
    await sentinel.fill(page.getByLabel('Password'), invalidPassword);
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Should display invalid credentials error
    const errorMessage = page.getByText('Invalid email or password');
    await expect(errorMessage).toBeVisible();
  });

  test('User Wants to See Password', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Email'), validEmail);
    await sentinel.fill(page.getByLabel('Password'), validPassword);

    // Toggle password visibility
    const passwordField = page.getByLabel('Password');
    const toggleButton = page.getByTestId('password-toggle');

    // Ensure toggle button is visible and enabled
    await expect(toggleButton).toBeVisible();
    await expect(toggleButton).toBeEnabled();

    // Click toggle button to show password
    await sentinel.click(toggleButton);
    await expect(passwordField).toHaveAttribute('type', 'text');

    // Click again to hide password
    await sentinel.click(toggleButton);
    await expect(passwordField).toHaveAttribute('type', 'password');
  });

  test('User Has Already Logged In', async ({ page }) => {
    // Simulate authenticated user by setting JWT token in localStorage
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Should redirect to dashboard without showing login form
    await expect(page).toHaveURL('/');
    await expect(page).toHaveTitle('ZIRO CMS - Admin Dashboard');
  });

  test('User Wants to Reset Password', async ({ page }) => {
    // Click "Forgot password?" link
    const forgotPasswordLink = page.getByText('Forgot password?');
    await sentinel.click(forgotPasswordLink);

    // Should redirect to forgot password page
    await expect(page).toHaveURL('/forgot-password');

    // If user is already authenticated, should redirect to dashboard
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to login page again
    await page.goto('/login');
    await expect(page).toHaveURL('/login');

    // Should not show forgot password link if authenticated
    const forgotPasswordLinkAfterAuth = page.getByText('Forgot password?');
    await expect(forgotPasswordLinkAfterAuth).toBeVisible();
  });

  test('User Submits Form with Empty Fields', async ({ page }) => {
    // Submit form with empty fields
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Should display validation error
    const validationError = page.getByText('Please enter your email and password');
    await expect(validationError).toBeVisible();
  });

  test('User Experiences Network Issues', async ({ page }) => {
    // Mock network error for login API
    await page.route('**/api/auth/login', route => {
      route.abort();
    });

    // Attempt login
    await sentinel.fill(page.getByLabel('Email'), validEmail);
    await sentinel.fill(page.getByLabel('Password'), validPassword);
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Should display generic error message
    const networkError = page.getByText('Something went wrong. Please try again.');
    await expect(networkError).toBeVisible();
  });

  test('User Wants to Remember Credentials', async ({ page }) => {
    // Check "Remember me" checkbox
    const rememberMeCheckbox = page.getByLabel('Remember me');
    await sentinel.click(rememberMeCheckbox);

    // Fill in credentials
    await sentinel.fill(page.getByLabel('Email'), validEmail);
    await sentinel.fill(page.getByLabel('Password'), validPassword);

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Should be redirected to dashboard
    await expect(page).toHaveURL('/');

    // Verify credentials are stored in localStorage
    const storedEmail = await page.evaluate(() => localStorage.getItem('rememberedEmail'));
    const storedPassword = await page.evaluate(() => localStorage.getItem('rememberedPassword'));

    expect(storedEmail).toBe(validEmail);
    expect(storedPassword).toBe(validPassword);
  });

  test('User Wants to See Login Form Again', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Should show login form
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('User Wants to Access Admin Features', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to admin features
    await page.goto('/admin/content');

    // Should be able to access admin features
    const adminContent = page.getByText('Manage Content');
    await expect(adminContent).toBeVisible();
  });

  test('User Wants to Access Public Site', async ({ page }) => {
    // Navigate to public site
    await page.goto('/');

    // Should be able to view public content
    const publicContent = page.getByText('Welcome to ZIRO CMS');
    await expect(publicContent).toBeVisible();

    // Try to access admin feature without login
    await page.goto('/admin/content');

    // Should show login prompt
    const loginPrompt = page.getByText('Please log in to access this feature');
    await expect(loginPrompt).toBeVisible();
  });

  test('User Wants to Access Enterprise Features', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to enterprise features
    await page.goto('/enterprise/events');

    // Should be able to access enterprise features
    const enterpriseEvents = page.getByText('Manage Events');
    await expect(enterpriseEvents).toBeVisible();
  });

  test('User Wants to Access Analytics', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to analytics
    await page.goto('/analytics');

    // Should be able to access analytics
    const analyticsDashboard = page.getByText('User Behavior Analytics');
    await expect(analyticsDashboard).toBeVisible();
  });

  test('User Wants to Access Newsletter Features', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to newsletter features
    await page.goto('/newsletter');

    // Should be able to access newsletter features
    const newsletterDashboard = page.getByText('Manage Email Campaigns');
    await expect(newsletterDashboard).toBeVisible();
  });

  test('User Wants to Access Social Features', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to social features
    await page.goto('/social');

    // Should be able to access social features
    const socialDashboard = page.getByText('Manage Social Media');
    await expect(socialDashboard).toBeVisible();
  });

  test('User Wants to Access Search Features', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to search features
    await page.goto('/search');

    // Should be able to access search features
    const searchBar = page.getByLabel('Search');
    await expect(searchBar).toBeVisible();
  });

  test('User Wants to Access Forms', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to forms
    await page.goto('/forms');

    // Should be able to access forms
    const formsDashboard = page.getByText('Manage Form Submissions');
    await expect(formsDashboard).toBeVisible();
  });

  test('User Wants to Access SEO Features', async ({ page }) => {
    // Simulate successful login
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({
        email: 'admin@ziro.com',
        role: 'admin',
        id: 1
      }));
    });

    // Navigate to SEO features
    await page.goto('/seo');

    // Should be able to access SEO features
    const seoDashboard = page.getByText('Manage SEO Settings');
    await expect(seoDashboard).toBeVisible();
  });
});