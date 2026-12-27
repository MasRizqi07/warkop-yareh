'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { getGallery, type VenuePhoto } from '@/features/catalog/gallery.api';

function Photo({ asset }: { asset: VenuePhoto }) {
  const [failed, setFailed] = useState(false);
  return <figure>
    {failed ? <p role="status">Foto ini gagal dimuat.</p> :
      <Image src={asset.imageUrl} alt={asset.title} width={800} height={600} unoptimized
        className="aspect-[4/3] w-full object-cover" onError={() => setFailed(true)} />}
    <figcaption><h2>{asset.title}</h2>{asset.caption && <p>{asset.caption}</p>}</figcaption>
  </figure>;
}

export default function GalleryPage() {
  const gallery = useQuery({
    queryKey: ['verified-venue-gallery'],
    queryFn: ({ signal }) => getGallery(signal),
    retry: false, staleTime: 0, refetchOnWindowFocus: true,
  });
  return <div className="board-wrap board-page">
    <h1>Galeri cabang</h1>
    <div className="menu-notice">
      {gallery.isPending || gallery.isFetching ? <p role="status">Memuat foto cabang…</p>
        : gallery.isError ? <div role="alert">
          <p>Galeri belum bisa dimuat. Periksa koneksi lalu coba lagi.</p>
          <button type="button" onClick={() => void gallery.refetch()}>Coba lagi</button>
        </div> : gallery.data.length ? <div className="grid gap-6 sm:grid-cols-2">
          {gallery.data.map(asset => <Photo key={asset.id + asset.imageUrl} asset={asset} />)}
        </div> : <p role="status">Belum ada foto cabang yang diterbitkan.</p>}
      <Link href="/outlets" className="board-link">Lihat alamat cabang</Link>
    </div>
  </div>;
}
