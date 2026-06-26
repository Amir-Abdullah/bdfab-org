import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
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

export const metadata: Metadata = {
  title: 'BDFAB - Bangladesh Fabrication | From Idea to Reality',
  description: 'A digital manufacturing platform based in Bangladesh. Offering 3D printing products e-commerce, custom 3D printing ordering and quoting, idea-to-prototype workspace, and B2B industrial solutions.',
  keywords: ['3D Printing', 'Fabrication', 'Prototyping', 'Bangladesh', 'Manufacturing', 'STL Printing', 'B2B Industrial Solutions'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body suppressHydrationWarning className="bg-[#FFF7F0] text-[#1C1410] font-sans antialiased min-h-screen">
        <QueryProvider>
          <AuthInitializer />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
