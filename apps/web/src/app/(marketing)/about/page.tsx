import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { BranchBoard } from '@/components/BranchBoard';

export default function AboutPage() {
  return (
    <div className="board-wrap board-page">
      <div className="about-print">
        <div>
          <h1>Tentang Ya&apos;reh</h1>
          <p>
            Di Surabaya, ada dua Warkop Ya&apos;reh. Satu di Jalan Raya Jetis Kulon I, satu lagi di Jalan Raya
            Prapen.
          </p>
          <p>
            Datang sebelum berangkat kerja atau setelah pulang sif malam, kedua cabang buka 24 jam. Kamu bisa
            makan di tempat atau bawa pulang.
          </p>
          <div className="board-actions">
            <Link className="board-primary" href="/menu">
              Cek menu cabang
            </Link>
            <Link href="/gallery">
              Lihat suasana <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
        <Image src="/brand/kopi.svg" width={560} height={420} alt="" unoptimized />
      </div>
      <BranchBoard compact />
    </div>
  );
}
