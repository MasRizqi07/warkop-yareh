import { defineConfig } from 'playwright/test';
import { resolve } from 'node:path';

// Local, disposable fixtures only. CI supplies DATABASE_URL and REDIS_URL.
const webUrl = process.env.E2E_WEB_URL ?? 'http://127.0.0.1:3006';
const adminUrl = process.env.E2E_ADMIN_URL ?? 'http://127.0.0.1:3007';
const apiUrl = process.env.E2E_API_URL ?? 'http://127.0.0.1:4006';
const profile = process.env.E2E_PROFILE ?? 'public';
if (!['public', 'fixture'].includes(profile)) throw new Error('Invalid E2E_PROFILE');
const fixture = profile === 'fixture';
const browser = process.env.E2E_BROWSER;
if (browser && !['chromium', 'webkit'].includes(browser)) throw new Error('Invalid E2E_BROWSER');
const results = `test-results/${profile}${browser ? '/' + browser : ''}`;
for (const url of [webUrl, adminUrl, apiUrl]) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'http:' || parsed.hostname !== '127.0.0.1' || !parsed.port || parsed.origin !== url) {
    throw new Error('Browser tests require a loopback HTTP origin and explicit port');
  }
}
if (fixture) {
  const db = new URL(process.env.DATABASE_URL ?? 'invalid:');
  const redis = new URL(process.env.REDIS_URL ?? 'invalid:');
  if (!['postgresql:', 'postgres:'].includes(db.protocol) ||
      !['localhost', '127.0.0.1'].includes(db.hostname) || db.pathname !== '/warkop_audit' ||
      [...db.searchParams.keys()].some(key => !['schema', 'sslmode', 'connection_limit'].includes(key)) ||
      redis.protocol !== 'redis:' || !['localhost', '127.0.0.1'].includes(redis.hostname) || redis.search) {
    throw new Error('Fixture tests require local warkop_audit and Redis');
  }
}
Object.assign(process.env, {
  E2E_WEB_URL: webUrl,
  E2E_ADMIN_URL: adminUrl,
  E2E_API_URL: apiUrl,
  E2E_CUSTOMER_EMAIL: 'browser-customer@example.test',
  E2E_CUSTOMER_PASSWORD: 'Browser-fixture-password-2026',
  E2E_ADMIN_EMAIL: 'browser-admin@example.test',
  E2E_ADMIN_PASSWORD: 'Browser-admin-password-2026',
  E2E_PROVIDER_OUTBOX: resolve('test-results/browser-provider-outbox.jsonl'),
});

export default defineConfig({
  testDir: './apps/web/e2e',
  testMatch: fixture ? ['**/commerce.e2e.ts', '**/admin-operations.e2e.ts', '**/discovery.e2e.ts'] : '**/public.e2e.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  outputDir: `${results}/browser`,
  reporter: [
    ['list'],
    ['html', { outputFolder: `${results}/playwright-report`, open: 'never' }],
    ['json', { outputFile: `${results}/playwright-results.json` }],
  ],
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  use: {
    baseURL: webUrl,
    viewport: { width: 1280, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    ...(fixture ? [{
      command: 'pnpm --filter @warkop-yareh/api run test:browser-server',
      url: `${apiUrl}/api/v1/health/live`,
      reuseExistingServer: false,
      timeout: 90_000,
      env: {
        NODE_ENV: 'test',
        JWT_SECRET: 'browser-test-access-secret-not-for-production',
        JWT_REFRESH_SECRET: 'browser-test-refresh-secret-not-for-production',
        MIDTRANS_SERVER_KEY: 'browser-test-server-key',
        MIDTRANS_CLIENT_KEY: 'browser-test-client-key',
        MIDTRANS_IS_PRODUCTION: 'false',
        SENDGRID_API_KEY: 'browser-test-email-key',
        THROTTLE_LIMIT: '1000',
        PUBLIC_ORDERING: 'true',
        ONLINE_PAYMENT: 'true',
        QR_ORDERING: 'true',
        TABLE_ORDERING: 'true',
        OPERATIONS: 'true',
        ANALYTICS: 'true',
      },
    }] : []),
    {
      command: `pnpm --filter @warkop-yareh/web exec next start --hostname 127.0.0.1 --port ${new URL(webUrl).port}`,
      url: `${webUrl}/login`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    ...(fixture ? [{
      command: `pnpm --filter @warkop-yareh/admin exec next start --hostname 127.0.0.1 --port ${new URL(adminUrl).port}`,
      url: `${adminUrl}/login`,
      reuseExistingServer: false,
      timeout: 60_000,
    }] : []),
  ],
});
