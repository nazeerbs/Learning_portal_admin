'use client';

import { useEffect } from 'react';
import './globals.css';
import { usePathname } from 'next/navigation';
import Header from './components/NavBar';
import Sidebar from './components/Sidebar';
import { initThemeFromStorage } from '../lib/theme';

// import { applyTheme } from '../lib/theme'; // Optional: only if you have theme logic

// Routes that should NOT show the sidebar or header
const AUTH_ROUTES = ['/login', '/signup', '/forgot-password', '/reset-password'];


export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    const cleanup = initThemeFromStorage();
    return cleanup;
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <body style={{ margin: 0 }}>
        {isAuthPage ? (
          // ------------------------------
          // Auth Pages (No Sidebar/Header)
          // ------------------------------
          <main
            style={{
              minHeight: '100vh',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'var(--background, #f8fcff)',
              color: 'var(--foreground, #171717)',
            }}
          >
            {children}
          </main>
        ) : (
          // ------------------------------
          // Main App Layout (Sidebar Fixed)
          // ------------------------------
          <div
            style={{
              display: 'flex',
              minHeight: '100vh',
              background: 'var(--background, #f8fcff)',
              color: 'var(--foreground, #171717)',
            }}
          >
            <aside
              style={{
                position: 'fixed',
                left: 0,
                top: 0,
                width: '260px',
                height: '100vh',
                background: '#ffffff',
                boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
                zIndex: 10,
              }}
            >
              <Sidebar />
            </aside>

            <div
              style={{
                marginLeft: '260px',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: '100vh',
              }}
            >
              <Header />
           { <main>{children}</main>}
              {/* <main style={{ flex: 1, padding: '1rem' }}>{children}</main> */}
            </div>
          </div>
        )}
      </body>
    </html>
  );
}
