import React, { useEffect, useState } from 'react';
// import { Navbar } from './components/Navbar';
import { Hero } from './hero/Hero';
import { VisualHero } from './hero/VisualHero';
import { LandingSections } from './components/sanziq';
import { LoginModal } from './components/LoginModal';
import { Platform } from './types';
import { AdminPanel } from './admin/AdminPanel';

export default function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener('popstate', updatePath);
    return () => window.removeEventListener('popstate', updatePath);
  }, []);

  if (path.startsWith('/admin')) return <AdminPanel />;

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
    <div className="min-h-screen bg-[#FAF8F5] text-[#192428] font-['Plus_Jakarta_Sans'] antialiased selection:bg-[#D49B37] selection:text-white">
      {/* Existing header / navigation — temporarily hidden while the visual hero is developed.
      <Navbar
        onOpenLogin={() => setIsLoginOpen(true)}
        onFocusAnalyzer={handleFocusAnalyzer}
      /> */}

      <main>
        {/* Existing functional hero — retained for the upcoming content pass.
        <Hero onAnalyze={handleAnalyze} /> */}
        <VisualHero onOpenLogin={() => setIsLoginOpen(true)} />
        <section className="szv-form-stage">
          <Hero onAnalyze={handleAnalyze} initialFormMode />
        </section>
        <LandingSections />
      </main>

      {/* Creator Portal Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </div>
  );
}
