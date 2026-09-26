import { useEffect, useState } from 'react';
import { BlueprintHero } from './hero/BlueprintHero';
import { LandingSections } from './components/sanziq/LandingSections';
import { LoginModal } from './components/LoginModal';
import { WhatsAppCta } from './components/WhatsAppCta';
import { LegalPage, type LegalPageKind } from './components/legal/LegalPage';
import { ContactPage } from './components/contact/ContactPage';
import { NotFoundPage } from './components/not-found/NotFoundPage';
import type { Platform } from './types';
import { AdminPanel } from './admin/AdminPanel';

const LEGAL_PATHS: Record<string, LegalPageKind> = {
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/refund-policy': 'refund-policy',
};

export default function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [path, setPath] = useState(() => window.location.pathname);
  const normalizedPath = path.replace(/\/+$/, '') || '/';

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener('popstate', updatePath);
    return () => window.removeEventListener('popstate', updatePath);
  }, []);

  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) return <AdminPanel />;

  const openLogin = () => setIsLoginOpen(true);
  const legalPage = LEGAL_PATHS[normalizedPath];
  if (legalPage) {
    return (
      <>
        <LegalPage kind={legalPage} onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      </>
    );
  }
  if (normalizedPath === '/contact') {
    return (
      <>
        <ContactPage onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      </>
    );
  }

  const handleAnalyze = (_username: string, _platform: Platform) => new Promise<void>((resolve) => {
    window.setTimeout(resolve, 1200);
  });

  if (normalizedPath !== '/') {
    return (
      <>
        <NotFoundPage onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#192428] antialiased selection:bg-[#2a414e] selection:text-white">
      <main>
        <BlueprintHero onOpenLogin={openLogin} onAnalyze={handleAnalyze} />
        <LandingSections onOpenLogin={openLogin} />
      </main>

      <WhatsAppCta />

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </div>
  );
}
