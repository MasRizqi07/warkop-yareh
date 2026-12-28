import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock3, MapPin, Navigation, Utensils, Wallet } from 'lucide-react';
import { VERIFIED_BRANCHES } from '@warkop-yareh/types';
import { branchLabel, mapsLink } from '@/components/BranchBoard';
import { CopyAddress } from '@/components/CopyAddress';
import { PrapenInstagram } from '@/components/PrapenInstagram';
import { JetisPhotos } from '@/components/JetisPhotos';
import { pageMetadata, branchAddress, branchStructuredData, serializeJsonLd } from '@/lib/seo';

export function generateStaticParams() {
  return VERIFIED_BRANCHES.map((b) => ({ slug: b.slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

async function outlet(params: Props['params']) {
  const { slug } = await params;
  return VERIFIED_BRANCHES.find((b) => b.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const branch = await outlet(params);
  return pageMetadata(
    branch.name,
    branch.name + ' di ' + branchAddress(branch) + '. Buka 24 jam untuk makan di tempat atau bawa pulang.',
    '/outlets/' + branch.slug,
  );
}

export default async function OutletDetailPage({ params }: Props) {
  const branch = await outlet(params);
  return (
    <div className="board-wrap board-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(branchStructuredData(branch)) }}
      />
      <Link href="/outlets" className="board-link">
        <ArrowLeft size={17} aria-hidden />
        Semua cabang
      </Link>
      <div className="location-layout">
        <div className="location-main">
          <h1>{branch.name}</h1>
          <p>{branchAddress(branch)}</p>
          <p className="plus-code">
            <MapPin size={17} aria-hidden /> <span>{branch.plusCode}</span>
          </p>
          <div className="board-actions">
            <a className="board-primary" target="_blank" rel="noopener noreferrer" href={mapsLink(branch)}>
              <Navigation size={18} aria-hidden />
              Petunjuk Arah Google Maps
            </a>
          </div>
          <CopyAddress
            address={branchAddress(branch)}
            mapUrl={mapsLink(branch)}
            branch={branchLabel(branch)}
          />
        </div>
        <section className="visit-note">
          <h2>Singgah di {branchLabel(branch)}</h2>
          <p>
            <Clock3 aria-hidden size={19} />
            Buka 24 jam setiap hari
          </p>
          <p>
            <Utensils aria-hidden size={19} />
            Makan di tempat atau bawa pulang
          </p>
          <p>
            <Wallet aria-hidden size={19} />
            Kisaran pengeluaran {branch.publicSpendingRange} per kunjungan. Harga tiap menu bisa berbeda.
          </p>
          <div className="board-actions">
            <Link className="board-link" href={'/menu?cabang=' + branch.slug}>
              Menu {branchLabel(branch)}
            </Link>
            {branch.phone && (
              <a className="route-link" aria-label="Telepon Outlet" href={'tel:' + branch.phone}>
                Telepon {branch.phone}
              </a>
            )}
            {branch.slug === 'prapen' && <PrapenInstagram />}
          </div>
        </section>
      </div>
      {branch.slug === 'jetis-kulon' && <JetisPhotos gallery />}
    </div>
  );
}
