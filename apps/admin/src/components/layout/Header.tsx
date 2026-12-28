'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, LogOut, SunMoon } from 'lucide-react';
import { useStaff } from '@/components/auth/admin-session-boundary';
import { adminLogout } from '@/lib/api';

export function Header({
  onMenuClick,
  open,
}: {
  onMenuClick: () => void;
  open: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const profile = useStaff();
  async function signOut() {
    setBusy(true);
    try {
      await adminLogout();
      router.replace('/login');
    } catch {
      router.replace('/login?logout=offline');
    }
  }
  return (
    <header className="sticky top-0 z-30 flex min-w-0 flex-wrap items-center gap-3 border-b border-border-subtle bg-surface-card px-4 py-3 sm:px-6">
      <button
        className="flex items-center gap-2 lg:hidden"
        onClick={onMenuClick}
        aria-controls="staff-menu"
        aria-expanded={open}
      >
        <Menu aria-hidden size={20} /> Menu
      </button>
      <div className="hidden min-w-0 flex-1 sm:block">
        <p className="font-bold">{profile.name}</p>
        <p className="text-sm text-text-secondary">
          {profile.role}
          {profile.branchId && ' · ' + profile.branchId}
        </p>
      </div>
      <button
        aria-label="Ganti tema terang atau gelap"
        title="Ganti tema"
        className="ml-auto grid place-items-center rounded-lg"
        onClick={() => {
          const light = document.documentElement.classList.toggle('light');
          document.documentElement.classList.toggle('dark', !light);
          document.documentElement.dataset.theme = light ? 'light' : 'dark';
          try {
            localStorage.setItem('staff-theme', light ? 'light' : 'dark');
          } catch {
            /* Storage can be disabled. */
          }
        }}
      >
        <SunMoon aria-hidden size={20} />
      </button>
      <button
        disabled={busy}
        onClick={signOut}
        className="flex items-center gap-2 rounded-lg border border-border-subtle px-3 text-sm font-semibold"
      >
        <LogOut aria-hidden size={17} /> {busy ? 'Keluar…' : 'Keluar'}
      </button>
    </header>
  );
}
