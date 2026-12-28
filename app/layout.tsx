import './globals.css';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Barlow_Condensed } from 'next/font/google';
import { Toaster } from 'sonner';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BannerCookies from '@/components/BannerCookies';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Collectors | Garaje Virtual',
  description: 'Registra, administra y explora colecciones de autos a escala.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${jakarta.variable} ${barlow.variable}`}>
      <body className="font-sans bg-canvas text-ink antialiased flex flex-col min-h-screen selection:bg-gold-soft selection:text-gold-deep">
        <Navbar />

        <main className="flex-grow">
          {children}
        </main>

        <Footer />
        <BannerCookies />

        <Toaster
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast: 'bg-surface border border-line text-ink shadow-lg rounded-xl',
              description: 'text-ink-muted',
            },
          }}
        />
      </body>
    </html>
  );
}