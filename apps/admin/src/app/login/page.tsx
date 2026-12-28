'use client';

import { type FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { BrandEmblem } from '@warkop-yareh/ui';
import { adminLogin } from '@/lib/api';
import { staffDestination } from '@/lib/access';
import {
  fieldClass,
  primaryButtonClass,
  Notice,
} from '@/components/management/page-kit';

export default function AdminLoginPage() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    document.title = "Masuk staf | Warkop Ya'reh";
    if (new URLSearchParams(location.search).get('logout') === 'offline')
      queueMicrotask(() =>
        setError(
          'Akses di tab ini sudah ditutup. Sesi server belum dapat dikonfirmasi. Coba lagi setelah tersambung.'
        )
      );
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      const user = await adminLogin(
        String(fields.get('email')).trim(),
        String(fields.get('password'))
      );
      router.replace(
        staffDestination(
          new URLSearchParams(location.search).get('redirect_url'),
          user.role
        )
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Gagal masuk. Coba lagi.'
      );
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <section className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface-card p-6 sm:p-9">
        <div className="mb-8 flex items-center gap-3 border-b border-border-subtle pb-6 font-heading text-xl font-extrabold">
          <BrandEmblem className="size-10 text-accent" /> Warkop Ya&apos;reh
        </div>
        <h1 className="font-heading text-3xl font-bold">Masuk staf</h1>
        <p className="mt-2 text-text-secondary">
          Gunakan akun yang terdaftar di cabang Anda.
        </p>
        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          {error && <Notice tone="error">{error}</Notice>}
          <label className="block font-semibold">
            Email
            <input
              name="email"
              autoComplete="username"
              className={fieldClass + ' mt-2'}
              required
              type="email"
            />
          </label>
          <div>
            <label className="font-semibold" htmlFor="staff-password">
              Password
            </label>
            <div className="relative mt-2">
              <input
                name="password"
                autoComplete="current-password"
                className={fieldClass + ' pr-14'}
                id="staff-password"
                type={visible ? 'text' : 'password'}
                required
              />
              <button
                aria-label={
                  visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                }
                className="absolute right-1 top-1/2 grid -translate-y-1/2 place-items-center rounded-lg"
                onClick={() => setVisible(!visible)}
                type="button"
              >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>
          <button
            disabled={busy}
            type="submit"
            className={primaryButtonClass + ' w-full'}
          >
            {busy ? 'Memeriksa akun…' : 'Sign in to terminal'}
          </button>
        </form>
      </section>
    </main>
  );
}
