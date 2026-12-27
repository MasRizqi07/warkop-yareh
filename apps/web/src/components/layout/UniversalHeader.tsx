'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun, ShoppingBag, UserRound } from 'lucide-react';
import { useThemeStore, useCartStore } from '@/stores';
import { useAuthStore } from '@/stores/auth.store';
import { NAV_LINKS } from '@/lib/constants';
import { customer, OPERATIONS_ENABLED } from '@/lib/feature-flags';
import { getAdminUrl } from '@/lib/admin-url';

export function UniversalHeader() {
  const path = usePathname();
  const isDark = useThemeStore(s => s.isDark);
  const toggle = useThemeStore(s => s.toggle);
  const user = useAuthStore(s => s.isAuthenticated ? s.user : null);
  const count = useCartStore(s => s.items.reduce((n, item) => n + item.quantity, 0));
  return (
    <header className="shop-header">
      <div className="board-wrap shop-bar">
        <Link className="shop-logo" href="/" aria-label="Warkop Ya'reh, beranda">
          <Image src="/brand/emblem.svg" unoptimized width={44} height={44} alt="" />
          Ya&apos;reh
        </Link>
        <nav aria-label="Navigasi utama">
          {[{href: '/', label: 'Beranda'}, ...NAV_LINKS].map(({href,label}) =>
            <Link key={href} href={href} aria-current={path === href || path.startsWith(href+'/') ? 'page' : undefined}>{label}</Link>
          )}
        </nav>
        <div className="shop-tools">
          {OPERATIONS_ENABLED && user && user.role !== 'CUSTOMER' && <a className="shop-staff" href={getAdminUrl('/')}>Portal staf</a>}
          {customer.checkout && <Link href="/cart" aria-label={`Keranjang, ${count} item`}><ShoppingBag size={20}/>{count || null}</Link>}
          <button onClick={toggle} type="button" aria-label={isDark ? 'Gunakan tema terang' : 'Gunakan tema gelap'}>
            {isDark ? <Sun size={20}/> : <Moon size={20}/>}
          </button>
          <Link className="shop-login" href={user ? '/profile' : '/login'} aria-label={user ? 'Buka profil' : 'Masuk'}>
            <UserRound size={18} aria-hidden/><span>{user ? 'Profil' : 'Masuk'}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
