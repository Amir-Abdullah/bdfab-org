import type { Metadata } from 'next';
import './globals.css';
import AuthInitializer from '@/components/auth-initializer';
import QueryProvider from '@/components/query-provider';

export const metadata: Metadata = {
  title: 'bdfab - 3D Printing & Digital Manufacturing Platform',
  description: 'bdfab is a digital manufacturing platform with instant 3D print quoting, high-precision prototyping, 3D printing supplies, and custom production in retro pixel aesthetic.',
  keywords: ['3D Printing', 'bdfab', 'Fabrication', 'Prototyping', 'Manufacturing', 'Pixel Art E-Commerce', 'STL Printing', 'Custom Parts'],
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
