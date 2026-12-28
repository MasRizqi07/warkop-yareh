import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const routes = {
  web: ['/', '/outlets'],
  admin: ['/login'],
  api: ['/health/live', '/health'],
};

function httpsOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || (value !== url.origin && value !== url.origin + '/')) {
    throw new Error('Expected an HTTPS deployment origin');
  }
  return url.origin;
}

export function deploymentTargets(env) {
  const { SERVICE: service, TARGET: target, RELEASE_SHA: sha } = env;
  if (!Object.hasOwn(routes, service) || !['production', 'staging'].includes(target) || !/^[a-f0-9]{40}$/.test(sha)) {
    throw new Error('Invalid service, environment or release SHA');
  }
  const origin = httpsOrigin(env.DEPLOYMENT_URL);
  if (service !== 'api' && !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)) {
    throw new Error('Expected the immutable frontend deployment URL');
  }
  const origins = new Set([origin]);
  if (target === 'production' && service !== 'api') {
    origins.add(httpsOrigin(service === 'admin' ? env.PUBLIC_ADMIN_ORIGIN : env.PUBLIC_WEB_ORIGIN));
  }
  return [...origins].flatMap((host) => routes[service].map((path) => ({
    service, target, sha, url: host + path,
  })));
}

export async function verifyResponse({ service, target, sha, url }, response) {
  const fail = (reason) => { throw new Error(service + ' ' + new URL(url).pathname + ': ' + reason); };
  if (response.status !== 200) fail('HTTP ' + response.status);
  if (service === 'api') {
    const { data, success } = await response.json();
    if (!success || data?.releaseSha !== sha) fail('identity mismatch');
    if (url.endsWith('/live')) {
      if (data.status !== 'ok') fail('not live');
    } else if (data.status !== 'ready' || data.services?.database !== 'up' || data.services?.redis !== 'up') {
      fail('dependencies unavailable');
    }
    return;
  }
  if (response.headers.get('x-release-sha') !== sha) fail('identity mismatch');
  const isPrivate = (response.headers.get('x-robots-tag') ?? '').toLowerCase().includes('noindex');
  if (isPrivate !== (service === 'admin' || target === 'staging')) fail('unexpected indexing policy');
  const html = await response.text();
  if (!response.headers.get('content-type')?.includes('text/html') || !/<h1\b/i.test(html)) fail('no page content');
  if (service === 'web') {
    if (!/Jetis Kulon/i.test(html) || !/Prapen/i.test(html) || /Browser Test Latte|coworking/i.test(html)) fail('unexpected public content');
  } else if (!/<form\b/i.test(html) || !/type="password"/i.test(html)) fail('admin sign-in form missing');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const checks = deploymentTargets(process.env);
  for (let attempt = 1; ; attempt++) {
    try {
      await Promise.all(checks.map(async (check) => {
        const headers = { 'cache-control': 'no-cache' };
        if (check.target === 'staging' && check.service !== 'api' && process.env.PREVIEW_AUTOMATION_SECRET) {
          headers['x-vercel-protection-bypass'] = process.env.PREVIEW_AUTOMATION_SECRET;
        }
        const response = await fetch(check.url, { headers, redirect: 'manual', signal: AbortSignal.timeout(10_000) });
        await verifyResponse(check, response);
      }));
      for (const check of checks) console.log('PASS', check.target, check.service, check.url, check.sha);
      break;
    } catch (error) {
      if (attempt === 24) throw error;
      console.warn('Waiting for deployment, attempt', attempt, error.name);
      await delay(10_000);
    }
  }
}
