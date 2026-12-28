import Link from 'next/link';
import { ArrowUpRight, BookOpen, Clock3, MapPin } from 'lucide-react';
import { BranchBoard } from '@/components/BranchBoard';
import { JetisPhotos } from '@/components/JetisPhotos';

export default function HomePage() {
  return (
    <div className="shop-home">
      <div className="board-wrap storefront">
        <div className="storefront-copy">
          <div className="opening-line">
            <Clock3 size={18} aria-hidden />
            <span>Buka 24 jam</span>
            <span>Surabaya</span>
          </div>
          <h1>
            Warkop <em>Ya&apos;reh</em>
          </h1>
          <p>Ngopi, makan, atau ngobrol sampai pagi di Jetis Kulon dan Prapen.</p>
          <div className="board-actions">
            <a className="board-primary" href="#outlets">
              <MapPin size={19} aria-hidden />
              Pilih cabang
            </a>
            <Link href="/menu">
              <BookOpen size={19} aria-hidden />
              Lihat menu
            </Link>
          </div>
        </div>
        <JetisPhotos />
      </div>
      <section id="outlets" className="home-outlets" aria-labelledby="outlets-label">
        <div className="board-wrap">
          <div className="board-title">
            <h2 id="outlets-label">Cabang kami</h2>
            <Link className="board-link" href="/outlets">
              Lihat semua cabang <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
          <BranchBoard compact />
        </div>
      </section>
    </div>
  );
}
