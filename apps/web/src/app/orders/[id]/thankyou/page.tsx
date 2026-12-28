'use client';

import { useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useOrder } from '@/features/orders/orders.hooks';
import { useAuthStore } from '@/stores/auth.store';
import { api } from '@/lib/api';

const ratings = [
  ['productRating', 'Makanan dan minuman'],
  ['serviceRating', 'Pelayanan'],
  ['atmosphereRating', 'Suasana dan kebersihan'],
] as const;

function Review({ id }: { id: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(event.currentTarget);
    setStatus('sending');
    try {
      await api.post('/orders/' + encodeURIComponent(id) + '/feedback', {
        productRating: Number(data.get('productRating')),
        serviceRating: Number(data.get('serviceRating')),
        atmosphereRating: Number(data.get('atmosphereRating')),
        comment: String(data.get('comment') ?? '').trim(),
      });
      setStatus('sent');
    } catch { setStatus('error'); }
  }
  return status === 'sent' ? <p role="status">Terima kasih. Ulasanmu sudah kami terima.</p> :
    <form onSubmit={send}>
      <p>Beri nilai dari 1 (kurang) sampai 5 (sangat baik).</p>
      {ratings.map(([name,label]) => <fieldset key={name}>
        <legend>{label}</legend>
        <div className="flex flex-wrap gap-2">
          {[1,2,3,4,5].map(score => <label key={score} className="rating">
            <input type="radio" name={name} value={score} required />{score}
          </label>)}
        </div>
      </fieldset>)}
      <label>Komentar (opsional)<textarea className="rounded-lg border p-3" rows={3} name="comment" maxLength={500} /></label>
      {status === 'error' && <p role="alert">Ulasan belum terkirim. Periksa koneksi atau lihat kembali pesananmu.</p>}
      <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Mengirim…' : 'Kirim ulasan'}</button>
    </form>;
}

export default function ThankYouPage() {
  const {id} = useParams<{id:string}>();
  const userId = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  const ready = useAuthStore(s => s.isInitialized);
  const order = useOrder(id, !!userId);
  const tracking = '/order/track/' + encodeURIComponent(id);
  return <main className="shop-main access">
    <div className="board-wrap board-page">
      <h1>Ulasan pesanan</h1>
      {!ready ? <p role="status">Memeriksa sesi…</p>
        : !userId ? <Link className="board-link" href={'/login?returnTo='+encodeURIComponent('/orders/'+id+'/thankyou')}>Masuk untuk melihat pesanan</Link>
        : order.isPending ? <p role="status">Memeriksa pesanan…</p>
        : order.isError ? <div role="alert"><p>Pesanan belum bisa dimuat.</p><button onClick={() => void order.refetch()}>Coba lagi</button></div>
        : order.data.id !== id || order.data.userId !== userId ? <p>Pesanan ini tidak tersedia untuk akunmu.</p>
        : order.data.status === 'COMPLETED' ? <Review key={id} id={id}/>
        : <p>{order.data.status === 'CANCELLED' ? 'Pesanan ini dibatalkan.' : 'Kamu bisa memberi ulasan setelah pesanan selesai.'}</p>}
      <Link className="board-link" href={tracking}>Lacak pesanan</Link>
    </div>
  </main>;
}
