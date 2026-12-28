import { describe, expect, it } from 'vitest';
import { canOpen, routes, staffDestination } from './access';

const off = { operations: false, analytics: false };
const on = { operations: true, analytics: true };
const shared = ['/', '/orders', '/kitchen', '/branches', '/inventory'];
const service = [...shared, '/tables'];
const cash = [...service, '/shifts', '/pos'];
const management = [...cash, '/analytics', '/marketing', '/users', '/settings'];
const editorial = [...management, '/gallery', '/site-content'];
const all = [...editorial, '/products'];

describe('Portal staf', () => {
  it.each(
    Object.entries({
      CUSTOMER: [],
      UNKNOWN: [],
      STAFF: service,
      KITCHEN: shared,
      CASHIER: cash,
      MANAGER: management,
      OWNER: editorial,
      ADMIN: all,
      SUPERADMIN: all,
    })
  )('membatasi rute untuk %s', (role, allowed) => {
    expect(
      Object.keys(routes)
        .filter((path) => canOpen(path, role, on))
        .sort()
    ).toEqual([...allowed].sort());
  });

  it('memisahkan akses penyelesaian shift dari penjualan baru', () => {
    expect(canOpen('/pos', 'ADMIN', off)).toBe(false);
    expect(canOpen('/analytics', 'ADMIN', off)).toBe(false);
    expect(canOpen('/pos/shifts', 'CASHIER', off)).toBe(true);
    expect(canOpen('/pos/shifts', 'STAFF', on)).toBe(false);
  });

  it('hanya melanjutkan ke tujuan portal yang diizinkan', () => {
    for (const path of [
      null,
      '//example.org',
      '/login',
      '/orders?x',
      '/users',
      '/removed',
    ]) {
      expect(staffDestination(path, 'STAFF')).toBe('/');
    }
    expect(staffDestination('/orders', 'STAFF')).toBe('/orders');
  });
});
