import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const flags = ['PUBLIC_ORDERING', 'ONLINE_PAYMENT', 'QR_ORDERING', 'TABLE_ORDERING', 'OPERATIONS', 'ANALYTICS'];

export function profileEnvironment(profile, source) {
  if (!['public', 'fixture'].includes(profile)) throw new Error('Unknown test profile');
  const env = { ...source, E2E_PROFILE: profile };
  const fixture = profile === 'fixture';
  if (source.VERCEL || source.VERCEL_ENV) throw new Error('Browser profiles are local only');
  const api = new URL(source.E2E_API_URL ?? 'http://127.0.0.1:4006');
  if (api.protocol !== 'http:' || api.hostname !== '127.0.0.1' || !api.port ||
      api.username || api.password || api.href !== api.origin + '/') {
    throw new Error('Browser profiles require a local API');
  }
  if (fixture) {
    const db = new URL(source.DATABASE_URL ?? 'invalid:');
    const redis = new URL(source.REDIS_URL ?? 'invalid:');
    if (!['postgresql:', 'postgres:'].includes(db.protocol) ||
        !['localhost', '127.0.0.1'].includes(db.hostname) || db.pathname !== '/warkop_audit' ||
        [...db.searchParams.keys()].some(key => !['schema', 'sslmode', 'connection_limit'].includes(key)) ||
        redis.protocol !== 'redis:' || !['localhost', '127.0.0.1'].includes(redis.hostname) || redis.search) {
      throw new Error('Fixture profile requires local warkop_audit and Redis');
    }
  }
  env.NEXT_PUBLIC_WS_URL = api.origin;
  env.NEXT_PUBLIC_GOOGLE_LOGIN = 'false';
  env.NEXT_PUBLIC_API_URL = api.origin + '/api/v1';
  env.NEXT_PUBLIC_TEST_CATALOG = String(fixture);
  for (const flag of flags) {
    env[flag] = String(fixture);
    env['NEXT_PUBLIC_' + flag] = String(fixture);
  }
  return env;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , profile, action, browser] = process.argv;
  if (!['build', 'unit', 'test'].includes(action) || (browser && !['chromium', 'webkit'].includes(browser))) {
    throw new Error('Usage: node scripts/profile.mjs <public|fixture> <build|unit|test> [chromium|webkit]');
  }
  const env = profileEnvironment(profile, process.env);
  // Restart the fixture server between engines so each receives fresh stock
  // and shifts. Keep both reports even when the first project fails.
  const projects = action !== 'test' ? [null] : browser ? [browser] : ['chromium', 'webkit'];
  for (const project of projects) {
    const command = {
      build: 'pnpm exec turbo run build --concurrency=2 --force',
      unit: 'pnpm exec turbo run test --filter=@warkop-yareh/web --filter=@warkop-yareh/admin --force',
      test: 'pnpm exec playwright test --project=' + project,
    }[action];
    const result = spawnSync(command, {
      shell: true, env: { ...env, E2E_BROWSER: project ?? '' }, stdio: 'inherit',
    });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exitCode = result.status ?? 1;
  }
}
