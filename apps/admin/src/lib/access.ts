const groups = {
  staff: [
    'STAFF',
    'CASHIER',
    'KITCHEN',
    'MANAGER',
    'ADMIN',
    'OWNER',
    'SUPERADMIN',
  ],
  tables: ['STAFF', 'CASHIER', 'MANAGER', 'ADMIN', 'OWNER', 'SUPERADMIN'],
  cash: ['CASHIER', 'MANAGER', 'ADMIN', 'OWNER', 'SUPERADMIN'],
  management: ['MANAGER', 'ADMIN', 'OWNER', 'SUPERADMIN'],
  editorial: ['ADMIN', 'OWNER', 'SUPERADMIN'],
  catalog: ['ADMIN', 'SUPERADMIN'],
};

export const capabilities = {
  operations: process.env.NEXT_PUBLIC_OPERATIONS === 'true',
  analytics: process.env.NEXT_PUBLIC_ANALYTICS === 'true',
};

type Route = {
  label: string;
  group: 'Layanan' | 'Cabang' | 'Publikasi' | 'Pengelolaan';
  roles: keyof typeof groups;
  requires?: keyof typeof capabilities;
};

export const routes: Readonly<Record<string, Route>> = {
  '/': { label: 'Ringkasan', group: 'Layanan', roles: 'staff' },
  '/orders': { label: 'Pesanan', group: 'Layanan', roles: 'staff' },
  '/kitchen': { label: 'Dapur', group: 'Layanan', roles: 'staff' },
  '/tables': { label: 'Meja', group: 'Layanan', roles: 'tables' },
  '/pos': {
    label: 'Kasir',
    group: 'Layanan',
    roles: 'cash',
    requires: 'operations',
  },
  '/shifts': { label: 'Shift kasir', group: 'Layanan', roles: 'cash' },
  '/branches': { label: 'Data cabang', group: 'Cabang', roles: 'staff' },
  '/inventory': { label: 'Persediaan', group: 'Cabang', roles: 'staff' },
  '/products': { label: 'Menu', group: 'Publikasi', roles: 'catalog' },
  '/gallery': { label: 'Foto', group: 'Publikasi', roles: 'editorial' },
  '/site-content': {
    label: 'Naskah situs',
    group: 'Publikasi',
    roles: 'editorial',
  },
  '/analytics': {
    label: 'Penjualan',
    group: 'Pengelolaan',
    roles: 'management',
    requires: 'analytics',
  },
  '/marketing': {
    label: 'Kampanye',
    group: 'Pengelolaan',
    roles: 'management',
  },
  '/users': { label: 'Pengguna', group: 'Pengelolaan', roles: 'management' },
  '/settings': {
    label: 'Pengaturan',
    group: 'Pengelolaan',
    roles: 'management',
  },
};

export function canOpen(
  path: string,
  role: string,
  flags = capabilities
): boolean {
  const route = routes[path === '/pos/shifts' ? '/shifts' : path];
  return (
    !!route &&
    groups[route.roles]?.includes(role) === true &&
    (!route.requires || flags[route.requires])
  );
}

export function staffDestination(requested: string | null, role: string) {
  return requested && requested.startsWith('/') && canOpen(requested, role)
    ? requested
    : '/';
}
