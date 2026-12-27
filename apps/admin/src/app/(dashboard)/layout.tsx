'use client';

import { useEffect, useRef, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const desktop = matchMedia('(min-width: 64rem)');
    function closeOnDesktop() {
      if (desktop.matches) dialog.current?.close();
    }
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);
  return (
    <div className="min-h-dvh">
      <a
        href="#content"
        className="sr-only z-50 bg-surface-card p-3 focus:not-sr-only focus:fixed"
      >
        Lewati ke isi
      </a>
      <div
        className={
          compact
            ? 'fixed inset-y-0 left-0 hidden w-18 lg:block'
            : 'fixed inset-y-0 left-0 hidden w-64 lg:block'
        }
      >
        <Sidebar compact={compact} onToggle={() => setCompact(!compact)} />
      </div>
      <dialog
        id="staff-menu"
        aria-label="Navigasi staf"
        ref={dialog}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-dvh w-72 max-w-[92vw] bg-surface-card text-text-primary backdrop:bg-black/60"
      >
        <Sidebar onClose={() => dialog.current?.close()} />
      </dialog>
      <div className={compact ? 'lg:pl-18' : 'lg:pl-64'}>
        <Header
          open={open}
          onMenuClick={() => {
            dialog.current?.showModal();
            setOpen(true);
          }}
        />
        <main id="content" tabIndex={-1} className="min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
