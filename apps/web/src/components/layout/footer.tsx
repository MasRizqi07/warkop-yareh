import Link from 'next/link';
import { NAV_LINKS, SITE } from '@/lib/constants';

export function Footer() {
  return <footer className="shop-footer">
    <div className="board-wrap">
      <strong>{SITE.name} · Surabaya</strong>
      <nav aria-label="Navigasi footer">
        {NAV_LINKS.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
      </nav>
      <p>Alamat dan jam buka terakhir diperiksa pada 17 September 2026.</p>
    </div>
  </footer>;
}
