'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, BookOpen, MapPin, Images, Phone } from 'lucide-react';

const destinations = [
  {href:'/', label:'Beranda', Icon:House},
  {href:'/menu', label:'Menu', Icon:BookOpen},
  {href:'/outlets', label:'Cabang', Icon:MapPin},
  {href:'/gallery', label:'Galeri', Icon:Images},
  {href:'/contact', label:'Kontak', Icon:Phone},
];

function subscribe(fn: () => void) {
  window.addEventListener('online', fn);
  window.addEventListener('offline', fn);
  return () => {
    window.removeEventListener('online', fn);
    window.removeEventListener('offline', fn);
  };
}

export function PwaBottomDock() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const path = usePathname();
  return <>
    {!online && <p className="shop-offline" role="status">Koneksi terputus. Informasi mungkin belum diperbarui.</p>}
    <nav className="shop-dock" aria-label="Navigasi ponsel">
      {destinations.map(({href,label,Icon}) => <Link key={href} href={href} aria-current={path === href || path.startsWith(href+'/') ? 'page' : undefined}>
        <Icon size={20} aria-hidden/>{label}
      </Link>)}
    </nav>
  </>;
}
