import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, Sparkles } from 'lucide-react';

interface NavbarProps {
  onOpenLogin: () => void;
  onFocusAnalyzer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin, onFocusAnalyzer }) => {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <>
      {/* Scroll Progress Bar at the top of the browser */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#C4911B] via-[#DFAB35] to-[#C4911B] transition-all duration-150 ease-out shadow-[0_0_8px_rgba(196,145,27,0.7)]"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <header
        id="main-header"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#EAE5DC]/80 py-3.5 shadow-[0_4px_24px_rgba(28,42,51,0.04)]'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Left: SANZIQ Logo */}
            <a
              href="#"
              id="brand-logo-link"
              className="group flex items-center gap-1.5 focus:outline-none"
            >
              <span className="font-['Playfair_Display'] font-black text-2xl sm:text-[26px] tracking-tight text-[#1C2A33] transition-colors group-hover:text-[#C4911B]">
                SANZIQ
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4911B] shadow-[0_0_6px_rgba(196,145,27,0.8)]" />
            </a>

            {/* Right: Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-7" aria-label="Main Navigation">
              <button
                onClick={() => scrollToSection('how-it-works')}
                id="nav-link-how-it-works"
                className="relative text-xs font-medium text-[#2A424E] hover:text-[#1C2A33] py-1 transition-colors cursor-pointer group"
              >
                <span>How It Works</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#C4911B] rounded-full transition-all duration-200 group-hover:w-full" />
              </button>
              <button
                onClick={() => scrollToSection('what-you-get')}
                id="nav-link-what-you-get"
                className="relative text-xs font-medium text-[#2A424E] hover:text-[#1C2A33] py-1 transition-colors cursor-pointer group"
              >
                <span>What You Get</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#C4911B] rounded-full transition-all duration-200 group-hover:w-full" />
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                id="nav-link-pricing"
                className="relative text-xs font-medium text-[#2A424E] hover:text-[#1C2A33] py-1 transition-colors cursor-pointer group"
              >
                <span>Pricing</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#C4911B] rounded-full transition-all duration-200 group-hover:w-full" />
              </button>
              <button
                onClick={onOpenLogin}
                id="nav-link-login"
                className="text-xs font-medium text-[#2A424E] hover:text-[#C4911B] transition-colors cursor-pointer"
              >
                Log In
              </button>

              {/* Main conversion action - Warm Gold Button with Shimmer */}
              <button
                onClick={onFocusAnalyzer}
                id="nav-cta-analyze"
                className="animate-gold-shimmer relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#C4911B] hover:bg-[#B38216] text-white font-medium text-xs tracking-normal transition-all duration-200 shadow-[0_4px_14px_rgba(196,145,27,0.3)] hover:shadow-[0_6px_20px_rgba(196,145,27,0.4)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-100" />
                <span>Analyze My Profile</span>
              </button>
            </nav>

            {/* Mobile: Hamburger Button */}
            <div className="flex items-center md:hidden gap-2">
              <button
                onClick={onFocusAnalyzer}
                className="px-3.5 py-1.5 rounded-full bg-[#C4911B] text-white font-semibold text-xs tracking-wide shadow-sm"
              >
                Analyze
              </button>
              <button
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-[#1C2A33] hover:bg-[#EFECE3] transition-colors"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="md:hidden bg-[#FAF8F5] border-b border-[#EAE5DC] px-6 py-5 space-y-4 shadow-xl"
          >
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-left text-sm font-medium text-[#1C2A33] hover:text-[#C4911B] py-1"
              >
                How It Works
              </button>
              <button
                onClick={() => scrollToSection('what-you-get')}
                className="text-left text-sm font-medium text-[#1C2A33] hover:text-[#C4911B] py-1"
              >
                What You Get
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-left text-sm font-medium text-[#1C2A33] hover:text-[#C4911B] py-1"
              >
                Pricing
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="text-left text-sm font-medium text-[#1C2A33] hover:text-[#C4911B] py-1"
              >
                Log In
              </button>
              <div className="pt-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onFocusAnalyzer();
                  }}
                  className="w-full py-3 rounded-full bg-[#C4911B] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-amber-100" />
                  <span>Analyze My Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
