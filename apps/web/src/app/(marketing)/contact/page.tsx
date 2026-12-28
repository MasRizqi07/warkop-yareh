import { BranchBoard } from '@/components/BranchBoard';

export default function ContactPage() {
  return <div className="board-wrap board-page">
    <h1>Hubungi cabang</h1>
    <p>Untuk menanyakan menu hari ini, hubungi cabang tujuan atau mampir langsung.</p>
    <BranchBoard contact/>
  </div>;
}
