import { defineConfig } from '@playwright/test';

// Environment configuration
const API_URL = process.env.API_URL || 'http://localhost:8787';
const ADMIN_URL = process.env.ADMIN_URL || 'http://localhost:3000';
const WEB_URL = process.env.WEB_URL || 'http://localhost:5173';
const USE_CLOUDFLARE = process.env.USE_CLOUDFLARE === 'true';

// Mobile viewport optimized for performance (550x2000 as requested)
const MOBILE_VIEWPORT = { width: 550, height: 2000 };

export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : 4,
  reporter: [
    ['html', { outputFolder: 'reports/playwright' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list'],
  ],
  timeout: 30000,

  use: {
    // Headless by default for speed
    headless: true,

    // Mobile viewport for less CPU usage
    viewport: MOBILE_VIEWPORT,

    // Optimized settings
    trace: 'retain-on-failure',
    screenshot: 'on', // Always capture screenshots for AI auditing
    video: 'retain-on-failure',

    // Timeouts
    actionTimeout: USE_CLOUDFLARE ? 15000 : 8000,
    navigationTimeout: USE_CLOUDFLARE ? 30000 : 15000,

    // Performance optimizations
    ignoreHTTPSErrors: true,
    bypassCSP: true,
  },

  projects: [
    // Admin tests - Mobile viewport
    {
      name: 'admin-mobile',
      testMatch: /.*admin.*\.spec\.ts/,
      use: {
        baseURL: ADMIN_URL,
        viewport: MOBILE_VIEWPORT,
        storageState: 'tests/setup/.auth/admin.json',
      },
      dependencies: ['setup'],
    },

    // Admin tests - Desktop viewport
    {
      name: 'admin-desktop',
      testMatch: /.*admin.*\.spec\.ts/,
      use: {
        baseURL: ADMIN_URL,
        viewport: { width: 1440, height: 900 },
        storageState: 'tests/setup/.auth/admin.json',
      },
      dependencies: ['setup'],
    },

    // Guest/Frontend tests - Mobile viewport  
    {
      name: 'guest-mobile',
      testMatch: /.*guest.*\.spec\.ts/,
      use: {
        baseURL: WEB_URL,
        viewport: MOBILE_VIEWPORT,
      },
    },

    // Setup project for authentication
    {
      name: 'setup',
      testMatch: /.*auth\.setup\.ts/,
      use: {
        baseURL: ADMIN_URL,
        viewport: MOBILE_VIEWPORT,
      },
    },

    // Sentinel Generated Tests
    {
      name: 'sentinel',
      testMatch: '**/generated/**/*.spec.ts',
      use: {
        baseURL: ADMIN_URL,
        viewport: { width: 1280, height: 720 },
        video: 'on',
        storageState: 'tests/setup/.auth/admin.json',
      },
    },
  ],

  // Only start local servers if not using Cloudflare
  /*
  ...(USE_CLOUDFLARE ? {} : {
    webServer: [
      {
        command: 'pnpm --filter @ziro/admin dev',
        url: ADMIN_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
      {
        command: 'pnpm --filter @ziro/api dev',
        url: API_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
      {
        command: 'pnpm --filter @ziro/web dev',
        url: WEB_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
    ],
  }),
  */
});
