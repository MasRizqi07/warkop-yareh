import Link from 'next/link';
import { BranchBoard } from '@/components/BranchBoard';

export default function AboutPage() {
  return <div className="board-wrap board-page">
    <h1>Tentang Ya&apos;reh</h1>
    <p>Warkop Ya&apos;reh punya dua tempat ngopi di Surabaya. Di Wonokromo, mampir ke Jetis Kulon. Kalau kamu di sekitar Tenggilis Mejoyo, ada cabang Prapen.</p>
    <p>Keduanya buka 24 jam. Kamu bisa duduk sambil makan atau pesan untuk dibawa pulang.</p>
    <Link className="board-link" href="/menu">Cek menu cabang</Link>
    <BranchBoard compact/>
  </div>;
}
