import { test, expect } from '@playwright/test';

test.describe('Login Page', () => {

  const validEmail = 'admin@ziro.com';
  const validPassword = 'password123';
  const invalidEmail = 'wrong@ziro.com';
  const invalidPassword = 'wrongpass';
  const emptyEmail = '';
  const emptyPassword = '';

  test('User Authenticates Successfully', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();
  });

  test('User Attempts Login with Invalid Credentials', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(invalidEmail);
    await page.getByLabel('Password').fill(invalidPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Invalid email or password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeEnabled();
  });

  test('User Attempts Login with Empty Fields', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Please enter your email and password')).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Password')).toHaveAttribute('aria-invalid', 'true');
  });

  test('User Wants to See Password', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);

    const passwordField = page.getByLabel('Password');
    const toggleButton = page.getByTestId('password-toggle');

    await expect(toggleButton).toBeEnabled();

    await toggleButton.click();
    await expect(passwordField).toHaveAttribute('type', 'text');

    await toggleButton.click();
    await expect(passwordField).toHaveAttribute('type', 'password');
  });

  test('User Has Already Logged In', async ({ page }) => {
    await page.goto('/login');

    // Simulate authenticated user
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({ email: 'admin@ziro.com', role: 'admin' }));
    });

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();
  });

  test('User Wants to Reset Password', async ({ page }) => {
    await page.goto('/login');

    await page.getByText('Forgot password?').click();
    await expect(page).toHaveURL('/forgot-password');
  });

  test('User Experiences Network Issues', async ({ page }) => {
    await page.goto('/login');

    await page.route('**/api/auth/login', (route) => {
      route.abort();
    });

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Something went wrong. Please try again.')).toBeVisible();
  });

  test('User Wants to Remember Credentials', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByLabel('Remember me').check();
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await page.evaluate(() => {
      const storedEmail = localStorage.getItem('rememberedEmail');
      const storedPassword = localStorage.getItem('rememberedPassword');
      return { storedEmail, storedPassword };
    }).then(({ storedEmail, storedPassword }) => {
      expect(storedEmail).toBe(validEmail);
      expect(storedPassword).toBe(validPassword);
    });
  });

  test('User Wants to See Login Form Again', async ({ page }) => {
    await page.goto('/login');

    // Simulate user being redirected to login page
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'fake-jwt-token');
      localStorage.setItem('user', JSON.stringify({ email: 'admin@ziro.com', role: 'admin' }));
    });

    await page.goto('/admin');

    await expect(page).toHaveURL('/login');
    await expect(page.getByText('Login to your account')).toBeVisible();
  });

  test('User Wants to Access Admin Features', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();
  });

  test('User Wants to Access Public Site', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Welcome to ZIRO CMS')).toBeVisible();
  });

  test('User Wants to Access Enterprise Features', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Enterprise Features')).toBeVisible();
  });

  test('User Wants to Access Analytics', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Analytics Dashboard')).toBeVisible();
  });

  test('User Wants to Access Newsletter Features', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Newsletter Dashboard')).toBeVisible();
  });

  test('User Wants to Access Social Features', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Social Dashboard')).toBeVisible();
  });

  test('User Wants to Access Search Features', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Search')).toBeVisible();
  });

  test('User Wants to Access Forms', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Forms Dashboard')).toBeVisible();
  });

  test('User Wants to Access SEO Features', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('SEO Dashboard')).toBeVisible();
  });

  test('User Attempts Login with 3 Failed Attempts', async ({ page }) => {
    await page.goto('/login');

    // Simulate 3 failed attempts
    for (let i = 0; i < 3; i++) {
      await page.getByLabel('Email').fill(invalidEmail);
      await page.getByLabel('Password').fill(invalidPassword);
      await page.getByRole('button', { name: 'Login' }).click();
      await expect(page.getByText('Invalid email or password')).toBeVisible();
      await page.getByLabel('Email').clear();
      await page.getByLabel('Password').clear();
    }

    // Fourth attempt
    await page.getByLabel('Email').fill(invalidEmail);
    await page.getByLabel('Password').fill(invalidPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Too many attempts. Please try again later.')).toBeVisible();
  });

  test('User Submits Form with Empty Fields and Tabs Out', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByText('Please enter your email and password')).toBeVisible();

    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Email').press('Tab');
    await expect(page.getByText('Please enter your email and password')).not.toBeVisible();
  });

  test('User Is Redirected to Login Page After Session Expiry', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    // Simulate session expiry
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'expired-token');
      localStorage.setItem('user', JSON.stringify({ email: 'admin@ziro.com', role: 'admin' }));
    });

    await page.reload();
    await expect(page).toHaveURL('/login');
  });

  test('User Is Redirected to Login Page After Manual Clear of localStorage', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    // Clear localStorage
    await page.evaluate(() => {
      localStorage.clear();
    });

    await page.reload();
    await expect(page).toHaveURL('/login');
  });

  test('User Is Redirected to Login Page After Invalid JWT Token', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    // Simulate invalid JWT
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'invalid-jwt-token');
    });

    await page.reload();
    await expect(page).toHaveURL('/login');
  });

  test('User Is Redirected to Login Page After Authentication Error', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    // Simulate authentication error
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'error-token');
      localStorage.setItem('user', JSON.stringify({ email: 'admin@ziro.com', role: 'admin' }));
    });

    await page.reload();
    await expect(page).toHaveURL('/login');
  });

  test('User Is Redirected to Login Page After Session Timeout', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    // Simulate session timeout
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'timeout-token');
      localStorage.setItem('user', JSON.stringify({ email: 'admin@ziro.com', role: 'admin' }));
    });

    await page.reload();
    await expect(page).toHaveURL('/login');
  });

  test('User Is Redirected to Login Page After Invalid Role', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    // Simulate invalid role
    await page.evaluate(() => {
      localStorage.setItem('ziro_auth_token', 'invalid-role-token');
      localStorage.setItem('user', JSON.stringify({ email: 'admin@ziro.com', role: 'invalid' }));
    });

    await page.reload();
    await expect(page).toHaveURL('/login');
  });

  test('User Is Redirected to Login Page After Invalid Email', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill('invalid-email');