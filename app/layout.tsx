import type { Metadata } from 'next';
import { Inter, Poppins, Pixelify_Sans, Press_Start_2P } from 'next/font/google';
import './globals.css';
import AuthInitializer from '@/components/auth-initializer';
import QueryProvider from '@/components/query-provider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const pixelify = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-pixel',
  display: 'swap',
});

const pressStart = Press_Start_2P({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-press-start',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BDFAB - 8-Bit Digital Fabrication Platform',
  description: 'Bangladesh Digital Manufacturing & 3D Printing Platform in Retro Pixel Art Aesthetic. Offering 3D printing products e-commerce, custom 3D printing ordering and quoting, idea-to-prototype workspace, and B2B industrial solutions.',
  keywords: ['3D Printing', 'Fabrication', 'Prototyping', 'Bangladesh', 'Manufacturing', 'Pixel Art E-Commerce', 'STL Printing', 'B2B Industrial Solutions'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${pixelify.variable} ${pressStart.variable}`}>
      <body suppressHydrationWarning className="bg-[#FFF8F0] text-[#1C1410] font-sans antialiased min-h-screen selection:bg-[#FF7A3D] selection:text-white">
        <QueryProvider>
          <AuthInitializer />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
