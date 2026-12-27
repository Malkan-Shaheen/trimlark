import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BlueprintHero } from './hero/BlueprintHero';
import { LandingSections } from './components/landing/LandingSections';
import { LoginModal } from './components/LoginModal';
import { WhatsAppCta } from './components/WhatsAppCta';
import type { LegalPageKind } from './components/legal/LegalPage';
import type { Platform } from './types';

const AdminPanel = lazy(() => import('./admin/AdminPanel').then((module) => ({ default: module.AdminPanel })));
const ContactPage = lazy(() => import('./components/contact/ContactPage').then((module) => ({ default: module.ContactPage })));
const LegalPage = lazy(() => import('./components/legal/LegalPage').then((module) => ({ default: module.LegalPage })));
const NotFoundPage = lazy(() => import('./components/not-found/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));

const LEGAL_PATHS: Record<string, LegalPageKind> = {
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/refund-policy': 'refund-policy',
};

const simulateProfileAnalysis = (_username: string, _platform: Platform) => new Promise<void>((resolve) => {
  window.setTimeout(resolve, 1200);
});

function RouteLoadingFallback() {
  return <main className="grid min-h-screen place-items-center bg-white text-sm text-[#8a5548]" aria-live="polite">Loading...</main>;
}

export default function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [path, setPath] = useState(() => window.location.pathname);
  const normalizedPath = path.replace(/\/+$/, '') || '/';

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener('popstate', updatePath);
    return () => window.removeEventListener('popstate', updatePath);
  }, []);

  const openLogin = useCallback(() => setIsLoginOpen(true), []);
  const closeLogin = useCallback(() => setIsLoginOpen(false), []);

  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    return <Suspense fallback={<RouteLoadingFallback />}><AdminPanel /></Suspense>;
  }

  const legalPage = LEGAL_PATHS[normalizedPath];
  if (legalPage) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <LegalPage kind={legalPage} onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={closeLogin} />
      </Suspense>
    );
  }
  if (normalizedPath === '/contact') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <ContactPage onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={closeLogin} />
      </Suspense>
    );
  }

  if (normalizedPath !== '/') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <NotFoundPage onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={closeLogin} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#2d1418] antialiased selection:bg-[#b23a1e] selection:text-white">
      <main>
        <BlueprintHero onOpenLogin={openLogin} onAnalyze={simulateProfileAnalysis} />
        <LandingSections onOpenLogin={openLogin} />
      </main>

      <WhatsAppCta />

      <LoginModal
        isOpen={isLoginOpen}
        onClose={closeLogin}
      />
    </div>
  );
}
