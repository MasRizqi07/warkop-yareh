'use client';

import { useState } from 'react';

export function CopyAddress({address}: {address:string}) {
  const [message, setMessage] = useState('');
  return <>
    <button type="button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(address);
        setMessage('Alamat disalin.');
      } catch {
        setMessage('Pilih teks alamat di atas untuk menyalin secara manual.');
      }
    }}>Salin alamat</button>
    <span role="status">{message}</span>
  </>;
}
