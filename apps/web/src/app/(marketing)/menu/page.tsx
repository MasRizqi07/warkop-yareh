'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { VERIFIED_BRANCHES } from '@warkop-yareh/types';
import { useActiveBranch, useCatalog } from '@/features/catalog/catalog.hooks';
import { selectBranch } from '@/features/catalog/selection';
import { useBranchStore } from '@/stores';
import { ProductCustomizerModal } from '@/components/menu/ProductCustomizerModal';
import { customer } from '@/lib/feature-flags';
import { TEST_CATALOG_ENABLED } from '@/lib/test-catalog';
import { branchLabel } from '@/components/BranchBoard';
import { MenuPhoto } from '@/components/MenuPhoto';
import { PrapenInstagram } from '@/components/PrapenInstagram';

function Menu() {
  const params = useSearchParams();
  const slug = params.get('cabang');
  const requested = VERIFIED_BRANCHES.find(b => b.slug === slug);
  const saved = useBranchStore(s => s.activeBranchId);
  const selected = slug === null ? saved : requested?.id ?? '';
  const branches = useActiveBranch(true, selected ?? undefined);
  const runtimeBranches = branches.data ?? [];
  const active = branches.activeBranch;
  const choices = TEST_CATALOG_ENABLED
    ? runtimeBranches.map(b => ({id:b.id, name:b.name, label:b.name}))
    : VERIFIED_BRANCHES.map(b => ({id:b.id, name:b.name, label:branchLabel(b)}));
  const current = choices.find(b => b.id === (selected ?? active?.id ?? VERIFIED_BRANCHES[0].id));
  const branch = VERIFIED_BRANCHES.find(b => b.id === current?.id);
  const label = current?.label ?? 'cabang ini';
  const catalog = useCatalog(active?.id);
  const products = catalog.data?.products ?? [];
  const [customizing, setCustomizing] = useState<string | null>(null);
  const [search,setSearch] = useState('');
  const [category,setCategory] = useState('');
  const categories = Array.from(new Set(products.map(item => item.category)));
  const term = search.trim().toLocaleLowerCase('id-ID');
  const shown = products.filter(item => (!category || item.category === category) && item.name.toLocaleLowerCase('id-ID').includes(term));
  const reset = () => { setSearch(''); setCategory(''); };
  const loading = branches.isLoading || catalog.isFetching;
  const failed = branches.isError || !active || catalog.isError;
  const product = !loading && !failed ? products.find(item => item.id === customizing) : null;

  const contact = branch && <div className="menu-contact">
    <Link className="board-link" href={'/outlets/'+branch.slug}>Lihat alamat cabang</Link>
    {branch.slug === 'jetis-kulon' && <Link className="board-link" href="/gallery">Lihat suasana</Link>}
    {branch.phone && <a className="board-link" href={'tel:'+branch.phone}>Telepon {label}</a>}
    {branch.slug === 'prapen' && <PrapenInstagram />}
  </div>;

  return <>
    <div className="menu-select" role="group" aria-label="Pilih cabang">
      {choices.map(b => <button type="button" key={b.id} aria-pressed={current?.id === b.id}
        aria-label={TEST_CATALOG_ENABLED ? b.name + ' (24 Jam)' : b.label}
        onClick={() => {
          if (!selectBranch(b.id)) return;
          const canonical = VERIFIED_BRANCHES.find(branch => branch.id === b.id);
          window.history.replaceState(null,'',canonical ? '/menu?cabang='+canonical.slug : '/menu');
          setCustomizing(null); reset();
        }}>{b.label}</button>)}
    </div>
    {loading ? <p role="status">Memuat menu {label}…</p> :
     failed ? <section className="menu-notice" role="alert">
       <h2>Menu {label} belum bisa dimuat.</h2>
       <p>{!branches.isError && !active ? 'Cabang belum terhubung. Pilih cabang lain atau coba lagi.' : 'Periksa koneksi lalu muat ulang menu.'}</p>
       <button type="button" onClick={() => void (!active ? branches.refetch() : catalog.refetch())}>Coba lagi</button>
       {contact}
     </section> :
     products.length === 0 ? <section className="menu-notice" role="status">
       <h2>Menu {label} belum diterbitkan.</h2>
       <p>Kamu bisa melihat menu dan harga langsung di cabang.</p>
       {contact ?? <Link className="board-link" href="/outlets">Lihat alamat cabang</Link>}
     </section> : <section className="menu-list" data-testid="published-menu">
       <h2>Menu {label}</h2>
       <div className="menu-filter">
         <label>Cari menu<input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
         {categories.length > 1 && <label>Kategori<select value={category} onChange={event => setCategory(event.target.value)}>
           <option value="">Semua kategori</option>{categories.map(value => <option key={value} value={value}>{value}</option>)}
         </select></label>}
         {(category || search) && <button type="button" onClick={reset}>Hapus pencarian</button>}
       </div>
       {!shown.length && <p role="status">Tidak ada menu yang cocok.</p>}
       {shown.map(item => <article key={item.id}>
         {item.image && <MenuPhoto src={item.image} />}
         <div><h3>{item.name}</h3><p>{item.description}</p></div>
         <strong>Rp {item.price.toLocaleString('id-ID')}</strong>
         {(customer.checkout || !!item.customizations?.length) && <button type="button" onClick={() => {
           if (customer.checkout && !selectBranch(active.id)) return;
           setCustomizing(item.id);
         }}>{!customer.checkout ? 'Lihat pilihan' : item.customizations?.length ? 'Atur pilihan' : 'Tambah ke keranjang'}</button>}
       </article>)}
     </section>}
    <ProductCustomizerModal product={product ?? null} isOpen={Boolean(product)} onClose={() => setCustomizing(null)}/>
  </>;
}

export default function MenuPage() {
  return <div className="board-wrap board-page">
    <h1>Menu Warkop Ya&apos;reh</h1>
    <p>Pilih cabang untuk melihat menu yang tersedia.</p>
    <Suspense fallback={<p role="status">Memuat cabang…</p>}><Menu/></Suspense>
  </div>;
}
