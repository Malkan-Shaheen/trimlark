import React, { useEffect, useState } from 'react';
// import { Navbar } from './components/Navbar';
// Previous fragmented visual hero retained here for future use.
// import { VisualHero } from './hero/VisualHero';
import { BlueprintHero } from './hero/BlueprintHero';
import { LandingSections } from './components/sanziq';
import { LoginModal } from './components/LoginModal';
import { WhatsAppCta } from './components/WhatsAppCta';
import { LegalPage, type LegalPageKind } from './components/legal/LegalPage';
import { ContactPage } from './components/contact/ContactPage';
import { Platform } from './types';
import { AdminPanel } from './admin/AdminPanel';

const LEGAL_PATHS: Record<string, LegalPageKind> = {
  '/privacy': 'privacy',
  '/terms': 'terms',
  '/refund-policy': 'refund-policy',
};

export default function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener('popstate', updatePath);
    return () => window.removeEventListener('popstate', updatePath);
  }, []);

  if (path.startsWith('/admin')) return <AdminPanel />;

  const openLogin = () => setIsLoginOpen(true);
  const legalPage = LEGAL_PATHS[path.replace(/\/$/, '') || '/'];
  if (legalPage) {
    return (
      <>
        <LegalPage kind={legalPage} onOpenLogin={openLogin} />
        <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
      </>
    );
  }
  if (path.replace(/\/$/, '') === '/contact') {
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

  const handleFocusAnalyzer = () => {
    const input = document.getElementById('creator-username-input');
    const heroSection = document.getElementById('hero-section');
    if (heroSection) {
      heroSection.scrollIntoView({ behavior: 'smooth' });
    }
    if (input) {
      setTimeout(() => {
        input.focus();
      }, 400);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#192428] antialiased selection:bg-[#2a414e] selection:text-white">
      {/* Existing header / navigation — temporarily hidden while the visual hero is developed.
      <Navbar
        onOpenLogin={() => setIsLoginOpen(true)}
        onFocusAnalyzer={handleFocusAnalyzer}
      /> */}

      <main>
        {/* Existing functional hero — retained for the upcoming content pass.
        <Hero onAnalyze={handleAnalyze} /> */}
        {/* Previous hero section retained but intentionally disabled.
        <VisualHero onOpenLogin={() => setIsLoginOpen(true)} /> */}
        <BlueprintHero onOpenLogin={openLogin} onAnalyze={handleAnalyze} />
        <LandingSections onOpenLogin={openLogin} />
      </main>

      <WhatsAppCta />

      {/* Creator Portal Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </div>
  );
}
