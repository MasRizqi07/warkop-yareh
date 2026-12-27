'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  apiFetch,
  clearAdminToken,
  STAFF_SESSION_EVENT,
  type AdminUser,
} from '@/lib/api';
import { canOpen, routes } from '@/lib/access';

const StaffContext = createContext<AdminUser | null>(null);

export function useStaff() {
  const user = useContext(StaffContext);
  if (!user) throw new Error('Profil staf belum siap');
  return user;
}

export function AdminSessionBoundary({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  useEffect(() => {
    try {
      if (localStorage.getItem('staff-theme') !== 'light') return;
      document.documentElement.classList.replace('dark', 'light');
      document.documentElement.dataset.theme = 'light';
    } catch {
      /* A blocked storage area leaves the default theme intact. */
    }
  }, []);
  if (pathname === '/login') return children;
  return (
    <StaffSession key={pathname} path={pathname}>
      {children}
    </StaffSession>
  );
}

function StaffSession({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<{ user?: AdminUser; error?: string }>(
    {}
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let latest = 0;
    async function check() {
      const request = ++latest;
      try {
        const { data } = await apiFetch<{ data: AdminUser }>('/auth/me', {
          signal: controller.signal,
        });
        if (controller.signal.aborted || request !== latest) return;
        if (!canOpen('/', data.role)) {
          clearAdminToken();
          throw new Error('Akun ini tidak memiliki akses portal staf.');
        }
        setSession({ user: data });
      } catch (error) {
        if (!controller.signal.aborted && request === latest)
          setSession({
            error:
              error instanceof Error
                ? error.message
                : 'Sesi tidak dapat diverifikasi.',
          });
      }
    }
    void check();
    const onReturn = () => {
      if (!controller.signal.aborted && document.visibilityState === 'visible')
        void check();
    };
    function onSessionChange(event: StorageEvent) {
      if (event.key !== STAFF_SESSION_EVENT) return;
      controller.abort();
      clearAdminToken();
      setSession({
        error: 'Sesi berubah di tab lain. Masuk lagi untuk melanjutkan.',
      });
      window.location.replace('/login');
    }
    window.addEventListener('storage', onSessionChange);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      controller.abort();
      window.removeEventListener('storage', onSessionChange);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [attempt, path]);

  useEffect(() => {
    document.title =
      (routes[path]?.label ?? 'Portal staf') + " | Warkop Ya'reh";
  }, [path]);

  const { user, error } = session;
  const allowed = user && canOpen(path, user.role);
  if (allowed)
    return (
      <StaffContext.Provider
        key={[user.id, user.branchId, user.role].join(':')}
        value={user}
      >
        {children}
      </StaffContext.Provider>
    );
  return (
    <main className="mx-auto w-full max-w-md space-y-5 p-6">
      <h1 className="text-2xl font-bold">
        {user
          ? 'Akses terbatas'
          : error
            ? 'Sesi tidak tersedia'
            : 'Memeriksa akses staf'}
      </h1>
      {user ? (
        <>
          <p>Halaman ini belum aktif atau tidak tersedia untuk peran Anda.</p>
          <Link className="underline" href="/">
            Kembali ke ringkasan
          </Link>
        </>
      ) : error ? (
        <>
          <p role="alert">{error}</p>
          <button
            className="mr-4 rounded-lg border px-4"
            onClick={() => {
              setSession({});
              setAttempt((value) => value + 1);
            }}
          >
            Coba lagi
          </button>
          <Link className="underline" href="/login">
            Masuk
          </Link>
        </>
      ) : (
        <p role="status">Memuat profil…</p>
      )}
    </main>
  );
}
