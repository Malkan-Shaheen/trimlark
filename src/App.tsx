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
          <svg className="szv-form-waves" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
            <g>
              <path d="M-80 175C190 78 165 520 395 400S553 19 726 202s193 406 443 202 263-155 382 18 147 109 440-29" />
              <path d="M-70 572c245-125 292 153 503 37s101-338 317-265 189 246 425 149 244-130 427 45 222 25 380-69" />
              <path d="M-90 851c162-179 365-18 416 119s229 66 302-95 205-230 356-61 252 296 489 142 260-118 389-12 186 86 357 2" />
              <path d="M225-58c5 208 126 185 205 57s173-80 235 45 223 156 337-11 214-105 271 40 195 193 372 56 229-54 333 54" />
            </g>
          </svg>
          <Hero onAnalyze={handleAnalyze} initialFormMode animateOnEnter />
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
