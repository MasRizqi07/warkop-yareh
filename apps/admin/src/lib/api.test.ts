import { afterEach, expect, it, vi } from 'vitest';
import {
  adminLogin,
  adminLogout,
  STAFF_SESSION_EVENT,
  apiFetch,
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from './api';

afterEach(() => {
  clearAdminToken();
  localStorage.removeItem(STAFF_SESSION_EVENT);
  vi.unstubAllGlobals();
});

it('menutup sesi pelanggan tanpa menyimpan token sebagai staf', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        data: { accessToken: 'customer-only', user: { role: 'CUSTOMER' } },
      })
    )
    .mockResolvedValueOnce(Response.json({}));
  vi.stubGlobal('fetch', fetchMock);
  setAdminToken('previous-staff');
  await expect(adminLogin('customer@example.test', 'test')).rejects.toThrow(
    'admin portal access'
  );
  expect(getAdminToken()).toBeNull();
  expect(fetchMock.mock.calls[1][0]).toMatch(/\/auth\/logout$/);
});

it('mengirim tanda keluar tanpa membagikan token saat pencabutan gagal', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(null, { status: 503 }))
  );
  setAdminToken('test-token');
  await expect(adminLogout()).rejects.toThrow('Sesi belum dicabut');
  expect(getAdminToken()).toBeNull();
  expect(localStorage.getItem(STAFF_SESSION_EVENT)).toBeTruthy();
  expect(localStorage.getItem(STAFF_SESSION_EVENT)).not.toContain('test-token');
});

it('memakai satu refresh untuk permintaan yang bersamaan', async () => {
  const fetchMock = vi.fn(async (url: string, options: RequestInit) => {
    if (url.endsWith('/auth/refresh')) {
      return Response.json({ data: { accessToken: 'renewed' } });
    }
    return Response.json({
      authorization: new Headers(options.headers).get('authorization'),
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  const results = await Promise.all([
    apiFetch('/auth/me'),
    apiFetch('/orders'),
  ]);
  expect(
    fetchMock.mock.calls.filter(([url]) => url.endsWith('/auth/refresh'))
  ).toHaveLength(1);
  expect(results).toEqual(Array(2).fill({ authorization: 'Bearer renewed' }));
});

it('mengabaikan refresh lama setelah staf keluar dan akun berganti', async () => {
  const refresh = Promise.withResolvers<Response>();
  vi.stubGlobal(
    'fetch',
    vi.fn(() => refresh.promise)
  );
  const pending = apiFetch('/orders');
  clearAdminToken();
  setAdminToken('other');
  refresh.resolve(Response.json({ data: { accessToken: 'previous' } }));
  await expect(pending).rejects.toThrow('Sesi telah berubah');
  expect(getAdminToken()).toBe('other');
});
