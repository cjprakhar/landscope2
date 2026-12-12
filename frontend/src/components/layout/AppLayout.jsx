import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MainNavigation from './MainNavigation';
import Footer from './Footer';

/** Shared shell for every page that uses the main navigation (public and signed-in). */
export default function AppLayout({ children, footer = true }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[999] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-pop">Skip to content</a>
      <MainNavigation />
      <main id="main" className="flex-1">
        {children ?? <Outlet />}
      </main>
      {footer && <Footer />}
    </div>
  );
}

/** Standard page container + vertical rhythm for app pages. */
export function PageContainer({ children, className = '' }) {
  return <div className={`page animate-fade-up py-8 sm:py-10 ${className}`}>{children}</div>;
}
