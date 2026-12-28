'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import type { User } from '@warkop-yareh/types';
import type { ApiEnvelope } from '@/features/api/contracts';

type Flow = 'login' | 'register' | 'otp';
const titles = { login: 'Masuk ke akun', register: 'Daftar akun', otp: 'Masuk lewat email' };

export function AccessForm({ flow, destination }: { flow: Flow; destination: string }) {
  const router = useRouter();
  const [sentTo, setSentTo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [registered, setRegistered] = useState(false);
  const next = destination === '/' ? '' : '?returnTo=' + encodeURIComponent(destination);
  const register = flow === 'register';
  const otp = flow === 'otp';
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? '');
    const email = sentTo || field('email').trim();
    const password = field('password');
    setError('');
    setBusy(true);
    try {
      if (register) {
        const phone = field('phone').trim();
        await api.post('/auth/register', { email, password, name: field('name').trim(),
          ...(phone ? { phone } : {}), whatsAppMarketingOptIn: data.has('optIn') });
        setRegistered(true);
        return;
      }
      if (otp && !sentTo) {
        await api.post('/auth/otp/send', { email });
        setSentTo(email);
        return;
      }
      const response = await api.post<ApiEnvelope<{accessToken: string; user?: User}>>(
        otp ? '/auth/otp/verify' : '/auth/login',
        otp ? { email, code: field('code') } : { email, password }
      );
      const { accessToken, user } = response.data.data;
      const profile = user ?? (await api.get<ApiEnvelope<User>>('/auth/me', {
        headers: { Authorization: 'Bearer ' + accessToken },
      })).data.data;
      useAuthStore.getState().setAuth(profile, accessToken);
      router.replace(destination);
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(!status || status >= 500 ? 'Layanan belum bisa dihubungi. Coba lagi.'
        : status === 429 ? 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
        : register ? 'Pendaftaran gagal. Periksa data atau masuk jika sudah punya akun.'
        : sentTo ? 'Kode salah atau sudah kedaluwarsa.'
        : otp ? 'Kode belum bisa dikirim. Periksa alamat email.'
        : 'Email atau kata sandi salah.');
    } finally {
      setBusy(false);
    }
  };
  return <main className="shop-main access">
    <div className="board-wrap board-page">
      <h1>{registered ? 'Akun berhasil dibuat' : titles[flow]}</h1>
      {registered ? <p role="status">Sekarang kamu bisa masuk dengan alamat email yang terdaftar.</p> :
      <form onSubmit={submit}>
        {register && <label>Nama lengkap<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>}
        {sentTo ? <>
          <p role="status">Masukkan kode yang dikirim ke {sentTo}.</p>
          <label>Kode OTP 6 digit<input key="code" name="code" autoComplete="one-time-code" inputMode="numeric" required pattern="[0-9]{6}" maxLength={6} /></label>
        </> : <label>Alamat email<input key="email" name="email" required type="email" autoComplete="email" /></label>}
        {register && <label>Nomor WhatsApp (opsional)<input name="phone" autoComplete="tel" type="tel" pattern="[+]?[0-9]{8,15}" title="Masukkan 8 sampai 15 angka, boleh diawali +" /></label>}
        {!otp && <label>Kata sandi<input name="password" required type="password" minLength={register ? 12 : 1}
          autoComplete={register ? 'new-password' : 'current-password'} aria-describedby={register ? 'password-hint' : undefined} /></label>}
        {register && <>
          <p id="password-hint">Gunakan minimal 12 karakter.</p>
          <label className="opt-in"><input name="optIn" type="checkbox" />Saya ingin menerima kabar dan promo lewat WhatsApp.</label>
        </>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Memproses…' : register ? 'Buat akun' : otp ? sentTo ? 'Verifikasi dan masuk' : 'Kirim kode' : 'Masuk'}</button>
        {sentTo && <button type="button" disabled={busy} onClick={() => {setSentTo('');setError('');}}>Ganti alamat email</button>}
      </form>}
      <nav aria-label="Pilihan akun">
        {flow === 'login' ? <>
          <Link className="board-link" href={'/otp'+next}>Masuk dengan kode email</Link>
          {process.env.NEXT_PUBLIC_GOOGLE_LOGIN === 'true' && <a className="board-link" href={api.defaults.baseURL+'/auth/google'}>Masuk dengan Google</a>}
          <Link className="board-link" href={'/register'+next}>Daftar akun</Link>
        </> : <Link className="board-link" href={'/login'+next}>Masuk dengan kata sandi</Link>}
      </nav>
    </div>
  </main>;
}
