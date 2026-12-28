'use client';

import { useState } from 'react';
import { Copy, Share2 } from 'lucide-react';

type Props = { address: string; mapUrl: string; branch: string };

export function CopyAddress({ address, mapUrl, branch }: Props) {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState(false);

  async function copy(value: string) {
    setManual(false);
    try {
      await navigator.clipboard.writeText(value);
      setMessage(value === mapUrl ? 'Tautan peta disalin.' : 'Alamat disalin.');
    } catch {
      setManual(value === mapUrl);
      setMessage(
        value === mapUrl
          ? 'Salin tautan di bawah ini.'
          : 'Pilih teks alamat di atas untuk menyalin secara manual.',
      );
    }
  }

  async function share() {
    setMessage('');
    setManual(false);
    if (!navigator.share) return copy(mapUrl);
    try {
      await navigator.share({ title: "Warkop Ya'reh " + branch, text: address, url: mapUrl });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setMessage('Salin tautan di bawah ini.');
      setManual(true);
    }
  }

  return (
    <div className="location-tools">
      <button type="button" onClick={() => void copy(address)}>
        <Copy size={17} aria-hidden />
        Salin alamat
      </button>
      <button type="button" onClick={() => void share()}>
        <Share2 size={17} aria-hidden />
        Bagikan lokasi
      </button>
      <span role="status">{message}</span>
      {manual && (
        <input
          readOnly
          value={mapUrl}
          aria-label="Tautan lokasi"
          onFocus={(event) => event.target.select()}
        />
      )}
    </div>
  );
}
