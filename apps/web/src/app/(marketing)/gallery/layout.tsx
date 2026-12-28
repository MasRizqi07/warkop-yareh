import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata(
  'Galeri',
  "Kenali papan nama dan ruang dalam Warkop Ya'reh Jetis Kulon. Temukan juga alamat dan Instagram cabang Prapen.",
  '/gallery'
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
