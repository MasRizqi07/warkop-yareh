import { Footer } from '@/components/layout/footer';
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
