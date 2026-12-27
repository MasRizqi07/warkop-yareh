import Link from 'next/link';
import { notFound } from 'next/navigation';
import { VERIFIED_BRANCHES } from '@warkop-yareh/types';
import { branchLabel, mapsLink } from '@/components/BranchBoard';
import { CopyAddress } from '@/components/CopyAddress';
import { pageMetadata, branchAddress, branchStructuredData, serializeJsonLd } from '@/lib/seo';

export function generateStaticParams() {
  return VERIFIED_BRANCHES.map(b => ({slug:b.slug}));
}

interface Props { params: Promise<{slug:string}> }

async function outlet(params: Props['params']) {
  const {slug} = await params;
  return VERIFIED_BRANCHES.find(b => b.slug === slug) ?? notFound();
}

export async function generateMetadata({params}: Props) {
  const branch = await outlet(params);
  return pageMetadata(branch.name, branch.name+' di '+branchAddress(branch)+'. Buka 24 jam untuk makan di tempat atau bawa pulang.', '/outlets/'+branch.slug);
}

export default async function OutletDetailPage({params}: Props) {
  const branch = await outlet(params);
  return <div className="board-wrap board-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(branchStructuredData(branch))}}/>
    <Link href="/outlets" className="board-link">Semua cabang</Link>
    <h1>{branch.name}</h1>
    <p>{branchAddress(branch)}</p>
    <p>Plus Code · <span>{branch.plusCode}</span></p>
    <div className="board-actions">
      <a className="board-primary" target="_blank" rel="noopener noreferrer" href={mapsLink(branch)}>Petunjuk Arah Google Maps</a>
      <CopyAddress address={branchAddress(branch)}/>
    </div>
    <section className="branch-details">
      <h2>Singgah di {branchLabel(branch)}</h2>
      <p>Buka 24 jam setiap hari untuk makan di tempat dan bawa pulang.</p>
      <p>Kisaran pengeluaran {branch.publicSpendingRange} untuk satu kunjungan. Harga tiap menu bisa berbeda.</p>
      <div className="board-actions">
        <Link className="board-link" href={'/menu?cabang='+branch.slug}>Menu {branchLabel(branch)}</Link>
        {branch.phone && <a className="route-link" aria-label="Telepon Outlet" href={'tel:'+branch.phone}>Telepon {branch.phone}</a>}
      </div>
    </section>
  </div>;
}
