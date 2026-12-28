import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { profileEnvironment, flags } from './profile.mjs';
import { deploymentTargets, verifyResponse } from './verify-deployment.mjs';

test('Jetis public files match the reviewed crop and metadata-free web copies', () => {
  const directory = new URL('../apps/web/public/jetis/', import.meta.url);
  // Review the framing, permission and metadata before changing this list.
  const approved = {
    'papan-jetis.webp': 'a5d68bfe067caf71d5f0b55c94dfcd3efcff1ee6191a5c3a7fa4bd425aa4bf6c',
    'sofa-8.webp': 'ca2ce3337fb19a15d3a3cacb8da4f6beda6819a08381312c2a8e6486b0a7cc4f',
  };
  assert.deepEqual(readdirSync(directory).sort(), Object.keys(approved));
  for (const [name, digest] of Object.entries(approved)) {
    const bytes = readFileSync(new URL(name, directory));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
  }
});

const keys = ['NEXT_PUBLIC_TEST_CATALOG', 'NEXT_PUBLIC_API_URL', 'DATABASE_URL', 'VERCEL', 'VERCEL_ENV', 'RELEASE_SHA'];
async function configWith(env) {
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (env[key] === undefined) delete process.env[key];
    else process.env[key] = env[key];
  }
  try { return (await import(`../apps/web/next.config.mjs?test=${crypto.randomUUID()}`)).default; }
  finally { for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]; } }
}

const isolated = { NEXT_PUBLIC_TEST_CATALOG: 'true', NEXT_PUBLIC_API_URL: 'http://127.0.0.1:4006/api/v1', DATABASE_URL: 'postgresql://ci:ci@127.0.0.1:5432/warkop_audit' };
test('a deployed build cannot expose the commerce fixture catalog', async () => {
  await assert.rejects(configWith({ ...isolated, VERCEL: '1', VERCEL_ENV: 'production' }), /cannot be deployed/);
  await assert.rejects(configWith({ ...isolated, VERCEL_ENV: 'preview' }), /cannot be deployed/);
});
test('test catalogs require loopback API and isolated database', async () => {
  await assert.rejects(configWith({ ...isolated, DATABASE_URL: 'postgresql://ci:ci@127.0.0.1:5432/application' }), /isolated/);
  await assert.rejects(configWith({ ...isolated, NEXT_PUBLIC_API_URL: 'https://api.example.test' }), /isolated/);
  assert.ok(await configWith(isolated));
});

test('isolated profiles overwrite stale flags and partition build inputs', () => {
  const fixture = profileEnvironment('fixture', { ...isolated, REDIS_URL: 'redis://127.0.0.1:6379' });
  const disabled = profileEnvironment('public', fixture);
  const config = JSON.parse(readFileSync(new URL('../turbo.json', import.meta.url), 'utf8'));
  for (const flag of [...flags, 'TEST_CATALOG']) {
    const key = 'NEXT_PUBLIC_' + flag;
    assert.equal(fixture[key], 'true');
    assert.equal(disabled[key], 'false');
    assert.ok(config.tasks.build.env.includes(key));
  }
  assert.throws(() => profileEnvironment('fixture', { ...fixture, REDIS_URL: 'redis://remote.test:6379' }));
  assert.throws(() => profileEnvironment('fixture', { ...fixture, DATABASE_URL: 'postgresql://remote.test/warkop_audit' }));
  assert.throws(() => profileEnvironment('fixture', { ...fixture, VERCEL: '1' }));
  assert.throws(() => profileEnvironment('fixture', { ...fixture, DATABASE_URL: fixture.DATABASE_URL + '?host=remote.test' }));
  assert.throws(() => profileEnvironment('public', { E2E_API_URL: 'http://127.0.0.1:4006/path' }));
});

test('migration validation checks the environment, host, database and production window', () => {
  const script = fileURLToPath(new URL('./validate-database-target.mjs', import.meta.url));
  const check = (target, env) => spawnSync(process.execPath, [script, target], {
    env: { SystemRoot: process.env.SystemRoot, ...env }, encoding: 'utf8',
  }).status;
  const approved = {
    DATABASE_URL: 'postgresql://runner@db.example.test/approved?sslmode=require',
    EXPECTED_DATABASE_HOST: 'db.example.test',
    EXPECTED_DATABASE_NAME: 'approved',
  };
  assert.equal(check('integration', isolated), 0);
  assert.equal(check('integration', { DATABASE_URL: isolated.DATABASE_URL + '?host=db.example.test' }), 1);
  assert.equal(check('integration', approved), 1);
  assert.equal(check('staging', approved), 0);
  assert.equal(check('staging', { ...approved, EXPECTED_DATABASE_HOST: 'other.example.test' }), 1);
  assert.equal(check('staging', { ...approved, EXPECTED_DATABASE_NAME: 'other' }), 1);
  assert.equal(check('production', approved), 1);
  assert.equal(check('production', { ...approved, PRODUCTION_MIGRATION_ENABLED: 'true' }), 0);
});

