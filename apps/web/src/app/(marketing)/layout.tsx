import { Footer } from '@/components/layout/footer';
import './storefront.css';
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <main id="main-content" className="shop-main">
        {children}
      </main>
      <Footer />
    </>
  );
}
