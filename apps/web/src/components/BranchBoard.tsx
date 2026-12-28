import Link from 'next/link';
import { Navigation, Phone } from 'lucide-react';
import { VERIFIED_BRANCHES, type VerifiedBranchFixture } from '@warkop-yareh/types';
import { branchAddress } from '@/lib/seo';
import { PrapenInstagram } from './PrapenInstagram';

export function branchLabel(branch: VerifiedBranchFixture) {
  return branch.slug === 'jetis-kulon' ? 'Jetis Kulon' : branch.slug === 'prapen' ? 'Prapen' : branch.name;
}

export function mapsLink(branch: VerifiedBranchFixture) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(branch.plusCode);
}

export function BranchBoard({compact=false, contact=false}: {compact?:boolean;contact?:boolean}) {
  return <ol className="branch-list">
    {VERIFIED_BRANCHES.map((branch, index) => {
      const name = branchLabel(branch);
      return <li key={branch.id}>
        <div className="branch-label"><span aria-hidden>{String(index+1).padStart(2,'0')}</span>
          <h2><Link href={'/outlets/'+branch.slug}>{name}</Link></h2>
        </div>
        <div className="branch-address">
          <p>{compact ? branch.address.street : branchAddress(branch)}</p>
          {compact && <p>{branch.address.district.replace('Kec. ', '')}, Surabaya</p>}
          {contact && (branch.phone ?
            <a className="board-link" href={'tel:'+branch.phone}><Phone size={16} aria-hidden/>{branch.phone}</a>
            : <p>Nomor telepon belum tersedia.</p>)}
          {contact && branch.slug === 'prapen' && <PrapenInstagram />}
        </div>
        <div className="branch-actions">
          {!compact && !contact && <Link className="board-link" href={'/menu?cabang='+branch.slug}>Menu {name}</Link>}
          <a className="route-link" aria-label={'Buka rute ke '+name} href={mapsLink(branch)} target="_blank" rel="noopener noreferrer">
            <Navigation aria-hidden size={17}/> Buka rute
          </a>
        </div>
      </li>;
    })}
  </ol>;
}
