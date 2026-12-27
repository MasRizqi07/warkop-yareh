import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Clock3, MapPin } from 'lucide-react';
import { BranchBoard } from '@/components/BranchBoard';

export default function HomePage() {
  return (
    <div className="board-wrap shop-home">
      <section className="shop-poster">
        <div className="poster-copy">
          <div className="poster-hours"><Clock3 size={18} aria-hidden/><span>Buka 24 jam</span><span>Surabaya</span></div>
          <h1>Warkop <em>Ya&apos;reh</em></h1>
          <p>Ngopi, makan, nongkrong.</p>
          <div className="board-actions">
            <a className="board-primary" href="#outlets"><MapPin size={19} aria-hidden/>Pilih cabang</a>
            <Link href="/menu"><BookOpen size={19} aria-hidden/>Lihat menu</Link>
          </div>
        </div>
        <Image className="poster-art" src="/brand/kopi.svg" width={560} height={420} alt="" unoptimized loading="eager" fetchPriority="high" />
      </section>
      <section id="outlets" aria-labelledby="outlets-label">
        <div className="board-title">
          <h2 id="outlets-label">Cabang kami</h2>
          <Link className="board-link" href="/outlets">Lihat semua cabang</Link>
        </div>
        <BranchBoard compact/>
      </section>
    </div>
  );
}
