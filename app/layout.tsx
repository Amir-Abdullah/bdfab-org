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
        {/* Top Loading Progress Bar Visual Buffer */}
        <div
          id="bdfab-toploader"
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[3px] z-[99999] pointer-events-none opacity-0 transition-opacity duration-200"
        >
          <div
            id="bdfab-toploader-bar"
            className="h-full w-0 transition-all duration-300 ease-out bg-gradient-to-r from-[#FF7A3D] via-[#FFB84D] to-[#FF7A3D] shadow-[0_0_10px_#FF7A3D,0_0_5px_#FFB84D]"
          />
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var bar = null;
                var container = null;
                var progress = 0;
                var timer = null;

                function getElements() {
                  if (!container) container = document.getElementById('bdfab-toploader');
                  if (!bar) bar = document.getElementById('bdfab-toploader-bar');
                  return container && bar;
                }

                function start() {
                  if (!getElements()) return;
                  clearInterval(timer);
                  progress = 20;
                  bar.style.width = progress + '%';
                  container.style.opacity = '1';
                  timer = setInterval(function() {
                    if (progress < 85) {
                      progress += (85 - progress) * 0.15;
                      bar.style.width = progress + '%';
                    }
                  }, 120);
                }

                function complete() {
                  if (!getElements()) return;
                  clearInterval(timer);
                  progress = 100;
                  bar.style.width = '100%';
                  setTimeout(function() {
                    if (container) container.style.opacity = '0';
                    setTimeout(function() {
                      if (bar) bar.style.width = '0%';
                    }, 250);
                  }, 150);
                }

                // Global link click handler for immediate (<50ms) visual buffer
                document.addEventListener('click', function(e) {
                  var target = e.target;
                  var a = target ? target.closest('a') : null;
                  if (!a) return;
                  var href = a.getAttribute('href');
                  if (!href || href.startsWith('#') || href.startsWith('javascript:') || a.target === '_blank') return;
                  if (a.origin && a.origin !== window.location.origin) return;
                  if (href === window.location.pathname) return;
                  start();
                });

                window.addEventListener('popstate', start);
                window.addEventListener('load', complete);

                var origPush = history.pushState;
                if (origPush) {
                  history.pushState = function() {
                    origPush.apply(this, arguments);
                    complete();
                  };
                }
                var origReplace = history.replaceState;
                if (origReplace) {
                  history.replaceState = function() {
                    origReplace.apply(this, arguments);
                    complete();
                  };
                }
              })();
            `,
          }}
        />
        <QueryProvider>
          <AuthInitializer />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