test('offline worker stores only anonymous static assets and retires its own old caches', async () => {
  const origin = 'https://shop.example.test';
  const events = {};
  const removed = [];
  let installed;
  let version;
  const cache = {
    addAll(requests) { installed = requests; },
    async match(path) { return path === '/offline.html' ? new Response('offline') : undefined; },
  };
  runInNewContext(readFileSync(new URL('../apps/web/public/sw.js', import.meta.url), 'utf8'), {
    URL, Response,
    Request: class extends Request {
      constructor(path, options) { super(new URL(path, origin), options); }
    },
    self: {
      location: { origin }, clients: { claim() {} }, skipWaiting() {},
      addEventListener(name, handler) { events[name] = handler; },
    },
    caches: {
      async open(name) { version = name; return cache; },
      async keys() { return ['other-application', 'warkop-yareh-pwa-v1', version]; },
      async delete(name) { removed.push(name); },
    },
    async fetch() { throw new Error('offline'); },
  });
  let pending;
  const waitUntil = promise => { pending = promise; };
  events.install({ waitUntil });
  await pending;
  assert.ok(installed.length > 0);
  for (const req of installed) {
    assert.equal(req.credentials, 'omit');
    assert.equal(new URL(req.url).origin, origin);
    assert.match(new URL(req.url).pathname, /^\/(offline\.html|manifest\.webmanifest|icons\/icon-[\w-]+\.png|brand\/emblem\.svg)$/);
  }
  events.activate({ waitUntil });
  await pending;
  assert.deepEqual(removed, ['warkop-yareh-pwa-v1']);
  const intercept = (path, options = {}) => {
    let response;
    events.fetch({
      request: { url: new URL(path, origin).href, method: 'GET', headers: new Headers(), ...options },
      respondWith(value) { response = value; },
    });
    return response;
  };
  for (const path of ['/api/v1/orders', '/checkout', '/account', '/offline.html?x=1', 'https://external.test/offline.html']) {
    assert.equal(intercept(path), undefined);
  }
  assert.equal(intercept('/offline.html', { method: 'POST' }), undefined);
  for (const header of ['Authorization', 'RSC']) {
    assert.equal(intercept('/offline.html', { headers: new Headers({ [header]: '1' }) }), undefined);
  }
  const fallback = await intercept('/checkout', { mode: 'navigate' });
  assert.equal(await fallback.text(), 'offline');
});

const candidate = {
  TARGET: 'staging', SERVICE: 'web', RELEASE_SHA: '7'.repeat(40),
  DEPLOYMENT_URL: 'https://example-preview.vercel.app',
};

test('a 200 response must match the candidate, target and public branch content', async () => {
  const [check] = deploymentTargets(candidate);
  const headers = Object.fromEntries((await (await configWith({ RELEASE_SHA: check.sha, VERCEL_ENV: 'preview' })).headers())
    .filter((row) => row.source === '/(.*)').flatMap((row) => row.headers.map(({ key, value }) => [key, value])));
  const html = '<h1>Jetis Kulon dan Prapen</h1>';
  const response = (body, extra) => new Response(body, { headers: { ...headers, 'content-type': 'text/html', ...extra } });
  await verifyResponse(check, response(html));
  await assert.rejects(verifyResponse(check, response(html, { 'X-Release-SHA': 'old' })), /identity/);
  await assert.rejects(verifyResponse(check, response(html, { 'X-Robots-Tag': 'index' })), /indexing/);
  await assert.rejects(verifyResponse(check, response(html + 'Browser Test Latte')), /content/);
  await assert.rejects(verifyResponse(check, new Response(null, { status: 302 })), /302/);
});

test('admin-only verification checks the deployment and the production domain', async () => {
  const env = { ...candidate, SERVICE: 'admin', TARGET: 'production' };
  assert.throws(() => deploymentTargets(env));
  const checks = deploymentTargets({ ...env, PUBLIC_ADMIN_ORIGIN: 'https://admin.example.test' });
  assert.deepEqual(checks.map((check) => check.url), [candidate.DEPLOYMENT_URL + '/login', 'https://admin.example.test/login']);
  const headers = { 'x-release-sha': env.RELEASE_SHA, 'content-type': 'text/html', 'x-robots-tag': 'noindex' };
  await verifyResponse(checks[0], new Response('<h1>Login</h1><form><input type="password"></form>', { headers }));
  await assert.rejects(verifyResponse(checks[1], new Response('<h1>Login</h1>', { headers })), /form/);
  assert.throws(() => deploymentTargets({ ...candidate, DEPLOYMENT_URL: 'https://example.vercel.app.external.test' }));
});

test('API verification distinguishes liveness from dependency readiness', async () => {
  const [live, ready] = deploymentTargets({ ...candidate, SERVICE: 'api', DEPLOYMENT_URL: 'https://api.example.test' });
  const reply = (status, redis) => Response.json({ success: true, data: { status, releaseSha: live.sha, services: { database: 'up', redis } } });
  await verifyResponse(live, reply('ok'));
  await verifyResponse(ready, reply('ready', 'up'));
  await assert.rejects(verifyResponse(ready, reply('ready', 'down')), /dependencies/);
});
test('all decommissioned public features use permanent, canonical redirects', async () => {
  const config = await configWith({});
  const redirects = await config.redirects();
  for (const source of ['/booking', '/reservations', '/community', '/events', '/loyalty', '/blog']) {
    const rule = redirects.find((item) => item.source === source);
    assert.equal(rule?.permanent, true);
    assert.ok(['/', '/outlets'].includes(rule.destination));
  }
});
test('private routes and protected previews have explicit noindex response headers', async () => {
  const privateRules = await (await configWith({})).headers();
  assert.ok(privateRules.some((rule) => rule.source.startsWith('/checkout') && rule.headers.some((header) => header.key === 'X-Robots-Tag' && header.value.includes('noindex'))));
  const previewRules = await (await configWith({ VERCEL_ENV: 'preview' })).headers();
  assert.ok(previewRules.some((rule) => rule.source === '/(.*)' && rule.headers.some((header) => header.key === 'X-Robots-Tag')));
});
