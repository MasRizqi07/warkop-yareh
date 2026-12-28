import { expect, test, type Page } from 'playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { resolve } from 'node:path';

const routes = [
  '/',
  '/outlets',
  '/outlets/jetis-kulon',
  '/outlets/prapen',
  '/menu',
  '/contact',
  '/gallery',
  '/about',
];
test.use({ serviceWorkers: 'block' });
const jetis = { id: 'jetis-kulon', slug: 'jetis-kulon', name: "WARKOP YA'REH", isMainBranch: true };
const prapen = { id: 'prapen', slug: 'prapen', name: "WARKOP YA'REH 2 PRAPEN", isMainBranch: false };
const forbidden = /coworking|specialty coffee|Browser Test (Cafe|Latte)|Dharmahusada|Gubeng/i;

const customerPaths = [...routes, '/login', '/register', '/otp'];

// The Docker preview uses a fresh database containing verified branches only.
// Keep this probe independent of the intercepted discovery scenarios below.
if (process.env.E2E_PUBLIC_API === '1') {
  test('Docker preview shows both empty catalogs and the approved Jetis photos', async ({ page }) => {
    const errors: string[] = [];
    const catalogs: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (!url.pathname.startsWith('/api/v1/')) return;
      if (response.status() >= 400) errors.push(url.pathname + ' ' + response.status());
      if (url.pathname.endsWith('/catalog') && response.request().method() === 'GET') {
        catalogs.push(url.searchParams.get('branchId') ?? '');
      }
    });
    await page.goto('/menu?cabang=prapen');
    await expect(page.getByText('Menu Prapen belum diterbitkan.')).toBeVisible();
    await page.getByRole('button', { name: 'Jetis Kulon' }).click();
    await expect(page.getByText('Menu Jetis Kulon belum diterbitkan.')).toBeVisible();
    expect(catalogs).toEqual(['prapen', 'jetis-kulon']);
    await expect(page.locator('a[href="/cart"],a[href="/checkout"]')).toHaveCount(0);
    const request = page.waitForResponse('**/reality/gallery/public');
    await page.goto('/gallery');
    expect((await (await request).json()).data).toEqual([]);
    await expect(page.locator('.photo-grid figure')).toHaveCount(2);
    expect(errors).toEqual([]);
  });
}

test('customer pages have distinct titles', async ({ request }) => {
  const titles = new Set<string>();
  for (const path of customerPaths) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    const title = (await response.text()).match(/<title>([^<]+)<\/title>/i)?.[1];
    expect(title, path).toBeTruthy();
    titles.add(title!);
  }
  expect(titles.size).toBe(customerPaths.length);
});

