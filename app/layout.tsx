import type { Metadata } from 'next';
import './globals.css';
import AuthInitializer from '@/components/auth-initializer';
import QueryProvider from '@/components/query-provider';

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('bdfab-theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (saved === 'dark' || (!saved && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans antialiased min-h-screen selection:bg-[#FF7A3D] selection:text-white transition-colors duration-200"
      >
        <QueryProvider>
          <AuthInitializer />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
