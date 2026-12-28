'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandEmblem } from '@warkop-yareh/ui';
import {
  BookOpen,
  Camera,
  ChartColumn,
  ClipboardList,
  Clock3,
  CookingPot,
  FileText,
  LayoutList,
  MapPin,
  Megaphone,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Settings,
  Users,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useStaff } from '@/components/auth/admin-session-boundary';
import { canOpen, routes } from '@/lib/access';

const icons: Record<string, LucideIcon> = {
  '/': LayoutList,
  '/orders': ClipboardList,
  '/kitchen': CookingPot,
  '/tables': Utensils,
  '/pos': Receipt,
  '/shifts': Clock3,
  '/branches': MapPin,
  '/inventory': Package,
  '/products': BookOpen,
  '/gallery': Camera,
  '/site-content': FileText,
  '/users': Users,
  '/marketing': Megaphone,
  '/analytics': ChartColumn,
  '/settings': Settings,
};

type Props = { compact?: boolean; onToggle?: () => void; onClose?: () => void };

export function Sidebar({ compact = false, onToggle, onClose }: Props) {
  const { role } = useStaff();
  const pathname = usePathname();
  const items = Object.entries(routes).filter(([path]) => canOpen(path, role));
  const Toggle = onClose ? X : compact ? PanelLeftOpen : PanelLeftClose;
  return (
    <aside className="flex h-dvh flex-col border-r border-border-subtle bg-surface-card">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle p-3">
        {!compact && (
          <>
            <BrandEmblem aria-hidden className="size-9 text-accent" />
            <span className="grow font-heading font-extrabold">
              Warkop Ya&apos;reh
            </span>
          </>
        )}
        <button
          type="button"
          onClick={onClose ?? onToggle}
          className="grid place-items-center rounded-lg hover:bg-surface-secondary"
          aria-label={
            onClose ? 'Tutup menu' : compact ? 'Perluas menu' : 'Ringkas menu'
          }
          aria-expanded={onToggle ? !compact : undefined}
        >
          <Toggle aria-hidden size={20} />
        </button>
      </div>
      <nav
        aria-label="Menu staf"
        className="grow space-y-5 overflow-y-auto px-3 py-4"
      >
        {Array.from(new Set(items.map(([, item]) => item.group))).map(
          (group) => (
            <section key={group} aria-label={group}>
              <p
                className={
                  compact
                    ? 'sr-only'
                    : 'mb-2 px-3 text-xs font-bold text-text-secondary'
                }
              >
                {group}
              </p>
              <ul className="space-y-2">
                {items
                  .filter(([, item]) => item.group === group)
                  .map(([href, item]) => {
                    const Icon = icons[href];
                    return (
                      <li key={href}>
                        <Link
                          prefetch={false}
                          href={href}
                          title={item.label}
                          aria-current={pathname === href ? 'page' : undefined}
                          onClick={onClose}
                          className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm hover:bg-surface-secondary aria-[current=page]:bg-primary aria-[current=page]:font-bold aria-[current=page]:text-on-primary"
                        >
                          <Icon aria-hidden size={19} className="shrink-0" />
                          <span className={compact ? 'sr-only' : ''}>
                            {item.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </section>
          )
        )}
      </nav>
    </aside>
  );
}