for (const path of customerPaths) {
  test('responsive layout, accessibility and persistent theme on ' + path, async ({ page, browserName }) => {
    await mockDiscovery(page);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') {
        await page.getByRole('button', { name: 'Gunakan tema gelap' }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }
      await page.goto(path, { waitUntil: 'networkidle' });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('main h1')).toBeVisible();
      if (path === '/menu') await expect(page.getByText(/belum diterbitkan/)).toBeVisible();
      if (path === '/gallery') await expect(page.locator('.photo-grid figure')).toHaveCount(2);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      if (theme === 'light' && browserName === 'chromium') {
        const metrics = await page.evaluate(() => {
          const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
          const scripts = resources.filter((entry) => new URL(entry.name).pathname.endsWith('.js'));
          return {
            resources: resources.length,
            scripts: scripts.length,
            encodedBytes: scripts.reduce((total, entry) => total + entry.encodedBodySize, 0),
          };
        });
        await test.info().attach('local-resources', {
          body: JSON.stringify({ path, ...metrics }),
          contentType: 'application/json',
        });
        console.log('local-resources', JSON.stringify({ path, ...metrics }));
      }
      for (const width of [320, 375, 390, 600, 768, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
            message: path + ' ' + theme + ' ' + width,
            timeout: 2000,
          })
          .toBeLessThanOrEqual(width);
        if (
          process.env.CAPTURE_DOCS === '1' &&
          browserName === 'chromium' &&
          (width === 390 || width === 1280) &&
          (theme === 'light' || path === '/')
        ) {
          const name = (path.split('/').pop() || 'home') + (theme === 'dark' ? '-dark' : '');
          await page.locator('main img:visible').evaluateAll(async (images) => {
            await Promise.all(
              images.map(async (image) => {
                (image as HTMLImageElement).loading = 'eager';
                await (image as HTMLImageElement).decode();
              }),
            );
          });
          await page.screenshot({
            path: resolve('docs/screenshots/web', name + (width === 390 ? '-mobile' : '-desktop') + '.png'),
            fullPage: width !== 390,
            animations: 'disabled',
          });
        }
      }
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect
        .soft(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          path + ' ' + theme,
        )
        .toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('Jetis photo controls, dialog keyboard navigation and focus return', async ({ page }) => {
  await mockDiscovery(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Foto berikutnya' }).click();
  const open = page.getByRole('button', { name: 'Perbesar foto Meja nomor 8' });
  await expect(open).toBeVisible();
  await open.click();
  const viewer = page.getByRole('dialog');
  await expect(viewer).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(viewer.getByText('Papan nama · Jetis Kulon')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Perbesar foto Papan nama' })).toBeFocused();
  await page.getByRole('button', { name: 'Tampilkan foto Meja nomor 8' }).click();
  await expect(open).toBeVisible();
});

test('enlarged table photo keeps controls reachable in both orientations', async ({ page, browserName }) => {
  await mockDiscovery(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/gallery', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Perbesar foto Meja nomor 8' }).click();
  const viewer = page.getByRole('dialog');
  await viewer.locator('img').evaluate((img: HTMLImageElement) => img.decode());
  for (const [width, height] of [
    [1280, 900],
    [390, 844],
    [568, 320],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    for (const button of await viewer.getByRole('button').all()) {
      await expect(button).toBeInViewport({ ratio: 1 });
    }
    if (process.env.CAPTURE_DOCS === '1' && browserName === 'chromium' && [1280, 390].includes(width)) {
      const device = width === 390 ? 'mobile' : 'desktop';
      await page.screenshot({ path: resolve('docs/screenshots/web/viewer-' + device + '.png') });
    }
  }
  await viewer.getByRole('button', { name: 'Tutup foto' }).click();
  await expect(viewer).not.toBeVisible();
});

test('gallery keeps approved Jetis photos available during an API outage', async ({ page }) => {
  await mockDiscovery(page);
  await page.route('**/reality/gallery/public', (route) => route.abort(), { times: 1 });
  await page.goto('/gallery');
  await expect(page.getByText('Foto tambahan belum bisa dimuat.')).toBeVisible();
  await page.getByRole('button', { name: 'Perbesar foto Papan nama' }).click();
  const viewer = page.getByRole('dialog');
  await viewer.getByRole('button', { name: 'Foto berikutnya' }).click();
  await expect(viewer.getByText('Meja nomor 8 · Jetis Kulon')).toBeVisible();
  await viewer.getByRole('button', { name: 'Tutup foto' }).click();
  await page.getByRole('button', { name: 'Coba lagi' }).click();
  await expect(page.getByText('Foto tambahan belum bisa dimuat.')).toHaveCount(0);
  await expect(page.locator('.photo-grid figure')).toHaveCount(2);
});

test('Prapen social and phone links never appear as Jetis contact options', async ({ page }) => {
  await mockDiscovery(page);
  const social = page.locator('main a[href*="instagram.com"]');
  for (const path of ['/contact', '/outlets/prapen', '/menu?cabang=prapen']) {
    await page.goto(path);
    await expect(social).toHaveAttribute('href', 'https://www.instagram.com/warkopyareh2prapen/');
    await expect(page.locator('main a[href^="tel:"]')).toHaveAttribute('href', 'tel:0821-3735-4606');
  }
  await page.getByRole('button', { name: 'Jetis Kulon' }).click();
  await expect(page.getByText('Menu Jetis Kulon belum diterbitkan.')).toBeVisible();
  await expect(social).toHaveCount(0);
  await page.goto('/outlets/jetis-kulon');
  await expect(social).toHaveCount(0);
  await expect(page.locator('main a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator('.photo-grid figure')).toHaveCount(2);
});

test('share the selected outlet map or expose a manual copy when unavailable', async ({ page }) => {
  await mockDiscovery(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (data: ShareData) => {
        document.documentElement.dataset.sharedUrl = data.url;
      },
    });
  });
  const share = page.getByRole('button', { name: 'Bagikan lokasi' });
  const map = page.getByRole('link', { name: 'Petunjuk Arah Google Maps' });
  const destinations = new Set<string>();
  for (const slug of ['jetis-kulon', 'prapen']) {
    await page.goto('/outlets/' + slug, { waitUntil: 'networkidle' });
    const url = await map.getAttribute('href');
    expect(url).toBeTruthy();
    await share.click();
    await expect(page.locator('html')).toHaveAttribute('data-shared-url', url!);
    destinations.add(url!);
  }
  expect(destinations.size).toBe(2);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await share.click();
  await expect(page.getByLabel('Tautan lokasi')).toHaveValue((await map.getAttribute('href'))!);
});

test('keyboard and touch navigation, branch selection and address copy', async ({ page, browserName }) => {
  const { catalogs, writes } = await mockDiscovery(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const skip = page.getByRole('link', { name: 'Lewati ke konten utama' });
  // WebKit on Windows skips links in its default Tab order. Exercise activation
  // there and verify first-Tab navigation independently on Chromium.
  if (browserName === 'webkit') await skip.focus();
  else await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main-content$/);
  await page.getByRole('link', { name: 'Pilih cabang' }).click();
  await expect(page).toHaveURL(/#outlets$/);
  await page.getByRole('link', { name: 'Prapen', exact: true }).click();
  await page.getByRole('button', { name: 'Salin alamat' }).click();
  await expect(page.getByText(/Alamat disalin|Pilih teks alamat/)).toBeVisible();
  await page.getByRole('link', { name: 'Menu Prapen' }).click();
  await expect(page.getByText('Menu Prapen belum diterbitkan.')).toBeVisible();
  expect(catalogs).not.toContain('jetis-kulon');
  await page.getByRole('button', { name: 'Jetis Kulon' }).click();
  await expect(page.getByText('Menu Jetis Kulon belum diterbitkan.')).toBeVisible();
  await page.getByRole('link', { name: 'Lihat alamat cabang' }).click();
  await expect(page).toHaveURL(/outlets\/jetis-kulon$/);
  for (const path of ['/menu', '/gallery', '/contact', '/outlets', '/']) {
    await page.locator('.shop-dock a[href="' + path + '"]').click();
    await expect(page).toHaveURL(path);
  }
  await page.getByRole('link', { name: 'Masuk', exact: true }).click();
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await expect(page.locator('input:invalid').first()).toBeFocused();
  await page.getByRole('link', { name: /kode email/ }).click();
  await expect(page).toHaveURL('/otp');
  expect(writes).toEqual([]);
});

test.describe('PWA', () => {
  test.use({ serviceWorkers: 'allow' });
  test('offline fallback caches anonymous assets only', async ({ page, context, browserName }) => {
    // Seed an earlier install before the app can register the current worker.
    await page.goto('/offline.html');
    await page.evaluate(async () => {
      const legacy = await caches.open('warkop-yareh-pwa-v2');
      await legacy.put('/account', new Response('stale session'));
      await caches.open('unrelated-app');
    });
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await expect.poll(() => page.evaluate(() => caches.keys())).not.toContain('warkop-yareh-pwa-v2');
    expect(await page.evaluate(() => caches.keys())).toContain('unrelated-app');
    await page.goto('/login');
    const paths = await page.evaluate(async () => {
      const entries = await Promise.all(
        (await caches.keys()).map(async (name) =>
          (await (await caches.open(name)).keys()).map((req) => new URL(req.url).pathname),
        ),
      );
      return entries.flat().sort();
    });
    expect(paths).toEqual([
      '/brand/emblem.svg',
      '/icons/icon-192x192.png',
      '/icons/icon-512x512.png',
      '/icons/icon-maskable-512x512.png',
      '/manifest.webmanifest',
      '/offline.html',
    ]);
    if (browserName === 'chromium') {
      await context.setOffline(true);
      try {
        await page.goto('/account');
        await expect(page.locator('h1')).toHaveText('Koneksi terputus');
      } finally {
        await context.setOffline(false);
      }
      await page.getByRole('link', { name: 'Buka beranda lagi' }).click();
      await expect(page).toHaveURL('/');
    }
    if (process.env.CAPTURE_DOCS === '1' && browserName === 'chromium') {
      await page.goto('/offline.html');
      await page.screenshot({ path: resolve('docs/screenshots/web/offline.png') });
    }
  });
});

async function mockDiscovery(page: Page, branches = [jetis, prapen]) {
  const catalogs: string[] = [];
  const writes: string[] = [];
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const headers = {
      'Access-Control-Allow-Origin': process.env.E2E_WEB_URL!,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'authorization,content-type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (req.method() !== 'GET' && !url.pathname.endsWith('/auth/refresh')) writes.push(url.pathname);
    if (url.pathname.endsWith('/catalog')) catalogs.push(url.searchParams.get('branchId') ?? '');
    const data = url.pathname.endsWith('/branches')
      ? branches
      : url.pathname.endsWith('/catalog')
        ? { categories: [], products: [] }
        : [];
    return route.fulfill({ headers, json: { success: true, data } });
  });
  return { catalogs, writes };
}

test('rendered public pages have canonical identity and no commerce fixtures', async ({
  page,
  request,
}, info) => {
  const { writes } = await mockDiscovery(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  const titles = new Set<string>();
  const metrics = [];
  for (const path of routes) {
    const response = await page.goto(path, { waitUntil: 'networkidle' });
    expect(response?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('body')).not.toContainText(forbidden);
    await expect(page.locator('a[href="/checkout"],a[href="/cart"]')).toHaveCount(0);
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
    expect(new URL(canonical!).pathname).toBe(path);
    titles.add(await page.title());
    metrics.push(
      await page.evaluate(() => {
        const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        return {
          path: location.pathname,
          requests: entries.length,
          scriptBytes: entries
            .filter((entry) => entry.initiatorType === 'script')
            .reduce((sum, entry) => sum + entry.encodedBodySize, 0),
        };
      }),
    );
  }
  await info.attach('public-resource-samples', {
    body: JSON.stringify(metrics),
    contentType: 'application/json',
  });
  expect(titles.size).toBe(routes.length);
  expect(errors).toEqual([]);
  expect(writes).toEqual([]);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).sort()).toEqual(
    [...routes].sort(),
  );
  for (const path of ['/offline.html', '/manifest.webmanifest']) {
    const resource = await request.get(path);
    expect(resource.status()).toBe(200);
    const text = await resource.text();
    expect(text).toContain('Warkop');
    expect(text).not.toMatch(forbidden);
  }
  expect((await request.get('/outlets/tidak-ada')).status()).toBe(404);
});

test('switching outlets ignores a late catalog response from the previous selection', async ({ page }) => {
  await mockDiscovery(page);
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let finish!: () => void;
  const settled = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route('**/catalog?branchId=prapen', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    await pending;
    try {
      await route.fulfill({
        status: 503,
        headers: {
          'Access-Control-Allow-Origin': process.env.E2E_WEB_URL!,
          'Access-Control-Allow-Credentials': 'true',
        },
        json: { success: false },
      });
    } finally {
      finish();
    }
  });
  const catalog = page.waitForRequest(
    (request) => request.method() === 'GET' && request.url().endsWith('/catalog?branchId=prapen'),
  );
  try {
    await page.goto('/menu?cabang=prapen');
    await catalog;
    await page.getByRole('button', { name: 'Jetis Kulon' }).click();
    await expect(page.getByText('Menu Jetis Kulon belum diterbitkan.')).toBeVisible();
  } finally {
    release();
  }
  await settled;
  await expect(page.getByText('Menu Jetis Kulon belum diterbitkan.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Coba lagi/i })).toHaveCount(0);
});

test('Prapen never shows the main outlet catalog when its API record is missing', async ({ page }) => {
  const { catalogs } = await mockDiscovery(page, [jetis]);
  await page.goto('/menu?cabang=prapen');
  await expect(page.locator('main')).toContainText(/Prapen/i);
  await expect(page.getByRole('button', { name: /Coba lagi/i }).first()).toBeVisible();
  expect(catalogs).toEqual([]);
  await expect(page.getByTestId('published-menu')).toHaveCount(0);
});

test('direct private URLs do not expose active ordering on the public build', async ({ page }) => {
  const { writes } = await mockDiscovery(page);
  for (const path of ['/cart', '/checkout', '/qr/unknown', '/table/unknown']) {
    const response = await page.goto(path);
    expect(response?.status()).toBeLessThan(500);
    await expect(page.getByRole('button', { name: /Lanjut ke pembayaran|Tambah ke keranjang/i })).toHaveCount(
      0,
    );
    await expect(page.getByText('Browser Test Latte')).toHaveCount(0);
    expect(
      response?.headers()['x-robots-tag']?.includes('noindex') || new URL(page.url()).pathname === '/menu',
    ).toBeTruthy();
  }
  expect(writes).toEqual([]);
});

test('outlet directions, keyboard access and responsive layout', async ({ page }, info) => {
  await mockDiscovery(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [branch, code] of [
    ['Jetis Kulon', 'MPVJ%2B2G'],
    ['Prapen', 'MQM3%2BXJ'],
  ]) {
    const link = page.getByRole('link', { name: 'Buka rute ke ' + branch }).first();
    await expect(link).toHaveAttribute('href', new RegExp(code, 'i'));
    await link.focus();
    await expect(link).toBeFocused();
  }
  for (const width of [320, 375, 390, 600, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
    if ([320, 768, 1440].includes(width)) {
      await info.attach('home-' + width, {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
      });
    }
  }
});

for (const path of routes) {
  test('public accessibility at 320px on ' + path, async ({ page }) => {
    await mockDiscovery(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    const violations = (
      await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    ).violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    expect(violations, path + ' ' + violations.map((v) => v.id)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  });
}
