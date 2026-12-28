import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Karla, JetBrains_Mono } from 'next/font/google';
import { ToastProvider } from '@warkop-yareh/ui';
import './globals.css';
import { AdminSessionBoundary } from '@/components/auth/admin-session-boundary';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f5f0' },
    { media: '(prefers-color-scheme: dark)', color: '#14110e' },
  ],
};

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-heading-google',
  subsets: ['latin'],
});

const karla = Karla({
  variable: '--font-body-google',
  subsets: ['latin'],
});

const jetBrainsMono = JetBrains_Mono({
  variable: '--font-mono-google',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: "Portal staf | Warkop Ya'reh",
  description: "Pengelolaan cabang Warkop Ya'reh",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${karla.variable} ${jetBrainsMono.variable} dark h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full antialiased">
        <ToastProvider>
          <AdminSessionBoundary>{children}</AdminSessionBoundary>
        </ToastProvider>
      </body>
    </html>
  );
}
