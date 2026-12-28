'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { getGallery, type VenuePhoto } from '@/features/catalog/gallery.api';
import { JetisPhotos } from '@/components/JetisPhotos';
import { PrapenInstagram } from '@/components/PrapenInstagram';

function Photo({ asset }: { asset: VenuePhoto }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure>
      {failed ? (
        <p role="status">Foto ini gagal dimuat.</p>
      ) : (
        <Image
          src={asset.imageUrl}
          alt={asset.title}
          width={800}
          height={600}
          unoptimized
          className="aspect-[4/3] w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption>
        <h3>{asset.title}</h3>
        {asset.caption && <p>{asset.caption}</p>}
      </figcaption>
    </figure>
  );
}

export default function GalleryPage() {
  const gallery = useQuery({
    queryKey: ['verified-venue-gallery'],
    queryFn: ({ signal }) => getGallery(signal),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
  return (
    <div className="board-wrap board-page">
      <h1>Galeri cabang</h1>
      <div className="board-title">
        <h2>Jetis Kulon</h2>
        <Link className="board-link" href="/outlets/jetis-kulon">
          Alamat Jetis Kulon <ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
      <JetisPhotos gallery />
      <div className="branch-details prapen-social">
        <h2>Prapen</h2>
        <PrapenInstagram />
        <Link className="board-link" href="/outlets/prapen">
          Alamat Prapen <ArrowUpRight size={17} aria-hidden />
        </Link>
      </div>
      {gallery.isPending || gallery.isFetching ? (
        <p role="status">Memuat foto lainnya…</p>
      ) : gallery.isError ? (
        <div role="alert" className="menu-notice">
          <p>Foto tambahan belum bisa dimuat.</p>
          <button type="button" onClick={() => void gallery.refetch()}>
            Coba lagi
          </button>
        </div>
      ) : (
        gallery.data.length > 0 && (
          <section className="menu-notice">
            <h2>Foto lainnya</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {gallery.data.map((asset) => (
                <Photo key={asset.id + asset.imageUrl} asset={asset} />
              ))}
            </div>
          </section>
        )
      )}
    </div>
  );
}
